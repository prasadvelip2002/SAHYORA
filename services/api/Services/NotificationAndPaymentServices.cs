using System;
using System.Collections.Generic;
using System.Linq;
using System.Net.Http;
using System.Net.Http.Headers;
using System.Security.Cryptography;
using System.Text;
using System.Text.Json;
using System.Threading.Tasks;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;
using Aavora.Api.Data;
using Aavora.Api.Domain;

namespace Aavora.Api.Services;

public interface INotificationService
{
    Task<Notification> CreateNotificationAsync(Guid userId, string title, string message, string category, string? linkUrl = null);
    Task<List<Notification>> GetUserNotificationsAsync(Guid userId, int limit = 20);
    Task<bool> MarkAsReadAsync(Guid notificationId, Guid userId);
}

public class NotificationService : INotificationService
{
    private readonly AavoraDbContext _db;

    public NotificationService(AavoraDbContext db)
    {
        _db = db;
    }

    public async Task<Notification> CreateNotificationAsync(Guid userId, string title, string message, string category, string? linkUrl = null)
    {
        var notif = new Notification
        {
            Id = Guid.NewGuid(),
            UserId = userId,
            Title = title,
            Message = message,
            Category = category,
            LinkUrl = linkUrl,
            IsRead = false,
            CreatedAtUtc = DateTime.UtcNow
        };

        await _db.Notifications.AddAsync(notif);
        await _db.SaveChangesAsync();
        return notif;
    }

    public async Task<List<Notification>> GetUserNotificationsAsync(Guid userId, int limit = 20)
    {
        return await _db.Notifications
            .Where(n => n.UserId == userId)
            .OrderByDescending(n => n.CreatedAtUtc)
            .Take(limit)
            .ToListAsync();
    }

    public async Task<bool> MarkAsReadAsync(Guid notificationId, Guid userId)
    {
        var notif = await _db.Notifications.FirstOrDefaultAsync(n => n.Id == notificationId && n.UserId == userId);
        if (notif == null) return false;
        notif.IsRead = true;
        await _db.SaveChangesAsync();
        return true;
    }
}

public interface IPaymentService
{
    Task<Payment> ProcessDevelopmentPaymentAsync(Guid bookingId, string paymentMethod);
}

public class DevelopmentPaymentService : IPaymentService
{
    private readonly AavoraDbContext _db;

    public DevelopmentPaymentService(AavoraDbContext db)
    {
        _db = db;
    }

    public async Task<Payment> ProcessDevelopmentPaymentAsync(Guid bookingId, string paymentMethod)
    {
        var booking = await _db.Bookings
            .Include(b => b.Payment)
            .FirstOrDefaultAsync(b => b.Id == bookingId);

        if (booking == null)
        {
            throw new KeyNotFoundException("Booking not found.");
        }

        if (booking.Payment != null && booking.Payment.Status == "Success")
        {
            return booking.Payment;
        }

        var payment = new Payment
        {
            Id = Guid.NewGuid(),
            BookingId = booking.Id,
            PaymentReference = $"PAY-RZP-{Random.Shared.Next(100000, 999999)}",
            Provider = string.IsNullOrWhiteSpace(paymentMethod) ? "Razorpay" : $"Razorpay ({paymentMethod})",
            Amount = booking.TotalAmount,
            Currency = booking.Currency,
            Status = "Success",
            GatewayOrderId = $"order_rzp_{Guid.NewGuid():N}",
            GatewayPaymentId = $"pay_rzp_{Guid.NewGuid():N}",
            CreatedAtUtc = DateTime.UtcNow,
            CompletedAtUtc = DateTime.UtcNow
        };

        booking.Status = "Confirmed";
        booking.HoldExpiresAtUtc = null;
        await _db.Payments.AddAsync(payment);
        await _db.SaveChangesAsync();

        return payment;
    }
}

