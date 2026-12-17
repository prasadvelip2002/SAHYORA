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

[Authorize(Roles = "PlatformAdmin")]
[ApiController]
[Route("api/v1/[controller]")]
public class AdminController : ControllerBase
{
    private readonly AavoraDbContext _db;
    private readonly IAppCacheService _cache;

    public AdminController(AavoraDbContext db, IAppCacheService cache)
    {
        _db = db;
        _cache = cache;
    }

    [HttpGet("dashboard")]
    public async Task<ActionResult<AdminDashboardStatsDto>> GetPlatformStats()
    {
        int totalUsers = await _db.Users.CountAsync();
        int totalOrgs = await _db.Organizations.CountAsync();
        int totalProperties = await _db.Properties.CountAsync();
        int pendingModeration = await _db.Properties.CountAsync(p => p.Status == "UnderReview");
        int totalBookings = await _db.Bookings.CountAsync();
        var paidBookingsQuery = _db.Bookings
            .Where(b => b.Status == "Confirmed" || b.Status == "Completed" || b.Status == "CheckedIn");
        decimal totalGmv = await paidBookingsQuery.SumAsync(b => (decimal?)b.TotalAmount) ?? 0m;
        decimal platformFeeRevenue = await paidBookingsQuery.SumAsync(b => (decimal?)b.FeesAmount) ?? 0m;
        decimal resortOwnerPayouts = await paidBookingsQuery.SumAsync(b => (decimal?)(b.BaseAmount + b.TaxesAmount)) ?? 0m;
        int totalReviews = await _db.Reviews.CountAsync();

        return Ok(new AdminDashboardStatsDto(
            totalUsers,
            totalOrgs,
            totalProperties,
            pendingModeration,
            totalBookings,
            totalGmv,
            totalReviews,
            platformFeeRevenue,
            resortOwnerPayouts
        ));
    }

    [HttpGet("properties")]
    public async Task<ActionResult<object>> GetAllPropertiesForModeration()
    {
        var properties = await _db.Properties
            .Include(p => p.Organization)
            .Include(p => p.Destination)
            .Include(p => p.Category)
            .OrderByDescending(p => p.CreatedAtUtc)
            .Select(p => new
            {
                p.Id,
                p.Name,
                p.Slug,
                p.Status,
                p.IsPublished,
                p.IsFeatured,
                OrganizationName = p.Organization.Name,
                DestinationName = p.Destination.Name,
                CategoryName = p.Category.Name,
                CreatedAtUtc = p.CreatedAtUtc
            })
            .ToListAsync();

        return Ok(properties);
    }

    [HttpGet("properties/{id:guid}")]
    public async Task<ActionResult> GetAdminPropertyDetail(Guid id)
    {
        var p = await _db.Properties
            .Include(x => x.Images)
            .Include(x => x.Units)
            .Include(x => x.Activities)
            .FirstOrDefaultAsync(x => x.Id == id);

        if (p == null) return NotFound(new { message = "Property not found." });

        var amenities = JsonSerializer.Deserialize<List<string>>(p.AmenitiesJson) ?? new List<string>();
        var imageUrls = p.Images
            .OrderByDescending(i => i.IsPrimary)
            .ThenBy(i => i.DisplayOrder)
            .Select(i => i.ImageUrl)
            .ToList();

        var firstUnit = p.Units.FirstOrDefault(u => u.IsActive) ?? p.Units.FirstOrDefault();
        var activities = p.Activities
            .OrderBy(a => a.DisplayOrder)
            .Select(a => new PropertyActivityDto(a.Id, a.Title, a.Description, a.Duration, a.PricePerPerson, a.IsActive))
            .ToList();

        return Ok(new
        {
            id = p.Id,
            organizationId = p.OrganizationId,
            destinationId = p.DestinationId,
            categoryId = p.CategoryId,
            name = p.Name,
            slug = p.Slug,
            tagline = p.Tagline ?? string.Empty,
            description = p.Description,
            addressLine = p.AddressLine,
            latitude = p.Latitude,
            longitude = p.Longitude,
            isInstantBookable = p.IsInstantBookable,
            amenities,
            imageUrls,
            officialWebsiteUrl = p.OfficialWebsiteUrl ?? string.Empty,
            contactPhone = p.ContactPhone ?? string.Empty,
            unitName = firstUnit?.Name ?? "Deluxe Room",
            nightlyRate = firstUnit?.BaseNightlyRate ?? 3500m,
            status = p.Status,
            isPublished = p.IsPublished,
            isFeatured = p.IsFeatured,
            activities
        });
    }

