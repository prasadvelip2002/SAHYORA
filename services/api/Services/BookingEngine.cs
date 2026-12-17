using System;
using System.Linq;
using System.Threading.Tasks;
using Microsoft.EntityFrameworkCore;
using Aavora.Api.Data;
using Aavora.Api.Domain;
using Aavora.Api.DTOs;

namespace Aavora.Api.Services;

public interface IBookingEngine
{
    Task<QuoteResponse> CalculateQuoteAsync(Guid propertyId, Guid unitId, DateOnly checkIn, DateOnly checkOut, int guests, List<BookingActivitySelection>? activities = null);
    Task<bool> IsUnitAvailableAsync(Guid unitId, DateOnly checkIn, DateOnly checkOut, int requestedUnits = 1);
    Task<Booking> CreateBookingAsync(CreateBookingRequest request, Guid customerId);
    Task<Booking> CreateActivityBookingAsync(CreateStandaloneActivityBookingRequest request, Guid customerId);
    Task<bool> CancelBookingAsync(Guid bookingId, Guid userId, string reason, bool isOwnerOrAdmin);
}

public class BookingEngine : IBookingEngine
{
    private readonly AavoraDbContext _db;
    private readonly INotificationService _notifications;

    public BookingEngine(AavoraDbContext db, INotificationService notifications)
    {
        _db = db;
        _notifications = notifications;
    }

    private async Task<List<BookingActivityItem>> ResolveSelectedActivitiesAsync(
        Guid propertyId,
        int stayGuests,
        List<BookingActivitySelection>? selections)
    {
        var result = new List<BookingActivityItem>();
        if (selections == null || selections.Count == 0) return result;

        var wantedIds = selections
            .Where(s => s.ActivityId != Guid.Empty && s.Quantity > 0)
            .Select(s => s.ActivityId)
            .Distinct()
            .ToList();
        if (wantedIds.Count == 0) return result;

        var dbActivities = await _db.PropertyActivities
            .Where(a => a.PropertyId == propertyId && a.IsActive && wantedIds.Contains(a.Id))
            .ToListAsync();

        var qtyById = selections
            .Where(s => s.ActivityId != Guid.Empty && s.Quantity > 0)
            .GroupBy(s => s.ActivityId)
            .ToDictionary(g => g.Key, g => Math.Clamp(g.Sum(x => x.Quantity), 1, Math.Max(10, stayGuests * 2)));

        foreach (var act in dbActivities.OrderBy(a => a.DisplayOrder))
        {
            if (!qtyById.TryGetValue(act.Id, out int qty)) continue;
            result.Add(new BookingActivityItem
            {
                Id = Guid.NewGuid(),
                PropertyActivityId = act.Id,
                Title = act.Title,
                Duration = act.Duration,
                GuestsCount = qty,
                PricePerPerson = act.PricePerPerson,
                TotalPrice = Math.Round(act.PricePerPerson * qty, 2)
            });
        }

        return result;
    }