public record RazorpayOrderResult(
    string OrderId,
    long AmountPaise,
    string Currency,
    string KeyId,
    string Receipt
);

public record RazorpayWebhookOutcome(
    bool SignatureValid,
    bool IsConfigured,
    bool Processed,
    bool AlreadyProcessed,
    string EventName,
    string Message
);

public interface IRazorpayService
{
    bool IsConfigured { get; }
    bool IsWebhookConfigured { get; }
    string KeyId { get; }
    Task<RazorpayOrderResult> CreateOrderAsync(
        decimal amountInr,
        string currency,
        string receipt,
        Dictionary<string, string>? notes = null);
    bool VerifySignature(string orderId, string paymentId, string signature);
    bool VerifyWebhookSignature(string rawBody, string signature);
    Task<RazorpayWebhookOutcome> ProcessWebhookAsync(string rawBody, string signature);
    Task<RazorpayOrderResult> CreateBookingOrderAsync(Guid bookingId, Guid currentUserId);
    Task<Booking> VerifyBookingPaymentAsync(
        Guid bookingId,
        Guid currentUserId,
        string orderId,
        string paymentId,
        string signature,
        string? paymentMethod = null);
}

public class RazorpayService : IRazorpayService
{
    private readonly AavoraDbContext _db;
    private readonly IHttpClientFactory _httpClientFactory;
    private readonly string _keyId;
    private readonly string _keySecret;
    private readonly string _webhookSecret;

    public RazorpayService(
        AavoraDbContext db,
        IHttpClientFactory httpClientFactory,
        IConfiguration configuration)
    {
        _db = db;
        _httpClientFactory = httpClientFactory;
        _keyId = (configuration["Razorpay:KeyId"]
            ?? Environment.GetEnvironmentVariable("Razorpay__KeyId")
            ?? string.Empty).Trim();
        _keySecret = (configuration["Razorpay:KeySecret"]
            ?? Environment.GetEnvironmentVariable("Razorpay__KeySecret")
            ?? string.Empty).Trim();
        _webhookSecret = (configuration["Razorpay:WebhookSecret"]
            ?? Environment.GetEnvironmentVariable("Razorpay__WebhookSecret")
            ?? Environment.GetEnvironmentVariable("RAZORPAY_WEBHOOK_SECRET")
            ?? string.Empty).Trim();
    }

    public bool IsConfigured =>
        !string.IsNullOrWhiteSpace(_keyId) && !string.IsNullOrWhiteSpace(_keySecret);

    public bool IsWebhookConfigured => !string.IsNullOrWhiteSpace(_webhookSecret);

    public string KeyId => _keyId;