    [HttpPost("properties")]
    public async Task<ActionResult> CreateAdminProperty([FromBody] AdminCreatePropertyRequest req)
    {
        if (string.IsNullOrWhiteSpace(req.Name) || string.IsNullOrWhiteSpace(req.AddressLine))
            return BadRequest(new { message = "Property name and address are required." });

        Organization? org = null;
        if (req.OrganizationId.HasValue && req.OrganizationId.Value != Guid.Empty)
        {
            org = await _db.Organizations.FindAsync(req.OrganizationId.Value);
        }
        org ??= await _db.Organizations.FirstOrDefaultAsync();
        if (org == null)
        {
            org = new Organization
            {
                Id = Guid.NewGuid(),
                Name = "KaravaliGo Partner Resorts",
                Slug = "karavaligo-partner-resorts",
                ContactEmail = "superadmin@aavora.in",
                IsVerified = true,
                CreatedAtUtc = DateTime.UtcNow
            };
            await _db.Organizations.AddAsync(org);
        }

        var destination = req.DestinationId.HasValue
            ? await _db.Destinations.FindAsync(req.DestinationId.Value)
            : await _db.Destinations.FirstOrDefaultAsync();
        var category = req.CategoryId.HasValue
            ? await _db.Categories.FindAsync(req.CategoryId.Value)
            : await _db.Categories.FirstOrDefaultAsync();

        if (destination == null || category == null)
            return BadRequest(new { message = "Valid destination and category are required." });

        string cleanSlug = System.Text.RegularExpressions.Regex
            .Replace(req.Name.ToLowerInvariant(), @"[^a-z0-9]+", "-")
            .Trim('-');
        string slug = $"{cleanSlug}-{Random.Shared.Next(100, 999)}";

        var property = new Property
        {
            Id = Guid.NewGuid(),
            OrganizationId = org.Id,
            DestinationId = destination.Id,
            CategoryId = category.Id,
            Name = req.Name.Trim(),
            Slug = slug,
            Tagline = req.Tagline?.Trim(),
            Description = string.IsNullOrWhiteSpace(req.Description) ? req.Name.Trim() : req.Description.Trim(),
            AddressLine = req.AddressLine.Trim(),
            Latitude = req.Latitude != 0 ? req.Latitude : destination.Latitude,
            Longitude = req.Longitude != 0 ? req.Longitude : destination.Longitude,
            CheckInTime = "13:00",
            CheckOutTime = "11:00",
            HouseRules = "Respect nature, quiet hours after 10 PM.",
            CancellationPolicy = "Free cancellation up to 48 hours before check-in.",
            IsInstantBookable = req.IsInstantBookable,
            IsFeatured = req.IsFeatured,
            Status = req.PublishImmediately ? "Approved" : "Draft",
            IsPublished = req.PublishImmediately,
            AmenitiesJson = JsonSerializer.Serialize(req.Amenities ?? new List<string>()),
            OfficialWebsiteUrl = string.IsNullOrWhiteSpace(req.OfficialWebsiteUrl) ? null : req.OfficialWebsiteUrl.Trim(),
            ContactPhone = string.IsNullOrWhiteSpace(req.ContactPhone) ? null : req.ContactPhone.Trim(),
            CreatedAtUtc = DateTime.UtcNow
        };

        if (req.ImageUrls != null)
        {
            for (int i = 0; i < req.ImageUrls.Count; i++)
            {
                if (string.IsNullOrWhiteSpace(req.ImageUrls[i])) continue;
                property.Images.Add(new PropertyImage
                {
                    Id = Guid.NewGuid(),
                    PropertyId = property.Id,
                    ImageUrl = req.ImageUrls[i].Trim(),
                    IsPrimary = i == 0,
                    DisplayOrder = i + 1
                });
            }
        }

        property.Units.Add(new AccommodationUnit
        {
            Id = Guid.NewGuid(),
            PropertyId = property.Id,
            Name = string.IsNullOrWhiteSpace(req.UnitName) ? "Deluxe Sanctuary Suite" : req.UnitName.Trim(),
            UnitType = "ExclusiveUnit",
            MaxGuests = Math.Max(1, req.MaxGuests ?? 2),
            BedConfiguration = string.IsNullOrWhiteSpace(req.BedConfiguration) ? "1 King Bed" : req.BedConfiguration.Trim(),
            BaseNightlyRate = req.NightlyRate > 0 ? req.NightlyRate : 3500m,
            TotalUnits = 1,
            AmenitiesJson = JsonSerializer.Serialize(new[] { "Private Bathroom", "Linen Included" }),
            IsActive = true
        });

        if (req.Activities != null)
        {
            int order = 1;
            foreach (var act in req.Activities.Where(a => !string.IsNullOrWhiteSpace(a.Title)))
            {
                property.Activities.Add(new PropertyActivity
                {
                    Id = Guid.NewGuid(),
                    PropertyId = property.Id,
                    Title = act.Title.Trim(),
                    Description = string.IsNullOrWhiteSpace(act.Description) ? null : act.Description.Trim(),
                    Duration = string.IsNullOrWhiteSpace(act.Duration) ? "2 Hours" : act.Duration.Trim(),
                    PricePerPerson = act.PricePerPerson >= 0 ? act.PricePerPerson : 0m,
                    IsActive = act.IsActive,
                    DisplayOrder = order++,
                    CreatedAtUtc = DateTime.UtcNow
                });
            }
        }

        await _db.Properties.AddAsync(property);
        await _db.SaveChangesAsync();
        _cache.InvalidateCatalog();

        return Ok(new { id = property.Id, slug = property.Slug, status = property.Status, isPublished = property.IsPublished });
    }