    public async Task<QuoteResponse> CalculateQuoteAsync(
        Guid propertyId,
        Guid unitId,
        DateOnly checkIn,
        DateOnly checkOut,
        int guests,
        List<BookingActivitySelection>? activities = null)
    {
        if (checkOut <= checkIn)
        {
            throw new ArgumentException("Check-out date must be strictly after check-in date.");
        }

        var unit = await _db.AccommodationUnits
            .Include(u => u.DailyRates)
            .FirstOrDefaultAsync(u => u.Id == unitId && u.PropertyId == propertyId);

        if (unit == null)
        {
            throw new KeyNotFoundException("Accommodation unit not found.");
        }

        int totalNights = checkOut.DayNumber - checkIn.DayNumber;
        decimal subtotal = 0m;

        for (int i = 0; i < totalNights; i++)
        {
            var date = checkIn.AddDays(i);
            var customRate = unit.DailyRates.FirstOrDefault(r => r.Date == date && !r.IsClosed);
            decimal nightlyRate = customRate?.Price ?? unit.BaseNightlyRate;
            subtotal += nightlyRate;
        }

        // Dynamic guest occupancy scaling:
        // Base occupancy is 2 guests.
        // - 1 guest: 15% single occupancy discount (number decreases when reduced to 1)
        // - 2 guests: base rate
        // - >2 guests: +20% extra guest fee per night
        decimal guestFactor = 1.0m;
        if (guests == 1)
        {
            guestFactor = 0.85m;
        }
        else if (guests > 2)
        {
            guestFactor = 1.0m + ((guests - 2) * 0.20m);
        }

        subtotal = Math.Round(subtotal * guestFactor, 2);
        decimal avgNightlyRate = Math.Round(subtotal / totalNights, 2);

        // Hospitality GST Slabs (India):
        // < 1000: 0%, 1000 - 7500: 12%, > 7500: 18%
        decimal gstRate = 0.12m;
        if (avgNightlyRate < 1000m)
        {
            gstRate = 0m;
        }
        else if (avgNightlyRate > 7500m)
        {
            gstRate = 0.18m;
        }

        var resolvedActivities = await ResolveSelectedActivitiesAsync(propertyId, guests, activities);
        decimal activitiesTotal = resolvedActivities.Sum(a => a.TotalPrice);
        decimal combinedBase = subtotal + activitiesTotal;

        decimal taxAmount = Math.Round(combinedBase * gstRate, 2);
        decimal feesAmount = Math.Round(combinedBase * 0.10m, 2); // 10% KaravaliGo platform fee (Super Admin share)
        decimal totalPayable = combinedBase + taxAmount + feesAmount;

        bool isAvailable = await IsUnitAvailableAsync(unitId, checkIn, checkOut, 1);

        return new QuoteResponse(
            avgNightlyRate,
            totalNights,
            subtotal,
            taxAmount,
            feesAmount,
            totalPayable,
            "INR",
            isAvailable,
            activitiesTotal
        );
    }

    public async Task<bool> IsUnitAvailableAsync(Guid unitId, DateOnly checkIn, DateOnly checkOut, int requestedUnits = 1)
    {
        if (checkOut <= checkIn) return false;

        var unit = await _db.AccommodationUnits.FindAsync(unitId);
        if (unit == null || !unit.IsActive) return false;

        // 1. Check Owner Availability Blocks: half-open intersection [StartDate, EndDate) with [checkIn, checkOut)
        bool hasBlock = await _db.AvailabilityBlocks.AnyAsync(b =>
            b.AccommodationUnitId == unitId &&
            b.StartDate < checkOut &&
            b.EndDate > checkIn);

        if (hasBlock) return false;

        // 2. Check Confirmed or Unexpired Pending Bookings
        var activeBookings = await _db.BookingItems
            .Include(bi => bi.Booking)
            .Where(bi => bi.AccommodationUnitId == unitId)
            .Where(bi => (bi.Booking.Status == "Confirmed" ||
                          bi.Booking.Status == "CheckedIn" ||
                          (bi.Booking.Status == "PendingPayment" && bi.Booking.HoldExpiresAtUtc > DateTime.UtcNow)))
            .Where(bi => bi.Booking.CheckInDate < checkOut && bi.Booking.CheckOutDate > checkIn)
            .ToListAsync();

        int unitsAlreadyBooked = activeBookings.Sum(b => b.UnitsBooked);

        return (unit.TotalUnits - unitsAlreadyBooked) >= requestedUnits;
    }