    public async Task<RazorpayOrderResult> CreateOrderAsync(
        decimal amountInr,
        string currency,
        string receipt,
        Dictionary<string, string>? notes = null)
    {
        if (!IsConfigured)
        {
            throw new InvalidOperationException(
                "Razorpay is not configured on the backend. Set Razorpay__KeyId and Razorpay__KeySecret.");
        }

        if (amountInr <= 0)
        {
            throw new ArgumentException("Order amount must be greater than zero.");
        }

        long amountPaise = (long)Math.Round(amountInr * 100m, MidpointRounding.AwayFromZero);
        if (amountPaise < 100)
        {
            amountPaise = 100;
        }

        string safeCurrency = string.IsNullOrWhiteSpace(currency) ? "INR" : currency.Trim().ToUpperInvariant();
        string safeReceipt = string.IsNullOrWhiteSpace(receipt)
            ? $"sah_{Guid.NewGuid():N}"[..24]
            : (receipt.Length > 40 ? receipt[..40] : receipt);

        var client = _httpClientFactory.CreateClient();
        var authBytes = Encoding.UTF8.GetBytes($"{_keyId}:{_keySecret}");
        client.DefaultRequestHeaders.Authorization =
            new AuthenticationHeaderValue("Basic", Convert.ToBase64String(authBytes));

        var payload = new
        {
            amount = amountPaise,
            currency = safeCurrency,
            receipt = safeReceipt,
            notes = notes ?? new Dictionary<string, string>()
        };

        using var content = new StringContent(
            JsonSerializer.Serialize(payload),
            Encoding.UTF8,
            "application/json");

        using var response = await client.PostAsync("https://api.razorpay.com/v1/orders", content);
        var responseBody = await response.Content.ReadAsStringAsync();

        if (!response.IsSuccessStatusCode)
        {
            string reason = responseBody;
            try
            {
                using var errDoc = JsonDocument.Parse(responseBody);
                if (errDoc.RootElement.TryGetProperty("error", out var errObj) &&
                    errObj.TryGetProperty("description", out var desc))
                {
                    reason = desc.GetString() ?? responseBody;
                }
            }
            catch
            {
                // Keep raw response if non-JSON
            }
            throw new InvalidOperationException($"Razorpay order creation failed: {reason}");
        }

        using var doc = JsonDocument.Parse(responseBody);
        string orderId = doc.RootElement.GetProperty("id").GetString()
            ?? throw new InvalidOperationException("Razorpay did not return an order id.");

        return new RazorpayOrderResult(orderId, amountPaise, safeCurrency, _keyId, safeReceipt);
    }

    private static bool VerifyHmacSha256Hex(string payload, string secret, string signature)
    {
        if (string.IsNullOrWhiteSpace(secret) ||
            string.IsNullOrEmpty(payload) ||
            string.IsNullOrWhiteSpace(signature))
        {
            return false;
        }

        var messageBytes = Encoding.UTF8.GetBytes(payload);
        var secretBytes = Encoding.UTF8.GetBytes(secret);
        using var hmac = new HMACSHA256(secretBytes);
        var expectedBytes = Encoding.UTF8.GetBytes(
            Convert.ToHexStringLower(hmac.ComputeHash(messageBytes)));
        var actualBytes = Encoding.UTF8.GetBytes(signature.Trim().ToLowerInvariant());

        return expectedBytes.Length == actualBytes.Length &&
               CryptographicOperations.FixedTimeEquals(expectedBytes, actualBytes);
    }

    public bool VerifySignature(string orderId, string paymentId, string signature)
    {
        if (string.IsNullOrWhiteSpace(orderId) || string.IsNullOrWhiteSpace(paymentId))
        {
            return false;
        }

        return VerifyHmacSha256Hex($"{orderId}|{paymentId}", _keySecret, signature);
    }

    public bool VerifyWebhookSignature(string rawBody, string signature) =>
        VerifyHmacSha256Hex(rawBody, _webhookSecret, signature);