    [HttpPut("properties/{id:guid}")]
    public async Task<ActionResult> UpdateAdminProperty(Guid id, [FromBody] AdminCreatePropertyRequest req)
    {
        var property = await _db.Properties
            .Include(p => p.Images)
            .Include(p => p.Units)
            .Include(p => p.Activities)
            .FirstOrDefaultAsync(p => p.Id == id);

        if (property == null) return NotFound(new { message = "Property not found." });

        if (req.OrganizationId.HasValue && await _db.Organizations.AnyAsync(o => o.Id == req.OrganizationId.Value))
            property.OrganizationId = req.OrganizationId.Value;
        if (req.DestinationId.HasValue && await _db.Destinations.AnyAsync(d => d.Id == req.DestinationId.Value))
            property.DestinationId = req.DestinationId.Value;
        if (req.CategoryId.HasValue && await _db.Categories.AnyAsync(c => c.Id == req.CategoryId.Value))
            property.CategoryId = req.CategoryId.Value;

        property.Name = req.Name.Trim();
        property.Tagline = req.Tagline?.Trim();
        property.Description = string.IsNullOrWhiteSpace(req.Description) ? property.Description : req.Description.Trim();
        property.AddressLine = req.AddressLine.Trim();
        if (req.Latitude != 0) property.Latitude = req.Latitude;
        if (req.Longitude != 0) property.Longitude = req.Longitude;
        property.IsInstantBookable = req.IsInstantBookable;
        property.IsFeatured = req.IsFeatured;
        property.AmenitiesJson = JsonSerializer.Serialize(req.Amenities ?? new List<string>());
        property.OfficialWebsiteUrl = string.IsNullOrWhiteSpace(req.OfficialWebsiteUrl) ? null : req.OfficialWebsiteUrl.Trim();
        property.ContactPhone = string.IsNullOrWhiteSpace(req.ContactPhone) ? null : req.ContactPhone.Trim();
        property.Status = req.PublishImmediately ? "Approved" : "Draft";
        property.IsPublished = req.PublishImmediately;
        property.UpdatedAtUtc = DateTime.UtcNow;

        if (req.ImageUrls != null)
        {
            _db.PropertyImages.RemoveRange(property.Images);
            for (int i = 0; i < req.ImageUrls.Count; i++)
            {
                if (string.IsNullOrWhiteSpace(req.ImageUrls[i])) continue;
                await _db.PropertyImages.AddAsync(new PropertyImage
                {
                    Id = Guid.NewGuid(),
                    PropertyId = property.Id,
                    ImageUrl = req.ImageUrls[i].Trim(),
                    IsPrimary = i == 0,
                    DisplayOrder = i + 1
                });
            }
        }

        var firstUnit = property.Units.FirstOrDefault(u => u.IsActive) ?? property.Units.FirstOrDefault();
        if (firstUnit != null)
        {
            if (!string.IsNullOrWhiteSpace(req.UnitName)) firstUnit.Name = req.UnitName.Trim();
            if (req.NightlyRate > 0) firstUnit.BaseNightlyRate = req.NightlyRate;
        }

        if (req.Activities != null)
        {
            _db.PropertyActivities.RemoveRange(property.Activities);
            int order = 1;
            foreach (var act in req.Activities.Where(a => !string.IsNullOrWhiteSpace(a.Title)))
            {
                await _db.PropertyActivities.AddAsync(new PropertyActivity
                {
                    Id = Guid.NewGuid(),
                    PropertyId = property.Id,
                    Title = act.Title.Trim(),
                    Description = string.IsNullOrWhiteSpace(act.Description) ? null : act.Description.Trim(),
                    Duration = string.IsNullOrWhiteSpace(act.Duration) ? "2 Hours" : act.Duration.Trim(),
                    PricePerPerson = act.PricePerPerson >= 0 ? act.PricePerPerson : 0m,
                    IsActive = act.IsActive,
                    DisplayOrder = order++,
                    CreatedAtUtc = DateTime.UtcNow
                });
            }
        }

        await _db.SaveChangesAsync();
        _cache.InvalidateCatalog();
        return Ok(new { id = property.Id, slug = property.Slug, status = property.Status, isPublished = property.IsPublished });
    }

    private async Task<(bool Ok, string? Error)> RemovePropertiesAsync(List<Property> props, bool force)
    {
        if (props.Count == 0) return (true, null);
        var propIds = props.Select(p => p.Id).ToList();

        var bookings = await _db.Bookings.Where(b => propIds.Contains(b.PropertyId)).ToListAsync();
        if (bookings.Count > 0 && !force)
        {
            return (false, "Cannot delete resort(s) with existing bookings. Confirm force delete to remove them together.");
        }

        var bookingIds = bookings.Select(b => b.Id).ToList();
        var reviews = await _db.Reviews
            .Where(r => propIds.Contains(r.PropertyId) || bookingIds.Contains(r.BookingId))
            .ToListAsync();
        if (reviews.Count > 0) _db.Reviews.RemoveRange(reviews);

        if (bookings.Count > 0)
        {
            var payments = await _db.Payments.Where(p => bookingIds.Contains(p.BookingId)).ToListAsync();
            var items = await _db.BookingItems.Where(i => bookingIds.Contains(i.BookingId)).ToListAsync();
            var bookedActs = await _db.BookingActivities.Where(a => bookingIds.Contains(a.BookingId)).ToListAsync();
            if (payments.Count > 0) _db.Payments.RemoveRange(payments);
            if (items.Count > 0) _db.BookingItems.RemoveRange(items);
            if (bookedActs.Count > 0) _db.BookingActivities.RemoveRange(bookedActs);
            _db.Bookings.RemoveRange(bookings);
        }

        var unitIds = await _db.AccommodationUnits
            .Where(u => propIds.Contains(u.PropertyId))
            .Select(u => u.Id)
            .ToListAsync();

        var enquiries = await _db.Enquiries.Where(e => propIds.Contains(e.PropertyId)).ToListAsync();
        var enquiryIds = enquiries.Select(e => e.Id).ToList();
        var enquiryMsgs = enquiryIds.Count > 0
            ? await _db.EnquiryMessages.Where(m => enquiryIds.Contains(m.EnquiryId)).ToListAsync()
            : new List<EnquiryMessage>();
        var saved = await _db.SavedProperties.Where(s => propIds.Contains(s.PropertyId)).ToListAsync();
        var images = await _db.PropertyImages.Where(i => propIds.Contains(i.PropertyId)).ToListAsync();
        var propActivities = await _db.PropertyActivities.Where(a => propIds.Contains(a.PropertyId)).ToListAsync();
        var rates = unitIds.Count > 0
            ? await _db.DailyRates.Where(r => unitIds.Contains(r.AccommodationUnitId)).ToListAsync()
            : new List<DailyRate>();
        var blocks = unitIds.Count > 0
            ? await _db.AvailabilityBlocks.Where(b => unitIds.Contains(b.AccommodationUnitId)).ToListAsync()
            : new List<AvailabilityBlock>();
        var feeds = unitIds.Count > 0
            ? await _db.ExternalCalendarFeeds.Where(f => unitIds.Contains(f.AccommodationUnitId)).ToListAsync()
            : new List<ExternalCalendarFeed>();
        var units = await _db.AccommodationUnits.Where(u => propIds.Contains(u.PropertyId)).ToListAsync();

        if (enquiryMsgs.Count > 0) _db.EnquiryMessages.RemoveRange(enquiryMsgs);
        if (enquiries.Count > 0) _db.Enquiries.RemoveRange(enquiries);
        if (saved.Count > 0) _db.SavedProperties.RemoveRange(saved);
        if (images.Count > 0) _db.PropertyImages.RemoveRange(images);
        if (propActivities.Count > 0) _db.PropertyActivities.RemoveRange(propActivities);
        if (rates.Count > 0) _db.DailyRates.RemoveRange(rates);
        if (blocks.Count > 0) _db.AvailabilityBlocks.RemoveRange(blocks);
        if (feeds.Count > 0) _db.ExternalCalendarFeeds.RemoveRange(feeds);
        if (units.Count > 0) _db.AccommodationUnits.RemoveRange(units);
        _db.Properties.RemoveRange(props);

        return (true, null);
    }

