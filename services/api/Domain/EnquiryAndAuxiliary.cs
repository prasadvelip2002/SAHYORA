using System;
using System.Collections.Generic;

namespace Aavora.Api.Domain;

public class Enquiry
{
    public Guid Id { get; set; } = Guid.NewGuid();
    public Guid CustomerId { get; set; }
    public User Customer { get; set; } = null!;
    public Guid PropertyId { get; set; }
    public Property Property { get; set; } = null!;

    public DateOnly RequestedCheckIn { get; set; }
    public DateOnly RequestedCheckOut { get; set; }
    public int GuestsCount { get; set; } = 2;
    public string InitialMessage { get; set; } = string.Empty;

    // Status: Submitted, Responded, Accepted, Declined, Converted, Closed
    public string Status { get; set; } = "Submitted";
    public DateTime CreatedAtUtc { get; set; } = DateTime.UtcNow;

    public ICollection<EnquiryMessage> Messages { get; set; } = new List<EnquiryMessage>();
}

public class EnquiryMessage
{
    public Guid Id { get; set; } = Guid.NewGuid();
    public Guid EnquiryId { get; set; }
    public Enquiry Enquiry { get; set; } = null!;
    public Guid SenderUserId { get; set; }
    public User SenderUser { get; set; } = null!;
    public string Message { get; set; } = string.Empty;
    public DateTime SentAtUtc { get; set; } = DateTime.UtcNow;
}

public class Payment
{
    public Guid Id { get; set; } = Guid.NewGuid();
    public Guid BookingId { get; set; }
    public Booking Booking { get; set; } = null!;

    public string PaymentReference { get; set; } = string.Empty;
    public string Provider { get; set; } = "DevelopmentSandbox"; // DevelopmentSandbox, Razorpay
    public decimal Amount { get; set; }
    public string Currency { get; set; } = "INR";
    public string Status { get; set; } = "Success"; // Pending, Success, Failed, Refunded
    public string? GatewayOrderId { get; set; }
    public string? GatewayPaymentId { get; set; }
    public DateTime CreatedAtUtc { get; set; } = DateTime.UtcNow;
    public DateTime? CompletedAtUtc { get; set; }
}

public class Review
{
    public Guid Id { get; set; } = Guid.NewGuid();
    public Guid BookingId { get; set; }
    public Booking Booking { get; set; } = null!;
    public Guid CustomerId { get; set; }
    public User Customer { get; set; } = null!;
    public Guid PropertyId { get; set; }
    public Property Property { get; set; } = null!;

    public int Rating { get; set; } = 5; // 1-5
    public string Comment { get; set; } = string.Empty;
    public string? OwnerResponse { get; set; }
    public string Status { get; set; } = "Approved"; // Approved, Flagged, Pending
    public DateTime CreatedAtUtc { get; set; } = DateTime.UtcNow;
}

public class SavedProperty
{
    public Guid Id { get; set; } = Guid.NewGuid();
    public Guid CustomerId { get; set; }
    public User Customer { get; set; } = null!;
    public Guid PropertyId { get; set; }
    public Property Property { get; set; } = null!;
    public DateTime SavedAtUtc { get; set; } = DateTime.UtcNow;
}

public class Notification
{
    public Guid Id { get; set; } = Guid.NewGuid();
    public Guid UserId { get; set; }
    public User User { get; set; } = null!;
    public string Title { get; set; } = string.Empty;
    public string Message { get; set; } = string.Empty;
    public string Category { get; set; } = "Booking"; // Booking, Enquiry, System, Review
    public string? LinkUrl { get; set; }
    public bool IsRead { get; set; } = false;
    public DateTime CreatedAtUtc { get; set; } = DateTime.UtcNow;
}

public class AuditLog
{
    public Guid Id { get; set; } = Guid.NewGuid();
    public Guid? UserId { get; set; }
    public string Action { get; set; } = string.Empty;
    public string EntityName { get; set; } = string.Empty;
    public string? EntityId { get; set; }
    public string? Details { get; set; }
    public DateTime TimestampUtc { get; set; } = DateTime.UtcNow;
}