    public async Task<RazorpayWebhookOutcome> ProcessWebhookAsync(string rawBody, string signature)
    {
        if (!IsWebhookConfigured)
        {
            return new RazorpayWebhookOutcome(
                SignatureValid: false,
                IsConfigured: false,
                Processed: false,
                AlreadyProcessed: false,
                EventName: string.Empty,
                Message: "RAZORPAY_WEBHOOK_SECRET is not configured on the backend.");
        }

        if (!VerifyWebhookSignature(rawBody, signature))
        {
            return new RazorpayWebhookOutcome(
                SignatureValid: false,
                IsConfigured: true,
                Processed: false,
                AlreadyProcessed: false,
                EventName: string.Empty,
                Message: "Invalid X-Razorpay-Signature.");
        }

        using var doc = JsonDocument.Parse(rawBody);
        var root = doc.RootElement;
        string eventName = root.TryGetProperty("event", out var evtProp)
            ? evtProp.GetString() ?? string.Empty
            : string.Empty;

        string? orderId = null;
        string? paymentId = null;
        string? method = null;
        long? amountPaise = null;
        string? currency = null;
        Guid? noteBookingId = null;

        if (root.TryGetProperty("payload", out var payloadEl))
        {
            if (payloadEl.TryGetProperty("payment", out var paymentWrap) &&
                paymentWrap.TryGetProperty("entity", out var payEntity))
            {
                if (payEntity.TryGetProperty("id", out var pid)) paymentId = pid.GetString();
                if (payEntity.TryGetProperty("order_id", out var oid)) orderId = oid.GetString();
                if (payEntity.TryGetProperty("method", out var mProp)) method = mProp.GetString();
                if (payEntity.TryGetProperty("amount", out var amtProp) && amtProp.TryGetInt64(out var parsedAmt))
                    amountPaise = parsedAmt;
                if (payEntity.TryGetProperty("currency", out var curProp)) currency = curProp.GetString();
                if (payEntity.TryGetProperty("notes", out var notesEl) &&
                    notesEl.TryGetProperty("bookingId", out var bidProp) &&
                    Guid.TryParse(bidProp.GetString(), out var parsedBid))
                {
                    noteBookingId = parsedBid;
                }
            }

            if (payloadEl.TryGetProperty("order", out var orderWrap) &&
                orderWrap.TryGetProperty("entity", out var ordEntity))
            {
                if (string.IsNullOrWhiteSpace(orderId) && ordEntity.TryGetProperty("id", out var oid))
                    orderId = oid.GetString();
                if (!noteBookingId.HasValue &&
                    ordEntity.TryGetProperty("notes", out var ordNotes) &&
                    ordNotes.TryGetProperty("bookingId", out var bidProp) &&
                    Guid.TryParse(bidProp.GetString(), out var parsedBid))
                {
                    noteBookingId = parsedBid;
                }
            }
        }

        if (eventName != "payment.captured" && eventName != "order.paid" && eventName != "payment.failed")
        {
            return new RazorpayWebhookOutcome(true, true, false, false, eventName, $"Event '{eventName}' acknowledged.");
        }

        Booking? booking = null;
        if (!string.IsNullOrWhiteSpace(orderId))
        {
            booking = await _db.Bookings
                .Include(b => b.Payment)
                .FirstOrDefaultAsync(b => b.Payment != null &&
                    (b.Payment.GatewayOrderId == orderId || b.Payment.PaymentReference == orderId));
        }

        if (booking == null && noteBookingId.HasValue)
        {
            booking = await _db.Bookings
                .Include(b => b.Payment)
                .FirstOrDefaultAsync(b => b.Id == noteBookingId.Value);
        }

        if (booking == null)
        {
            return new RazorpayWebhookOutcome(true, true, false, false, eventName, "No matching booking found for webhook order.");
        }

        var now = DateTime.UtcNow;

        if (eventName == "payment.failed")
        {
            if (booking.Payment != null && string.Equals(booking.Payment.Status, "Success", StringComparison.OrdinalIgnoreCase))
            {
                return new RazorpayWebhookOutcome(true, true, false, true, eventName, "Booking is already marked paid; failed webhook ignored.");
            }

            if (booking.Payment != null)
            {
                booking.Payment.Status = "Failed";
                if (!string.IsNullOrWhiteSpace(paymentId)) booking.Payment.GatewayPaymentId = paymentId;
            }

            await _db.AuditLogs.AddAsync(new AuditLog
            {
                Id = Guid.NewGuid(),
                UserId = booking.CustomerId,
                Action = "RazorpayWebhookFailed",
                EntityName = "Booking",
                EntityId = booking.Id.ToString(),
                Details = $"Webhook {eventName} recorded for order {orderId ?? "n/a"}, payment {paymentId ?? "n/a"}.",
                TimestampUtc = now
            });
            await _db.SaveChangesAsync();
            return new RazorpayWebhookOutcome(true, true, true, false, eventName, "Payment failure recorded.");
        }

        // payment.captured or order.paid
        if (booking.Payment != null &&
            string.Equals(booking.Payment.Status, "Success", StringComparison.OrdinalIgnoreCase) &&
            (string.IsNullOrWhiteSpace(paymentId) || string.Equals(booking.Payment.GatewayPaymentId, paymentId, StringComparison.Ordinal)))
        {
            return new RazorpayWebhookOutcome(true, true, true, true, eventName, "Payment already confirmed (idempotent webhook).");
        }

        long expectedPaise = (long)Math.Round(booking.TotalAmount * 100m, MidpointRounding.AwayFromZero);
        if (amountPaise.HasValue && Math.Abs(amountPaise.Value - expectedPaise) > 100)
        {
            await _db.AuditLogs.AddAsync(new AuditLog
            {
                Id = Guid.NewGuid(),
                UserId = booking.CustomerId,
                Action = "RazorpayWebhookAmountMismatch",
                EntityName = "Booking",
                EntityId = booking.Id.ToString(),
                Details = $"Rejected {eventName}: webhook amount {amountPaise.Value} paise != expected {expectedPaise} paise.",
                TimestampUtc = now
            });
            await _db.SaveChangesAsync();
            return new RazorpayWebhookOutcome(true, true, false, false, eventName, "Payment amount mismatch detected.");
        }

        if (!string.IsNullOrWhiteSpace(currency) &&
            !string.Equals(currency.Trim(), booking.Currency, StringComparison.OrdinalIgnoreCase))
        {
            return new RazorpayWebhookOutcome(true, true, false, false, eventName, "Payment currency mismatch.");
        }

        var providerLabel = string.IsNullOrWhiteSpace(method) ? "Razorpay" : $"Razorpay ({method})";
        var effectiveOrderId = orderId ?? booking.Payment?.GatewayOrderId ?? string.Empty;
        var effectivePaymentId = paymentId ?? effectiveOrderId;

        if (booking.Payment == null)
        {
            await _db.Payments.AddAsync(new Payment
            {
                Id = Guid.NewGuid(),
                BookingId = booking.Id,
                PaymentReference = effectivePaymentId,
                Provider = providerLabel,
                Amount = booking.TotalAmount,
                Currency = booking.Currency,
                Status = "Success",
                GatewayOrderId = effectiveOrderId,
                GatewayPaymentId = effectivePaymentId,
                CreatedAtUtc = now,
                CompletedAtUtc = now
            });
        }
        else
        {
            booking.Payment.PaymentReference = effectivePaymentId;
            booking.Payment.Provider = providerLabel;
            booking.Payment.Status = "Success";
            if (!string.IsNullOrWhiteSpace(effectiveOrderId)) booking.Payment.GatewayOrderId = effectiveOrderId;
            if (!string.IsNullOrWhiteSpace(paymentId)) booking.Payment.GatewayPaymentId = paymentId;
            booking.Payment.CompletedAtUtc = now;
        }

        booking.Status = "Confirmed";
        booking.HoldExpiresAtUtc = null;
        booking.UpdatedAtUtc = now;

        await _db.AuditLogs.AddAsync(new AuditLog
        {
            Id = Guid.NewGuid(),
            UserId = booking.CustomerId,
            Action = "RazorpayWebhookConfirmed",
            EntityName = "Booking",
            EntityId = booking.Id.ToString(),
            Details = $"Verified {eventName} confirmed booking {booking.BookingReference} ({effectivePaymentId}).",
            TimestampUtc = now
        });

        await _db.SaveChangesAsync();
        return new RazorpayWebhookOutcome(true, true, true, false, eventName, "Booking payment confirmed via webhook.");
    }