    [HttpDelete("properties/{id:guid}")]
    public async Task<ActionResult> DeleteAdminProperty(Guid id, [FromQuery] bool force = false)
    {
        var property = await _db.Properties.FirstOrDefaultAsync(p => p.Id == id);
        if (property == null) return NotFound(new { message = "Property not found." });

        var (ok, err) = await RemovePropertiesAsync(new List<Property> { property }, force);
        if (!ok) return BadRequest(new { message = err });

        await _db.SaveChangesAsync();
        _cache.InvalidateCatalog();
        return Ok(new { message = $"Resort '{property.Name}' deleted." });
    }

    [HttpPut("properties/{id}/moderation")]
    public async Task<ActionResult> ModerateProperty(Guid id, [FromBody] ModerationRequest req)
    {
        var property = await _db.Properties.FindAsync(id);
        if (property == null) return NotFound();

        property.Status = req.Status;
        if (req.Status == "Suspended")
        {
            property.IsPublished = false;
        }
        else if (req.Status == "Approved")
        {
            property.IsPublished = true;
        }

        var adminIdStr = User.FindFirstValue(ClaimTypes.NameIdentifier) ?? User.FindFirstValue("sub");
        Guid.TryParse(adminIdStr, out var adminId);

        await _db.AuditLogs.AddAsync(new AuditLog
        {
            Id = Guid.NewGuid(),
            UserId = adminId,
            Action = "PropertyModeration",
            EntityName = "Property",
            EntityId = id.ToString(),
            Details = $"Changed status to {req.Status}. Reason: {req.Reason}",
            TimestampUtc = DateTime.UtcNow
        });

        await _db.SaveChangesAsync();
        _cache.InvalidateCatalog();

        return Ok(new { message = $"Property status updated to {req.Status}." });
    }

    [HttpPost("destinations")]
    public async Task<ActionResult<DestinationDto>> AddDestination([FromBody] CreateDestinationRequest req)
    {
        string rawSlug = string.IsNullOrWhiteSpace(req.Slug) ? req.Name : req.Slug;
        string slug = rawSlug.ToLowerInvariant().Trim().Replace(" ", "-");
        if (await _db.Destinations.AnyAsync(d => d.Slug == slug))
        {
            return Conflict(new { message = "Destination with this slug already exists." });
        }

        var destination = new Destination
        {
            Id = Guid.NewGuid(),
            Name = req.Name.Trim(),
            Slug = slug,
            District = req.District?.Trim() ?? "Uttara Kannada",
            State = req.State?.Trim() ?? "Karnataka",
            Country = "India",
            Description = req.Description?.Trim() ?? "",
            ImageUrl = req.ImageUrl?.Trim() ?? "https://images.unsplash.com/photo-1473448912268-2022ce9509d8?auto=format&fit=crop&w=1200&q=80",
            IsFeatured = true,
            CreatedAtUtc = DateTime.UtcNow
        };

        await _db.Destinations.AddAsync(destination);
        await _db.SaveChangesAsync();
        _cache.InvalidateCatalog();

        return Ok(new DestinationDto(
            destination.Id,
            destination.Name,
            destination.Slug,
            destination.District,
            destination.State,
            destination.Description,
            destination.ImageUrl,
            0
        ));
    }

    [HttpDelete("destinations/{idOrSlug}")]
    public async Task<ActionResult> DeleteDestination(string idOrSlug, [FromQuery] bool force = false)
    {
        Destination? dest = null;
        if (Guid.TryParse(idOrSlug, out Guid guid))
        {
            dest = await _db.Destinations.FindAsync(guid);
        }
        if (dest == null)
        {
            dest = await _db.Destinations.FirstOrDefaultAsync(d => d.Slug == idOrSlug.ToLower());
        }

        if (dest == null)
        {
            return NotFound(new { message = "Destination not found." });
        }

        var linkedProps = await _db.Properties
            .Where(p => p.DestinationId == dest.Id)
            .ToListAsync();

        if (linkedProps.Count > 0)
        {
            if (!force)
            {
                return BadRequest(new
                {
                    message = $"'{dest.Name}' still has {linkedProps.Count} resort(s). Delete those resorts first or use force delete to remove unbooked resorts along with the hub."
                });
            }

            var (ok, err) = await RemovePropertiesAsync(linkedProps, force);
            if (!ok) return BadRequest(new { message = err });
        }

        _db.Destinations.Remove(dest);
        await _db.SaveChangesAsync();
        _cache.InvalidateCatalog();
        return Ok(new { message = $"Destination '{dest.Name}' deleted successfully." });
    }

