using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using Microsoft.EntityFrameworkCore;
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