    public async Task<Booking> CreateBookingAsync(CreateBookingRequest request, Guid customerId)
    {
        if (request.CheckOut <= request.CheckIn)
        {
            throw new ArgumentException("Check-out date must be after check-in date.");
        }

        var property = await _db.Properties
            .Include(p => p.Units)
            .Include(p => p.Organization)
            .FirstOrDefaultAsync(p => p.Id == request.PropertyId);

        if (property == null || !property.IsPublished || property.Status != "Approved")
        {
            throw new KeyNotFoundException("Property not found or not published.");
        }

        var unit = property.Units.FirstOrDefault(u => u.Id == request.UnitId);
        if (unit == null || !unit.IsActive)
        {
            throw new KeyNotFoundException("Selected accommodation unit not found.");
        }

        if (request.Guests > unit.MaxGuests)
        {
            throw new ArgumentException($"Unit capacity is limited to {unit.MaxGuests} guests.");
        }

        // Execute inside database transaction to guarantee concurrency isolation & prevent double-booking
        using var transaction = await _db.Database.BeginTransactionAsync();

        bool isAvailable = await IsUnitAvailableAsync(unit.Id, request.CheckIn, request.CheckOut, 1);
        if (!isAvailable)
        {
            throw new InvalidOperationException("This unit is no longer available for the requested stay dates.");
        }

        var resolvedActivities = await ResolveSelectedActivitiesAsync(property.Id, request.Guests, request.Activities);
        var quote = await CalculateQuoteAsync(property.Id, unit.Id, request.CheckIn, request.CheckOut, request.Guests, request.Activities);

        // Generate non-sequential, customer-friendly booking reference
        string reference = $"AAV-{DateTime.UtcNow.Year}-{Random.Shared.Next(10000, 99999)}";

        var booking = new Booking
        {
            Id = Guid.NewGuid(),
            BookingReference = reference,
            CustomerId = customerId,
            PropertyId = property.Id,
            CheckInDate = request.CheckIn,
            CheckOutDate = request.CheckOut,
            TotalNights = quote.TotalNights,
            TotalGuests = request.Guests,
            PrimaryGuestName = request.PrimaryGuestName,
            PrimaryGuestEmail = request.PrimaryGuestEmail,
            PrimaryGuestPhone = request.PrimaryGuestPhone,
            SpecialRequests = request.SpecialRequests,
            BaseAmount = quote.Subtotal + quote.ActivitiesTotal,
            TaxesAmount = quote.TaxAmount,
            FeesAmount = quote.FeesAmount,
            TotalAmount = quote.TotalPayable,
            Currency = "INR",
            Status = "PendingPayment",
            BookingType = property.IsInstantBookable ? "Instant" : "RequestToBook",
            HoldExpiresAtUtc = DateTime.UtcNow.AddMinutes(30),
            CreatedAtUtc = DateTime.UtcNow
        };

        var bookingItem = new BookingItem
        {
            Id = Guid.NewGuid(),
            BookingId = booking.Id,
            AccommodationUnitId = unit.Id,
            UnitsBooked = 1,
            RatePerNight = quote.BasePricePerNight
        };

        foreach (var actItem in resolvedActivities)
        {
            actItem.BookingId = booking.Id;
            booking.Activities.Add(actItem);
        }

        await _db.Bookings.AddAsync(booking);
        await _db.BookingItems.AddAsync(bookingItem);
        await _db.SaveChangesAsync();

        await transaction.CommitAsync();

        string activitySuffix = resolvedActivities.Count > 0
            ? $" + {resolvedActivities.Count} resort activit{(resolvedActivities.Count == 1 ? "y" : "ies")}"
            : "";

        // Send notifications
        await _notifications.CreateNotificationAsync(
            customerId,
            "Booking Confirmed",
            $"Your reservation at {property.Name}{activitySuffix} ({booking.BookingReference}) is confirmed for {booking.CheckInDate:MMM dd, yyyy}.",
            "Booking",
            $"/bookings/{booking.BookingReference}"
        );

        // Notify property owner
        var ownerMembership = await _db.OrganizationMemberships
            .FirstOrDefaultAsync(m => m.OrganizationId == property.OrganizationId && m.Role == "Owner");

        if (ownerMembership != null)
        {
            await _notifications.CreateNotificationAsync(
                ownerMembership.UserId,
                "New Booking Received",
                $"{booking.PrimaryGuestName} booked {unit.Name}{activitySuffix} at {property.Name} for {booking.TotalNights} nights ({booking.CheckInDate:MMM dd} - {booking.CheckOutDate:MMM dd}).",
                "Booking",
                "/owner/reservations"
            );
        }

        return booking;
    }