    [HttpGet("audit-logs")]
    public async Task<ActionResult<List<AuditLog>>> GetAuditLogs([FromQuery] int limit = 50)
    {
        var logs = await _db.AuditLogs
            .OrderByDescending(a => a.TimestampUtc)
            .Take(limit)
            .ToListAsync();

        return Ok(logs);
    }

    [HttpGet("users")]
    public async Task<ActionResult<List<AdminUserDto>>> GetUsers()
    {
        var users = await _db.Users
            .Include(u => u.Bookings)
            .OrderByDescending(u => u.CreatedAtUtc)
            .Select(u => new AdminUserDto(
                u.Id,
                u.Email,
                u.FullName,
                u.PhoneNumber,
                u.Role,
                u.PreferredLanguage,
                u.CreatedAtUtc,
                u.Bookings.Count
            ))
            .ToListAsync();

        return Ok(users);
    }

    private async Task<Organization> CreateIsolatedOrgForUserAsync(User user, string? orgNameOverride = null)
    {
        var orgName = !string.IsNullOrWhiteSpace(orgNameOverride)
            ? orgNameOverride.Trim()
            : $"{user.FullName}'s Resort Org";
        var cleanSlug = System.Text.RegularExpressions.Regex
            .Replace(orgName.ToLowerInvariant(), @"[^a-z0-9]+", "-")
            .Trim('-');
        if (string.IsNullOrWhiteSpace(cleanSlug)) cleanSlug = "resort-org";

        var org = new Organization
        {
            Id = Guid.NewGuid(),
            Name = orgName,
            Slug = $"{cleanSlug}-{Random.Shared.Next(100, 999)}",
            ContactEmail = user.Email,
            ContactPhone = user.PhoneNumber ?? string.Empty,
            IsVerified = true,
            CreatedAtUtc = DateTime.UtcNow
        };
        await _db.Organizations.AddAsync(org);
        await _db.OrganizationMemberships.AddAsync(new OrganizationMembership
        {
            Id = Guid.NewGuid(),
            OrganizationId = org.Id,
            UserId = user.Id,
            Role = "Owner",
            CreatedAtUtc = DateTime.UtcNow
        });
        return org;
    }

    [HttpPut("users/{id}/role")]
    public async Task<ActionResult> UpdateUserRole(Guid id, [FromBody] UpdateUserRoleRequest req)
    {
        var user = await _db.Users.FindAsync(id);
        if (user == null) return NotFound();

        user.Role = req.Role;

        if (req.Role == "OrgMember")
        {
            bool hasOrg = await _db.OrganizationMemberships.AnyAsync(m => m.UserId == user.Id);
            if (!hasOrg)
            {
                await CreateIsolatedOrgForUserAsync(user);
            }
        }

        await _db.SaveChangesAsync();

        return Ok(new { message = $"User role updated to {req.Role}." });
    }

    [HttpPut("users/{id:guid}/reset-password")]
    public async Task<ActionResult> ResetUserPassword(Guid id, [FromBody] AdminResetUserPasswordRequest req)
    {
        if (string.IsNullOrWhiteSpace(req.NewPassword) || req.NewPassword.Trim().Length < 8)
            return BadRequest(new { message = "New password must be at least 8 characters long." });

        var user = await _db.Users.FindAsync(id);
        if (user == null) return NotFound(new { message = "User not found." });

        user.PasswordHash = BCrypt.Net.BCrypt.HashPassword(req.NewPassword.Trim());
        user.MustChangePassword = req.RequirePasswordChange;
        user.UpdatedAtUtc = DateTime.UtcNow;

        var adminIdStr = User.FindFirstValue(ClaimTypes.NameIdentifier) ?? User.FindFirstValue("sub");
        Guid.TryParse(adminIdStr, out var adminId);
        await _db.AuditLogs.AddAsync(new AuditLog
        {
            Id = Guid.NewGuid(),
            UserId = adminId,
            Action = "AdminResetPassword",
            EntityName = "User",
            EntityId = id.ToString(),
            Details = $"Issued temporary password for '{user.Email}' (mustChangeOnNextLogin={user.MustChangePassword}).",
            TimestampUtc = DateTime.UtcNow
        });

        await _db.SaveChangesAsync();

        return Ok(new
        {
            message = user.MustChangePassword
                ? $"Temporary password updated for {user.Email}. User will be required to change it on next login."
                : $"Password updated for {user.Email}.",
            mustChangePassword = user.MustChangePassword
        });
    }