    public async Task<RazorpayOrderResult> CreateBookingOrderAsync(Guid bookingId, Guid currentUserId)
    {
        var booking = await _db.Bookings
            .Include(b => b.Payment)
            .FirstOrDefaultAsync(b => b.Id == bookingId);

        if (booking == null)
        {
            throw new KeyNotFoundException("Booking not found.");
        }

        if (booking.CustomerId != currentUserId)
        {
            throw new UnauthorizedAccessException("You are not authorized to pay for this booking.");
        }

        if (booking.Status == "Cancelled")
        {
            throw new InvalidOperationException("Cancelled bookings cannot be paid.");
        }

        if (booking.Payment != null && booking.Payment.Status == "Success")
        {
            throw new InvalidOperationException("This booking is already paid.");
        }

        var notes = new Dictionary<string, string>
        {
            ["bookingId"] = booking.Id.ToString(),
            ["bookingReference"] = booking.BookingReference
        };

        var order = await CreateOrderAsync(
            booking.TotalAmount,
            booking.Currency,
            booking.BookingReference,
            notes);

        if (booking.Payment == null)
        {
            var pendingPayment = new Payment
            {
                Id = Guid.NewGuid(),
                BookingId = booking.Id,
                PaymentReference = order.OrderId,
                Provider = "Razorpay",
                Amount = booking.TotalAmount,
                Currency = order.Currency,
                Status = "Pending",
                GatewayOrderId = order.OrderId,
                CreatedAtUtc = DateTime.UtcNow
            };
            await _db.Payments.AddAsync(pendingPayment);
        }
        else
        {
            booking.Payment.Provider = "Razorpay";
            booking.Payment.GatewayOrderId = order.OrderId;
            booking.Payment.PaymentReference = order.OrderId;
            booking.Payment.Status = "Pending";
        }

        await _db.SaveChangesAsync();
        return order;
    }