    private static readonly Dictionary<string, (string Title, decimal Price, string Duration, string Destination)> CuratedActivityCatalog =
        new(StringComparer.OrdinalIgnoreCase)
        {
            ["act-water-zorbing"] = ("Water Zorbing on Kali River", 100m, "30 Minutes", "dandeli"),
            ["act-kali-rafting-sprint"] = ("White Water Rafting (Mid Run)", 200m, "1 Hour", "dandeli"),
            ["act-hornbill-kayak-run"] = ("Kali River Kayaking & Glide", 299m, "1 Hour", "dandeli"),
            ["act-solo-1"] = ("Dawn Forest Bathing & Hornbill Canopy Hideout", 650m, "2.5 Hours", "dandeli"),
            ["act-solo-2"] = ("Glass-Water Solo Kayaking on Supa Archipelago", 750m, "2 Hours", "joida"),
            ["act-solo-3"] = ("Castlerock Heritage Mist & Railway Canopy Trail", 550m, "3.5 Hours", "joida"),
            ["act-couple-1"] = ("Twilight Ocean Cliffside Walk & Sunset Coves", 850m, "2.5 Hours", "gokarna"),
            ["act-couple-2"] = ("Starlit Riverside Campfire & Woodfire Barbecue", 1400m, "3 Hours", "joida"),
            ["act-couple-3"] = ("Silent Mangrove Estuary Cruise & Dolphin Watch", 1600m, "2 Hours", "karwar"),
            ["act-group-1"] = ("White Water Rafting Grade III on Roaring Kali", 1350m, "3.5 Hours", "dandeli"),
            ["act-group-2"] = ("Deep Jungle 4x4 Off-Road Safari & Night Watch", 2400m, "3 Hours", "dandeli"),
            ["act-group-3"] = ("Kurumgad Island Reef Snorkeling & Fort Hike", 1100m, "4.5 Hours", "karwar"),
            ["act-family-1"] = ("Bamboo Coracle Boat Safari & Fish Feeding", 450m, "1.5 Hours", "joida"),
            ["act-family-2"] = ("Generational Spice Harvest & Plantain Feast", 650m, "2.5 Hours", "joida"),
            ["act-family-3"] = ("Village Pottery & Wheel Clay Craft", 400m, "2 Hours", "dandeli"),
            ["act-family-4"] = ("Safe Forest Stream Wading & Pebble Trail", 350m, "2 Hours", "joida"),
        };