    [HttpDelete("users/{id:guid}")]
    public async Task<ActionResult> DeleteAdminUser(Guid id, [FromQuery] bool force = false)
    {
        var adminIdStr = User.FindFirstValue(ClaimTypes.NameIdentifier) ?? User.FindFirstValue("sub");
        Guid.TryParse(adminIdStr, out var adminId);
        if (id == adminId)
            return BadRequest(new { message = "You cannot delete the currently signed-in Super Admin account." });

        var user = await _db.Users.FirstOrDefaultAsync(u => u.Id == id);
        if (user == null)
            return NotFound(new { message = "User not found." });

        if (user.Role == "PlatformAdmin")
            return BadRequest(new { message = "Platform Administrator accounts cannot be deleted here." });

        var bookings = await _db.Bookings.Where(b => b.CustomerId == id).ToListAsync();
        if (bookings.Count > 0 && !force)
        {
            return BadRequest(new
            {
                message = $"This user has {bookings.Count} booking(s). Confirm force delete to remove the account and its bookings."
            });
        }

        var bookingIds = bookings.Select(b => b.Id).ToList();
        var reviews = await _db.Reviews
            .Where(r => r.CustomerId == id || bookingIds.Contains(r.BookingId))
            .ToListAsync();
        if (reviews.Count > 0) _db.Reviews.RemoveRange(reviews);

        if (bookings.Count > 0)
        {
            var payments = await _db.Payments.Where(p => bookingIds.Contains(p.BookingId)).ToListAsync();
            var items = await _db.BookingItems.Where(i => bookingIds.Contains(i.BookingId)).ToListAsync();
            var bookedActs = await _db.BookingActivities.Where(a => bookingIds.Contains(a.BookingId)).ToListAsync();
            if (payments.Count > 0) _db.Payments.RemoveRange(payments);
            if (items.Count > 0) _db.BookingItems.RemoveRange(items);
            if (bookedActs.Count > 0) _db.BookingActivities.RemoveRange(bookedActs);
            _db.Bookings.RemoveRange(bookings);
        }

        var enquiries = await _db.Enquiries.Where(e => e.CustomerId == id).ToListAsync();
        var enquiryIds = enquiries.Select(e => e.Id).ToList();
        var enquiryMessages = await _db.EnquiryMessages
            .Where(m => m.SenderUserId == id || enquiryIds.Contains(m.EnquiryId))
            .ToListAsync();
        if (enquiryMessages.Count > 0) _db.EnquiryMessages.RemoveRange(enquiryMessages);
        if (enquiries.Count > 0) _db.Enquiries.RemoveRange(enquiries);

        var saved = await _db.SavedProperties.Where(s => s.CustomerId == id).ToListAsync();
        var notifications = await _db.Notifications.Where(n => n.UserId == id).ToListAsync();
        var memberships = await _db.OrganizationMemberships.Where(m => m.UserId == id).ToListAsync();

        if (saved.Count > 0) _db.SavedProperties.RemoveRange(saved);
        if (notifications.Count > 0) _db.Notifications.RemoveRange(notifications);
        if (memberships.Count > 0) _db.OrganizationMemberships.RemoveRange(memberships);

        string deletedEmail = user.Email;
        string deletedName = user.FullName;
        _db.Users.Remove(user);

        await _db.AuditLogs.AddAsync(new AuditLog
        {
            Id = Guid.NewGuid(),
            UserId = adminId,
            Action = "DeleteUser",
            EntityName = "User",
            EntityId = id.ToString(),
            Details = $"Deleted account '{deletedName}' ({deletedEmail}) and {bookings.Count} booking(s)",
            TimestampUtc = DateTime.UtcNow
        });

        await _db.SaveChangesAsync();
        return Ok(new { message = $"Account '{deletedEmail}' deleted." });
    }

    [HttpPost("owners")]
    public async Task<ActionResult> CreateResortOwnerAccount([FromBody] AdminCreateOwnerRequest req)
    {
        if (string.IsNullOrWhiteSpace(req.FullName) ||
            string.IsNullOrWhiteSpace(req.Email) ||
            string.IsNullOrWhiteSpace(req.Password))
        {
            return BadRequest(new { message = "Owner full name, email, and password are required." });
        }

        if (req.Password.Trim().Length < 8)
        {
            return BadRequest(new { message = "Password must be at least 8 characters long." });
        }

        string emailLower = req.Email.Trim().ToLowerInvariant();
        if (await _db.Users.AnyAsync(u => u.Email == emailLower))
        {
            return Conflict(new { message = $"An account with email '{emailLower}' already exists." });
        }

        var ownerUser = new User
        {
            Id = Guid.NewGuid(),
            Email = emailLower,
            PasswordHash = BCrypt.Net.BCrypt.HashPassword(req.Password),
            FullName = req.FullName.Trim(),
            PhoneNumber = req.PhoneNumber?.Trim(),
            Role = "OrgMember",
            PreferredLanguage = "en",
            MustChangePassword = true,
            IsActive = true,
            CreatedAtUtc = DateTime.UtcNow
        };
        await _db.Users.AddAsync(ownerUser);

        var org = await CreateIsolatedOrgForUserAsync(
            ownerUser,
            !string.IsNullOrWhiteSpace(req.OrganizationName)
                ? req.OrganizationName
                : $"{ownerUser.FullName} Resorts"
        );

        string? assignedPropertyName = null;
        if (req.AssignPropertyId.HasValue && req.AssignPropertyId.Value != Guid.Empty)
        {
            var prop = await _db.Properties.FindAsync(req.AssignPropertyId.Value);
            if (prop != null)
            {
                prop.OrganizationId = org.Id;
                assignedPropertyName = prop.Name;
            }
        }

        var adminIdStr = User.FindFirstValue(ClaimTypes.NameIdentifier) ?? User.FindFirstValue("sub");
        Guid.TryParse(adminIdStr, out var adminId);
        await _db.AuditLogs.AddAsync(new AuditLog
        {
            Id = Guid.NewGuid(),
            UserId = adminId,
            Action = "CreateResortOwner",
            EntityName = "Organization",
            EntityId = org.Id.ToString(),
            Details = $"Created isolated owner '{ownerUser.Email}' for '{org.Name}'" +
                      (assignedPropertyName != null ? $" (assigned resort: {assignedPropertyName})" : ""),
            TimestampUtc = DateTime.UtcNow
        });

        await _db.SaveChangesAsync();

        return Ok(new
        {
            userId = ownerUser.Id,
            fullName = ownerUser.FullName,
            email = ownerUser.Email,
            organizationId = org.Id,
            organizationName = org.Name,
            assignedPropertyName,
            mustChangePassword = ownerUser.MustChangePassword
        });
    }

