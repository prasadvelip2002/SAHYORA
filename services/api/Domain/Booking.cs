using System;
using System.Collections.Generic;

namespace Aavora.Api.Domain;

public class Booking
{
    public Guid Id { get; set; } = Guid.NewGuid();
    public string BookingReference { get; set; } = string.Empty; // e.g. "AAV-2026-48912"
    public Guid CustomerId { get; set; }
    public User Customer { get; set; } = null!;
    public Guid PropertyId { get; set; }
    public Property Property { get; set; } = null!;

    public DateOnly CheckInDate { get; set; }
    public DateOnly CheckOutDate { get; set; }
    public int TotalNights { get; set; }
    public int TotalGuests { get; set; }

    public string PrimaryGuestName { get; set; } = string.Empty;
    public string PrimaryGuestEmail { get; set; } = string.Empty;
    public string PrimaryGuestPhone { get; set; } = string.Empty;
    public string? SpecialRequests { get; set; }

    // Pricing breakdown
    public decimal BaseAmount { get; set; }
    public decimal TaxesAmount { get; set; } // GST
    public decimal FeesAmount { get; set; }
    public decimal TotalAmount { get; set; }
    public string Currency { get; set; } = "INR";

    // Lifecycle: PendingPayment, Confirmed, CheckedIn, Completed, Cancelled, Rejected
    public string Status { get; set; } = "Confirmed";
    public DateTime? HoldExpiresAtUtc { get; set; }
    public string BookingType { get; set; } = "Instant"; // Instant, RequestToBook

    public DateTime CreatedAtUtc { get; set; } = DateTime.UtcNow;
    public DateTime? UpdatedAtUtc { get; set; }

    // Navigation
    public ICollection<BookingItem> Items { get; set; } = new List<BookingItem>();
    public ICollection<BookingActivityItem> Activities { get; set; } = new List<BookingActivityItem>();
    public Payment? Payment { get; set; }
    public Review? Review { get; set; }
}

public class BookingItem
{
    public Guid Id { get; set; } = Guid.NewGuid();
    public Guid BookingId { get; set; }
    public Booking Booking { get; set; } = null!;
    public Guid AccommodationUnitId { get; set; }
    public AccommodationUnit AccommodationUnit { get; set; } = null!;
    public int UnitsBooked { get; set; } = 1;
    public decimal RatePerNight { get; set; }
}

public class BookingActivityItem
{
    public Guid Id { get; set; } = Guid.NewGuid();
    public Guid BookingId { get; set; }
    public Booking Booking { get; set; } = null!;
    public Guid? PropertyActivityId { get; set; }
    public string Title { get; set; } = string.Empty;
    public string Duration { get; set; } = string.Empty;
    public int GuestsCount { get; set; } = 1;
    public decimal PricePerPerson { get; set; }
    public decimal TotalPrice { get; set; }
}
