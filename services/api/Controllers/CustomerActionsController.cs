using System;
using System.Collections.Generic;
using System.Linq;
using System.Security.Claims;
using System.Text.Json;
using System.Threading.Tasks;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Aavora.Api.Data;
using Aavora.Api.Domain;
using Aavora.Api.DTOs;
using Aavora.Api.Services;

namespace Aavora.Api.Controllers;

[Authorize]
[ApiController]
[Route("api/v1/[controller]")]
public class CustomerActionsController : ControllerBase
{
    private readonly AavoraDbContext _db;
    private readonly INotificationService _notifications;
    private readonly IAppCacheService _cache;

    public CustomerActionsController(
        AavoraDbContext db,
        INotificationService notifications,
        IAppCacheService cache)
    {
        _db = db;
        _notifications = notifications;
        _cache = cache;
    }

    [HttpGet("saved")]
    public async Task<ActionResult<List<PropertySummaryDto>>> GetSavedProperties()
    {
        var userIdStr = User.FindFirstValue(ClaimTypes.NameIdentifier) ?? User.FindFirstValue("sub");
        if (!Guid.TryParse(userIdStr, out var customerId)) return Unauthorized();

        var saved = await _db.SavedProperties
            .Include(s => s.Property)
                .ThenInclude(p => p.Destination)
            .Include(s => s.Property)
                .ThenInclude(p => p.Category)
            .Include(s => s.Property)
                .ThenInclude(p => p.Images)
            .Include(s => s.Property)
                .ThenInclude(p => p.Units)
            .Include(s => s.Property)
                .ThenInclude(p => p.Reviews)
            .Where(s => s.CustomerId == customerId && s.Property.IsPublished && s.Property.Status == "Approved")
            .OrderByDescending(s => s.SavedAtUtc)
            .Select(s => s.Property)
            .ToListAsync();

        var dtos = saved.Select(p =>
        {
            var primaryImg = p.Images.FirstOrDefault(i => i.IsPrimary)?.ImageUrl ?? p.Images.FirstOrDefault()?.ImageUrl;
            var startingRate = p.Units.Where(u => u.IsActive).Select(u => u.BaseNightlyRate).DefaultIfEmpty(0m).Min();
            var approvedReviews = p.Reviews.Where(r => r.Status == "Approved").ToList();
            double avgRating = approvedReviews.Any() ? Math.Round(approvedReviews.Average(r => r.Rating), 1) : 0;
            var amenities = JsonSerializer.Deserialize<List<string>>(p.AmenitiesJson) ?? new List<string>();

            return new PropertySummaryDto(
                p.Id,
                p.Name,
                p.Slug,
                p.Tagline,
                p.Category.Name,
                p.Category.Slug,
                p.Destination.Name,
                p.Destination.Slug,
                p.AddressLine,
                primaryImg,
                startingRate,
                avgRating,
                approvedReviews.Count,
                p.IsInstantBookable,
                amenities
            );
        }).ToList();

        return Ok(dtos);
    }

    [HttpPost("saved/{propertyId}")]
    public async Task<ActionResult> ToggleSaveProperty(Guid propertyId)
    {
        var userIdStr = User.FindFirstValue(ClaimTypes.NameIdentifier) ?? User.FindFirstValue("sub");
        if (!Guid.TryParse(userIdStr, out var customerId)) return Unauthorized();

        var existing = await _db.SavedProperties
            .FirstOrDefaultAsync(s => s.CustomerId == customerId && s.PropertyId == propertyId);

        if (existing != null)
        {
            _db.SavedProperties.Remove(existing);
            await _db.SaveChangesAsync();
            return Ok(new { saved = false });
        }

        var save = new SavedProperty
        {
            Id = Guid.NewGuid(),
            CustomerId = customerId,
            PropertyId = propertyId,
            SavedAtUtc = DateTime.UtcNow
        };
        await _db.SavedProperties.AddAsync(save);
        await _db.SaveChangesAsync();

        return Ok(new { saved = true });
    }

    public record SubmitReviewRequest(Guid BookingId, int Rating, string Comment);

    [HttpPost("reviews")]
    public async Task<ActionResult> SubmitReview([FromBody] SubmitReviewRequest req)
    {
        var userIdStr = User.FindFirstValue(ClaimTypes.NameIdentifier) ?? User.FindFirstValue("sub");
        if (!Guid.TryParse(userIdStr, out var customerId)) return Unauthorized();

        if (req.Rating < 1 || req.Rating > 5)
        {
            return BadRequest(new { message = "Rating must be between 1 and 5." });
        }

        // Verify eligibility: booking must belong to user, be Completed, and not yet reviewed
        var booking = await _db.Bookings
            .Include(b => b.Review)
            .FirstOrDefaultAsync(b => b.Id == req.BookingId && b.CustomerId == customerId);

        if (booking == null)
        {
            return NotFound(new { message = "Booking not found." });
        }

        if (booking.Status != "Completed" && booking.Status != "Confirmed" && booking.Status != "CheckedIn")
        {
            return BadRequest(new { message = "Reviews can only be submitted for confirmed or completed bookings." });
        }

        if (booking.Review != null)
        {
            booking.Review.Rating = req.Rating;
            booking.Review.Comment = req.Comment.Trim();
            booking.Review.Status = "Approved";
            booking.Review.CreatedAtUtc = DateTime.UtcNow;
            await _db.SaveChangesAsync();
            return Ok(new { message = "Your review has been updated successfully!" });
        }

        var review = new Review
        {
            Id = Guid.NewGuid(),
            BookingId = booking.Id,
            CustomerId = customerId,
            PropertyId = booking.PropertyId,
            Rating = req.Rating,
            Comment = req.Comment.Trim(),
            Status = "Approved",
            CreatedAtUtc = DateTime.UtcNow
        };

        await _db.Reviews.AddAsync(review);
        await _db.SaveChangesAsync();
        _cache.InvalidateCatalog();

        return Ok(new { message = "Review submitted successfully. Thank you for sharing your experience!" });
    }

    [HttpGet("notifications")]
    public async Task<ActionResult<List<Notification>>> GetNotifications([FromQuery] int limit = 20)
    {
        var userIdStr = User.FindFirstValue(ClaimTypes.NameIdentifier) ?? User.FindFirstValue("sub");
        if (!Guid.TryParse(userIdStr, out var userId)) return Unauthorized();

        var notifs = await _notifications.GetUserNotificationsAsync(userId, limit);
        return Ok(notifs);
    }

    [HttpPut("notifications/{id}/read")]
    public async Task<ActionResult> MarkNotificationRead(Guid id)
    {
        var userIdStr = User.FindFirstValue(ClaimTypes.NameIdentifier) ?? User.FindFirstValue("sub");
        if (!Guid.TryParse(userIdStr, out var userId)) return Unauthorized();

        bool success = await _notifications.MarkAsReadAsync(id, userId);
        if (!success) return NotFound();

        return Ok(new { message = "Notification marked as read." });
    }
}