    [HttpGet("organizations")]
    public async Task<ActionResult<List<AdminOrganizationDto>>> GetOrganizations()
    {
        var orgs = await _db.Organizations
            .Include(o => o.Properties)
            .Include(o => o.Memberships)
                .ThenInclude(m => m.User)
            .OrderByDescending(o => o.CreatedAtUtc)
            .Select(o => new AdminOrganizationDto(
                o.Id,
                o.Name,
                o.Slug,
                o.ContactEmail,
                o.ContactPhone,
                o.TaxId,
                o.IsVerified,
                o.Properties.Count,
                o.Memberships.Count,
                o.CreatedAtUtc,
                o.Memberships.Select(m => (Guid?)m.UserId).FirstOrDefault(),
                o.Memberships.Select(m => m.User != null ? m.User.Email : null).FirstOrDefault()
            ))
            .ToListAsync();

        return Ok(orgs);
    }

    [HttpPut("organizations/{id}/verification")]
    public async Task<ActionResult> ToggleOrgVerification(Guid id)
    {
        var org = await _db.Organizations.FindAsync(id);
        if (org == null) return NotFound();

        org.IsVerified = !org.IsVerified;
        await _db.SaveChangesAsync();

        return Ok(new { isVerified = org.IsVerified, message = $"Organization verification set to {org.IsVerified}." });
    }

    [HttpGet("bookings")]
    public async Task<ActionResult<List<AdminBookingDto>>> GetBookings()
    {
        var bookings = await _db.Bookings
            .Include(b => b.Property)
                .ThenInclude(p => p.Organization)
            .Include(b => b.Payment)
            .OrderByDescending(b => b.CreatedAtUtc)
            .Take(100)
            .Select(b => new AdminBookingDto(
                b.Id,
                b.BookingReference,
                b.Property.Name,
                b.Property.Organization.Name,
                b.PrimaryGuestName,
                b.PrimaryGuestEmail,
                b.CheckInDate,
                b.CheckOutDate,
                b.TotalAmount,
                b.Status,
                b.Payment != null ? b.Payment.Status : null,
                b.CreatedAtUtc,
                b.BaseAmount,
                b.TaxesAmount,
                b.FeesAmount,
                b.BaseAmount + b.TaxesAmount
            ))
            .ToListAsync();

        return Ok(bookings);
    }

    [HttpGet("reviews")]
    public async Task<ActionResult<List<AdminReviewDto>>> GetReviews()
    {
        var reviews = await _db.Reviews
            .Include(r => r.Property)
            .Include(r => r.Customer)
            .OrderByDescending(r => r.CreatedAtUtc)
            .Select(r => new AdminReviewDto(
                r.Id,
                r.Property.Name,
                r.Customer.FullName,
                r.Rating,
                r.Comment,
                r.Status,
                r.CreatedAtUtc
            ))
            .ToListAsync();

        return Ok(reviews);
    }

    [HttpPut("properties/{id}/featured")]
    public async Task<ActionResult> TogglePropertyFeatured(Guid id)
    {
        var property = await _db.Properties.FindAsync(id);
        if (property == null) return NotFound();

        property.IsFeatured = !property.IsFeatured;
        await _db.SaveChangesAsync();
        _cache.InvalidateCatalog();

        return Ok(new { isFeatured = property.IsFeatured, message = $"Property featured status updated to {property.IsFeatured}." });
    }

    [HttpPut("bookings/{id}/status")]
    public async Task<ActionResult> UpdateBookingStatus(Guid id, [FromBody] UpdateBookingStatusRequest req)
    {
        var booking = await _db.Bookings.FindAsync(id);
        if (booking == null) return NotFound();

        booking.Status = req.Status;
        await _db.SaveChangesAsync();

        return Ok(new { message = $"Booking status updated to {req.Status}." });
    }

    [HttpPut("reviews/{id}/moderation")]
    public async Task<ActionResult> ModerateReview(Guid id, [FromBody] ModerationRequest req)
    {
        var review = await _db.Reviews.FindAsync(id);
        if (review == null) return NotFound();

        review.Status = req.Status;
        await _db.SaveChangesAsync();
        _cache.InvalidateCatalog();

        return Ok(new { message = $"Review status updated to {req.Status}." });
    }

    [HttpDelete("reviews/{id:guid}")]
    public async Task<ActionResult> DeleteReview(Guid id)
    {
        var review = await _db.Reviews.FindAsync(id);
        if (review == null) return NotFound(new { message = "Review not found." });

        _db.Reviews.Remove(review);
        await _db.SaveChangesAsync();
        _cache.InvalidateCatalog();

        return Ok(new { message = "Review deleted permanently." });
    }

    [HttpGet("cache/stats")]
    public ActionResult GetCacheStats()
    {
        var (hits, misses, version) = _cache.GetStats();
        long total = hits + misses;
        double hitRate = total > 0 ? Math.Round(hits * 100.0 / total, 1) : 0.0;
        return Ok(new
        {
            hits,
            misses,
            hitRatePercent = hitRate,
            catalogVersion = version
        });
    }