    public async Task<Booking> VerifyBookingPaymentAsync(
        Guid bookingId,
        Guid currentUserId,
        string orderId,
        string paymentId,
        string signature,
        string? paymentMethod = null)
    {
        var booking = await _db.Bookings
            .Include(b => b.Payment)
            .FirstOrDefaultAsync(b => b.Id == bookingId);

        if (booking == null)
        {
            throw new KeyNotFoundException("Booking not found.");
        }

        if (booking.CustomerId != currentUserId)
        {
            throw new UnauthorizedAccessException("You are not authorized to verify payment for this booking.");
        }

        if (!VerifySignature(orderId, paymentId, signature))
        {
            throw new UnauthorizedAccessException("Invalid Razorpay payment signature.");
        }

        if (booking.Payment != null &&
            !string.IsNullOrWhiteSpace(booking.Payment.GatewayOrderId) &&
            !string.Equals(booking.Payment.GatewayOrderId, orderId, StringComparison.Ordinal))
        {
            throw new InvalidOperationException("Order ID mismatch for this booking.");
        }

        var now = DateTime.UtcNow;
        var providerLabel = string.IsNullOrWhiteSpace(paymentMethod)
            ? "Razorpay"
            : $"Razorpay ({paymentMethod})";

        if (booking.Payment == null)
        {
            var payment = new Payment
            {
                Id = Guid.NewGuid(),
                BookingId = booking.Id,
                PaymentReference = paymentId,
                Provider = providerLabel,
                Amount = booking.TotalAmount,
                Currency = booking.Currency,
                Status = "Success",
                GatewayOrderId = orderId,
                GatewayPaymentId = paymentId,
                CreatedAtUtc = now,
                CompletedAtUtc = now
            };
            await _db.Payments.AddAsync(payment);
        }
        else
        {
            booking.Payment.PaymentReference = paymentId;
            booking.Payment.Provider = providerLabel;
            booking.Payment.Status = "Success";
            booking.Payment.GatewayOrderId = orderId;
            booking.Payment.GatewayPaymentId = paymentId;
            booking.Payment.CompletedAtUtc = now;
        }

        booking.Status = "Confirmed";
        booking.HoldExpiresAtUtc = null;
        booking.UpdatedAtUtc = now;
        await _db.SaveChangesAsync();

        return booking;
    }
}