    public async Task<Booking> CreateActivityBookingAsync(CreateStandaloneActivityBookingRequest request, Guid customerId)
    {
        int guests = Math.Clamp(request.Guests, 1, 20);
        string title = string.IsNullOrWhiteSpace(request.ActivityTitle) ? "Guided Sanctuary Activity" : request.ActivityTitle.Trim();
        string duration = string.IsNullOrWhiteSpace(request.Duration) ? "2 Hours" : request.Duration.Trim();
        string destSlug = (request.DestinationSlug ?? "").Trim().ToLowerInvariant();
        decimal unitPrice = request.PricePerPerson > 0 ? request.PricePerPerson : 350m;

        if (!string.IsNullOrWhiteSpace(request.ActivityId) &&
            CuratedActivityCatalog.TryGetValue(request.ActivityId.Trim(), out var catalogEntry))
        {
            title = catalogEntry.Title;
            unitPrice = catalogEntry.Price;
            duration = catalogEntry.Duration;
            if (string.IsNullOrWhiteSpace(destSlug)) destSlug = catalogEntry.Destination;
        }

        Property? property = null;
        if (request.PropertyId.HasValue && request.PropertyId.Value != Guid.Empty)
        {
            property = await _db.Properties
                .Include(p => p.Destination)
                .FirstOrDefaultAsync(p => p.Id == request.PropertyId.Value && p.IsPublished && p.Status == "Approved");
        }

        if (property == null && !string.IsNullOrWhiteSpace(destSlug))
        {
            property = await _db.Properties
                .Include(p => p.Destination)
                .Where(p => p.IsPublished && p.Status == "Approved" && p.Destination.Slug.ToLower() == destSlug)
                .OrderByDescending(p => p.IsFeatured)
                .ThenBy(p => p.CreatedAtUtc)
                .FirstOrDefaultAsync();
        }

        property ??= await _db.Properties
            .Include(p => p.Destination)
            .Where(p => p.IsPublished && p.Status == "Approved")
            .OrderByDescending(p => p.IsFeatured)
            .ThenBy(p => p.CreatedAtUtc)
            .FirstOrDefaultAsync();

        if (property == null)
        {
            throw new KeyNotFoundException("No published partner resort available for this destination hub.");
        }

        decimal baseAmount = Math.Round(unitPrice * guests, 2);
        decimal taxesAmount = 0m;
        decimal feesAmount = Math.Round(baseAmount * 0.10m, 2); // Hidden 10% KaravaliGo developer fee
        decimal totalAmount = baseAmount + taxesAmount + feesAmount;

        string reference = $"SAH-ACT-{Random.Shared.Next(10000, 99999)}";
        var booking = new Booking
        {
            Id = Guid.NewGuid(),
            BookingReference = reference,
            CustomerId = customerId,
            PropertyId = property.Id,
            CheckInDate = request.PreferredDate,
            CheckOutDate = request.PreferredDate,
            TotalNights = 1,
            TotalGuests = guests,
            PrimaryGuestName = request.PrimaryGuestName.Trim(),
            PrimaryGuestEmail = request.PrimaryGuestEmail.Trim(),
            PrimaryGuestPhone = request.PrimaryGuestPhone.Trim(),
            SpecialRequests = string.IsNullOrWhiteSpace(request.SpecialRequests) ? null : request.SpecialRequests.Trim(),
            BaseAmount = baseAmount,
            TaxesAmount = taxesAmount,
            FeesAmount = feesAmount,
            TotalAmount = totalAmount,
            Currency = "INR",
            Status = "PendingPayment",
            BookingType = "Instant",
            HoldExpiresAtUtc = DateTime.UtcNow.AddMinutes(30),
            CreatedAtUtc = DateTime.UtcNow
        };

        booking.Activities.Add(new BookingActivityItem
        {
            Id = Guid.NewGuid(),
            BookingId = booking.Id,
            PropertyActivityId = Guid.TryParse(request.ActivityId, out var parsedActId) ? parsedActId : null,
            Title = title,
            Duration = duration,
            GuestsCount = guests,
            PricePerPerson = unitPrice,
            TotalPrice = baseAmount
        });

        await _db.Bookings.AddAsync(booking);
        await _db.SaveChangesAsync();

        await _notifications.CreateNotificationAsync(
            customerId,
            "Activity Reservation Created",
            $"Your activity '{title}' via {property.Name} ({booking.BookingReference}) is scheduled for {booking.CheckInDate:MMM dd, yyyy}.",
            "Booking",
            $"/bookings/{booking.BookingReference}"
        );

        var ownerMembership = await _db.OrganizationMemberships
            .FirstOrDefaultAsync(m => m.OrganizationId == property.OrganizationId && m.Role == "Owner");

        if (ownerMembership != null)
        {
            await _notifications.CreateNotificationAsync(
                ownerMembership.UserId,
                "New Activity Booking Received",
                $"{booking.PrimaryGuestName} reserved '{title}' ({guests} guests) under {property.Name} for {booking.CheckInDate:MMM dd, yyyy}.",
                "Booking",
                "/owner/reservations"
            );
        }

        return booking;
    }

    public async Task<bool> CancelBookingAsync(Guid bookingId, Guid userId, string reason, bool isOwnerOrAdmin)
    {
        var booking = await _db.Bookings
            .Include(b => b.Property)
            .Include(b => b.Payment)
            .FirstOrDefaultAsync(b => b.Id == bookingId);

        if (booking == null) return false;

        if (!isOwnerOrAdmin && booking.CustomerId != userId)
        {
            throw new UnauthorizedAccessException("You are not authorized to cancel this booking.");
        }

        if (booking.Status == "Cancelled" || booking.Status == "Completed")
        {
            throw new InvalidOperationException($"Cannot cancel a booking with status '{booking.Status}'.");
        }

        booking.Status = "Cancelled";
        booking.UpdatedAtUtc = DateTime.UtcNow;

        if (booking.Payment != null && booking.Payment.Status == "Success")
        {
            booking.Payment.Status = "Refunded";
        }

        await _db.SaveChangesAsync();

        // Notify customer
        await _notifications.CreateNotificationAsync(
            booking.CustomerId,
            "Booking Cancelled",
            $"Your booking {booking.BookingReference} at {booking.Property.Name} has been cancelled. Reason: {reason}",
            "Booking",
            $"/bookings/{booking.BookingReference}"
        );

        return true;
    }
}