    [HttpGet("backup/snapshot")]
    public async Task<ActionResult> GetDatabaseBackupSnapshot()
    {
        var exportedAtUtc = DateTime.UtcNow;

        var destinations = await _db.Destinations.AsNoTracking()
            .Select(d => new
            {
                d.Id,
                d.Name,
                d.Slug,
                d.District,
                d.State,
                d.Country,
                d.Description,
                d.ImageUrl,
                d.Latitude,
                d.Longitude,
                d.IsFeatured,
                d.DisplayOrder,
                d.CreatedAtUtc
            })
            .ToListAsync();

        var categories = await _db.Categories.AsNoTracking()
            .Select(c => new { c.Id, c.Name, c.Slug, c.Description, c.IconName, c.DisplayOrder })
            .ToListAsync();

        var organizations = await _db.Organizations.AsNoTracking()
            .Select(o => new
            {
                o.Id,
                o.Name,
                o.Slug,
                o.Description,
                o.ContactEmail,
                o.ContactPhone,
                o.TaxId,
                o.IsVerified,
                o.CreatedAtUtc
            })
            .ToListAsync();

        // PasswordHash is intentionally omitted from disaster-recovery exports.
        var users = await _db.Users.AsNoTracking()
            .Select(u => new
            {
                u.Id,
                u.Email,
                u.FullName,
                u.PhoneNumber,
                u.Role,
                u.PreferredLanguage,
                u.IsActive,
                u.CreatedAtUtc,
                u.UpdatedAtUtc
            })
            .ToListAsync();

        var properties = await _db.Properties.AsNoTracking()
            .Select(p => new
            {
                p.Id,
                p.OrganizationId,
                p.DestinationId,
                p.CategoryId,
                p.Name,
                p.Slug,
                p.Tagline,
                p.Description,
                p.AddressLine,
                p.Latitude,
                p.Longitude,
                p.CheckInTime,
                p.CheckOutTime,
                p.IsInstantBookable,
                p.Status,
                p.IsPublished,
                p.IsFeatured,
                p.OfficialWebsiteUrl,
                p.ContactPhone,
                p.CreatedAtUtc,
                p.UpdatedAtUtc
            })
            .ToListAsync();

        var bookings = await _db.Bookings.AsNoTracking()
            .OrderByDescending(b => b.CreatedAtUtc)
            .Select(b => new
            {
                b.Id,
                b.BookingReference,
                b.CustomerId,
                b.PropertyId,
                b.CheckInDate,
                b.CheckOutDate,
                b.TotalNights,
                b.TotalGuests,
                b.PrimaryGuestName,
                b.PrimaryGuestEmail,
                b.PrimaryGuestPhone,
                b.SpecialRequests,
                b.BaseAmount,
                b.TaxesAmount,
                b.FeesAmount,
                b.TotalAmount,
                b.Currency,
                b.Status,
                b.BookingType,
                b.CreatedAtUtc
            })
            .ToListAsync();

        var payments = await _db.Payments.AsNoTracking()
            .OrderByDescending(p => p.CreatedAtUtc)
            .Select(p => new
            {
                p.Id,
                p.BookingId,
                p.PaymentReference,
                p.Provider,
                p.Amount,
                p.Currency,
                p.Status,
                p.GatewayOrderId,
                p.GatewayPaymentId,
                p.CreatedAtUtc,
                p.CompletedAtUtc
            })
            .ToListAsync();

        var reviews = await _db.Reviews.AsNoTracking()
            .OrderByDescending(r => r.CreatedAtUtc)
            .Select(r => new
            {
                r.Id,
                r.BookingId,
                r.CustomerId,
                r.PropertyId,
                r.Rating,
                r.Comment,
                r.OwnerResponse,
                r.Status,
                r.CreatedAtUtc
            })
            .ToListAsync();

        var enquiries = await _db.Enquiries.AsNoTracking()
            .OrderByDescending(e => e.CreatedAtUtc)
            .Select(e => new
            {
                e.Id,
                e.CustomerId,
                e.PropertyId,
                e.RequestedCheckIn,
                e.RequestedCheckOut,
                e.GuestsCount,
                e.InitialMessage,
                e.Status,
                e.CreatedAtUtc
            })
            .ToListAsync();

        var adminIdStr = User.FindFirstValue(ClaimTypes.NameIdentifier) ?? User.FindFirstValue("sub");
        Guid.TryParse(adminIdStr, out var adminId);
        await _db.AuditLogs.AddAsync(new AuditLog
        {
            Id = Guid.NewGuid(),
            UserId = adminId,
            Action = "DatabaseBackupExport",
            EntityName = "Database",
            EntityId = "snapshot",
            Details = $"Exported JSON disaster-recovery snapshot ({users.Count} users, {properties.Count} resorts, {bookings.Count} bookings).",
            TimestampUtc = exportedAtUtc
        });
        await _db.SaveChangesAsync();

        return Ok(new
        {
            schemaVersion = "karavaligo-backup-v1",
            exportedAtUtc,
            counts = new
            {
                destinations = destinations.Count,
                categories = categories.Count,
                organizations = organizations.Count,
                users = users.Count,
                properties = properties.Count,
                bookings = bookings.Count,
                payments = payments.Count,
                reviews = reviews.Count,
                enquiries = enquiries.Count
            },
            data = new
            {
                destinations,
                categories,
                organizations,
                users,
                properties,
                bookings,
                payments,
                reviews,
                enquiries
            }
        });
    }
}

public record UpdateUserRoleRequest(string Role);


public record UpdateBookingStatusRequest(string Status);

public record AdminCreatePropertyRequest(
    Guid? OrganizationId,
    Guid? DestinationId,
    Guid? CategoryId,
    string Name,
    string? Tagline,
    string Description,
    string AddressLine,
    decimal Latitude,
    decimal Longitude,
    bool IsInstantBookable = true,
    bool IsFeatured = false,
    bool PublishImmediately = true,
    List<string>? Amenities = null,
    List<string>? ImageUrls = null,
    string? OfficialWebsiteUrl = null,
    string? ContactPhone = null,
    string? UnitName = null,
    decimal NightlyRate = 3500m,
    int? MaxGuests = 2,
    string? BedConfiguration = null,
    List<UpsertPropertyActivityRequest>? Activities = null
);

public record AdminCreateOwnerRequest(
    string FullName,
    string Email,
    string Password,
    string? PhoneNumber = null,
    string? OrganizationName = null,
    Guid? AssignPropertyId = null
);

public record AdminResetUserPasswordRequest(string NewPassword, bool RequirePasswordChange = true);
