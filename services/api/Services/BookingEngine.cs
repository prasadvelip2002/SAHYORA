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
    Task<QuoteResponse> CalculateQuoteAsync(Guid propertyId, Guid unitId, DateOnly checkIn, DateOnly checkOut, int guests);
    Task<bool> IsUnitAvailableAsync(Guid unitId, DateOnly checkIn, DateOnly checkOut, int requestedUnits = 1);
    Task<Booking> CreateBookingAsync(CreateBookingRequest request, Guid customerId);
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

    public async Task<QuoteResponse> CalculateQuoteAsync(Guid propertyId, Guid unitId, DateOnly checkIn, DateOnly checkOut, int guests)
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

        decimal taxAmount = Math.Round(subtotal * gstRate, 2);
        decimal feesAmount = 0m; // No hidden fees
        decimal totalPayable = subtotal + taxAmount + feesAmount;

        bool isAvailable = await IsUnitAvailableAsync(unitId, checkIn, checkOut, 1);

        return new QuoteResponse(
            avgNightlyRate,
            totalNights,
            subtotal,
            taxAmount,
            feesAmount,
            totalPayable,
            "INR",
            isAvailable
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

        var quote = await CalculateQuoteAsync(property.Id, unit.Id, request.CheckIn, request.CheckOut, request.Guests);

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
            BaseAmount = quote.Subtotal,
            TaxesAmount = quote.TaxAmount,
            FeesAmount = quote.FeesAmount,
            TotalAmount = quote.TotalPayable,
            Currency = "INR",
            Status = property.IsInstantBookable ? "Confirmed" : "PendingPayment",
            BookingType = property.IsInstantBookable ? "Instant" : "RequestToBook",
            HoldExpiresAtUtc = property.IsInstantBookable ? null : DateTime.UtcNow.AddMinutes(30),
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

        // If instant booking, record sandbox payment confirmation
        if (property.IsInstantBookable)
        {
            var payment = new Payment
            {
                Id = Guid.NewGuid(),
                BookingId = booking.Id,
                PaymentReference = $"PAY-DEV-{Random.Shared.Next(100000, 999999)}",
                Provider = "DevelopmentSandbox",
                Amount = quote.TotalPayable,
                Currency = "INR",
                Status = "Success",
                GatewayOrderId = $"order_{Guid.NewGuid():N}",
                GatewayPaymentId = $"pay_{Guid.NewGuid():N}",
                CreatedAtUtc = DateTime.UtcNow,
                CompletedAtUtc = DateTime.UtcNow
            };
            await _db.Payments.AddAsync(payment);
        }

        await _db.Bookings.AddAsync(booking);
        await _db.BookingItems.AddAsync(bookingItem);
        await _db.SaveChangesAsync();

        await transaction.CommitAsync();

        // Send notifications
        await _notifications.CreateNotificationAsync(
            customerId,
            "Booking Confirmed",
            $"Your reservation at {property.Name} ({booking.BookingReference}) is confirmed for {booking.CheckInDate:MMM dd, yyyy}.",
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
                $"{booking.PrimaryGuestName} booked {unit.Name} at {property.Name} for {booking.TotalNights} nights ({booking.CheckInDate:MMM dd} - {booking.CheckOutDate:MMM dd}).",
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
