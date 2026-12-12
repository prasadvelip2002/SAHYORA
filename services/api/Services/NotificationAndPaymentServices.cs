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

public interface IRazorpayService
{
    bool IsConfigured { get; }
    string KeyId { get; }
    Task<RazorpayOrderResult> CreateOrderAsync(
        decimal amountInr,
        string currency,
        string receipt,
        Dictionary<string, string>? notes = null);
    bool VerifySignature(string orderId, string paymentId, string signature);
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
    }

    public bool IsConfigured =>
        !string.IsNullOrWhiteSpace(_keyId) && !string.IsNullOrWhiteSpace(_keySecret);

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

    public bool VerifySignature(string orderId, string paymentId, string signature)
    {
        if (string.IsNullOrWhiteSpace(_keySecret) ||
            string.IsNullOrWhiteSpace(orderId) ||
            string.IsNullOrWhiteSpace(paymentId) ||
            string.IsNullOrWhiteSpace(signature))
        {
            return false;
        }

        var messageBytes = Encoding.UTF8.GetBytes($"{orderId}|{paymentId}");
        var secretBytes = Encoding.UTF8.GetBytes(_keySecret);
        using var hmac = new HMACSHA256(secretBytes);
        var expectedBytes = Encoding.UTF8.GetBytes(
            Convert.ToHexStringLower(hmac.ComputeHash(messageBytes)));
        var actualBytes = Encoding.UTF8.GetBytes(signature.Trim().ToLowerInvariant());

        return expectedBytes.Length == actualBytes.Length &&
               CryptographicOperations.FixedTimeEquals(expectedBytes, actualBytes);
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
