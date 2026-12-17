using System;
using System.Collections.Generic;
using System.Linq;
using System.Text.Json;
using System.Threading.Tasks;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Aavora.Api.Data;
using Aavora.Api.DTOs;
using Aavora.Api.Services;

namespace Aavora.Api.Controllers;

[ApiController]
[Route("api/v1")]
public class DiscoveryController : ControllerBase
{
    private readonly AavoraDbContext _db;
    private readonly IAppCacheService _cache;

    public DiscoveryController(AavoraDbContext db, IAppCacheService cache)
    {
        _db = db;
        _cache = cache;
    }

    [HttpGet("destinations")]
    public async Task<ActionResult<List<DestinationDto>>> GetDestinations()
    {
        var key = $"dests:v{_cache.CatalogVersion}";
        var destinations = await _cache.GetOrCreateAsync(key, TimeSpan.FromHours(24), async () =>
            await _db.Destinations
                .AsNoTracking()
                .OrderBy(d => d.DisplayOrder)
                .Select(d => new DestinationDto(
                    d.Id,
                    d.Name,
                    d.Slug,
                    d.District,
                    d.State,
                    d.Description,
                    d.ImageUrl,
                    d.Properties.Count(p => p.IsPublished && p.Status == "Approved")
                ))
                .ToListAsync());

        return Ok(destinations);
    }

    [HttpGet("categories")]
    public async Task<ActionResult<List<CategoryDto>>> GetCategories()
    {
        var key = $"cats:v{_cache.CatalogVersion}";
        var categories = await _cache.GetOrCreateAsync(key, TimeSpan.FromHours(24), async () =>
            await _db.Categories
                .AsNoTracking()
                .OrderBy(c => c.DisplayOrder)
                .Select(c => new CategoryDto(
                    c.Id,
                    c.Name,
                    c.Slug,
                    c.Description,
                    c.IconName,
                    c.Properties.Count(p => p.IsPublished && p.Status == "Approved")
                ))
                .ToListAsync());

        return Ok(categories);
    }

    [HttpGet("properties")]
    public async Task<ActionResult<object>> SearchProperties([FromQuery] SearchPropertiesQuery query)
    {
        var searchKey = string.Join("|",
            $"v{_cache.CatalogVersion}",
            (query.Destination ?? "").Trim().ToLowerInvariant(),
            (query.Category ?? "").Trim().ToLowerInvariant(),
            query.Guests?.ToString() ?? "",
            query.InstantOnly?.ToString() ?? "",
            query.MinPrice?.ToString() ?? "",
            query.MaxPrice?.ToString() ?? "",
            (query.Amenities ?? "").Trim().ToLowerInvariant(),
            (query.SortBy ?? "").Trim().ToLowerInvariant(),
            Math.Max(1, query.Page).ToString(),
            Math.Clamp(query.PageSize, 1, 100).ToString());

        var result = await _cache.GetOrCreateAsync($"props:{searchKey}", TimeSpan.FromMinutes(5), async () =>
        {
            var baseQuery = _db.Properties
                .AsNoTracking()
                .AsSplitQuery()
                .Include(p => p.Destination)
                .Include(p => p.Category)
                .Include(p => p.Images)
                .Include(p => p.Units)
                .Include(p => p.Reviews)
                .Where(p => p.IsPublished && p.Status == "Approved");

        // Destination filter
        if (!string.IsNullOrWhiteSpace(query.Destination))
        {
            string dest = query.Destination.Trim().ToLower();
            if (dest.Contains('('))
            {
                dest = dest.Split('(')[0].Trim();
            }
            if (dest.Contains(','))
            {
                dest = dest.Split(',')[0].Trim();
            }

            baseQuery = baseQuery.Where(p =>
                p.Destination.Slug.ToLower() == dest ||
                p.Destination.Name.ToLower() == dest ||
                p.Destination.Name.ToLower().Contains(dest) ||
                p.Destination.Slug.ToLower().Contains(dest) ||
                p.Destination.Name.ToLower().Contains(dest));
        }

        // Category filter
        if (!string.IsNullOrWhiteSpace(query.Category))
        {
            string cat = query.Category.Trim().ToLower();
            baseQuery = baseQuery.Where(p => p.Category.Slug.ToLower() == cat);
        }

        // Guest count filter
        if (query.Guests.HasValue && query.Guests.Value > 0)
        {
            baseQuery = baseQuery.Where(p => p.Units.Any(u => u.IsActive && u.MaxGuests >= query.Guests.Value));
        }

        // Instant only
        if (query.InstantOnly == true)
        {
            baseQuery = baseQuery.Where(p => p.IsInstantBookable);
        }

        // Price range
        if (query.MinPrice.HasValue)
        {
            baseQuery = baseQuery.Where(p => p.Units.Any(u => u.IsActive && u.BaseNightlyRate >= query.MinPrice.Value));
        }

        if (query.MaxPrice.HasValue)
        {
            baseQuery = baseQuery.Where(p => p.Units.Any(u => u.IsActive && u.BaseNightlyRate <= query.MaxPrice.Value));
        }

        // Amenities filter
        if (!string.IsNullOrWhiteSpace(query.Amenities))
        {
            var requestedAmenities = query.Amenities.Split(',', StringSplitOptions.TrimEntries | StringSplitOptions.RemoveEmptyEntries);
            foreach (var amenity in requestedAmenities)
            {
                baseQuery = baseQuery.Where(p => p.AmenitiesJson.Contains(amenity));
            }
        }

        int totalCount = await baseQuery.CountAsync();

        // Sorting
        baseQuery = query.SortBy switch
        {
            "price_asc" => baseQuery.OrderBy(p => p.Units.Where(u => u.IsActive).Min(u => (decimal?)u.BaseNightlyRate) ?? 0m),
            "price_desc" => baseQuery.OrderByDescending(p => p.Units.Where(u => u.IsActive).Min(u => (decimal?)u.BaseNightlyRate) ?? 0m),
            "newest" => baseQuery.OrderByDescending(p => p.CreatedAtUtc),
            _ => baseQuery.OrderByDescending(p => p.IsFeatured).ThenByDescending(p => p.CreatedAtUtc)
        };

        int page = Math.Max(1, query.Page);
        int pageSize = Math.Clamp(query.PageSize, 1, 100);

        var properties = await baseQuery
            .Skip((page - 1) * pageSize)
            .Take(pageSize)
            .ToListAsync();

        var dtos = properties.Select(p =>
        {
            var orderedImages = p.Images
                .OrderByDescending(i => i.IsPrimary)
                .ThenBy(i => i.DisplayOrder)
                .Select(i => i.ImageUrl)
                .Where(u => !string.IsNullOrWhiteSpace(u))
                .Distinct()
                .ToList();
            var primaryImg = orderedImages.FirstOrDefault();
            var startingRate = p.Units.Where(u => u.IsActive).Select(u => u.BaseNightlyRate).DefaultIfEmpty(0m).Min();
            var approvedReviews = p.Reviews.Where(r => r.Status == "Approved").ToList();
            double avgRating = approvedReviews.Any() ? Math.Round(approvedReviews.Average(r => r.Rating), 1) : 0;
                        List<string> amenities = new List<string>();
            if (!string.IsNullOrWhiteSpace(p.AmenitiesJson))
            {
                try { amenities = JsonSerializer.Deserialize<List<string>>(p.AmenitiesJson) ?? new List<string>(); }
                catch { amenities = new List<string>(); }
            }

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
                amenities,
                p.Status,
                p.IsPublished,
                p.OfficialWebsiteUrl,
                p.Latitude,
                p.Longitude,
                p.ContactPhone,
                p.GooglePlaceId,
                p.GoogleMapsUri,
                false,
                orderedImages
            );
        }).ToList();

            return new
            {
                total = totalCount,
                page = page,
                pageSize = pageSize,
                totalPages = (int)Math.Ceiling((double)totalCount / pageSize),
                items = dtos
            };
        });

        return Ok(result);
    }

    [HttpGet("properties/{slug}")]
    public async Task<ActionResult<PropertyDetailDto>> GetPropertyDetail(string slug)
    {
        var normalizedSlug = (slug ?? string.Empty).Trim().ToLowerInvariant();
        var cacheKey = $"prop:v{_cache.CatalogVersion}:{normalizedSlug}";

        var dto = await _cache.GetOrCreateAsync(cacheKey, TimeSpan.FromMinutes(10), async () =>
        {
            var property = await _db.Properties
                .AsNoTracking()
                .AsSplitQuery()
                .Include(p => p.Organization)
                .Include(p => p.Destination)
                .Include(p => p.Category)
                .Include(p => p.Images.OrderBy(i => i.DisplayOrder))
                .Include(p => p.Units.Where(u => u.IsActive))
                .Include(p => p.Activities.Where(a => a.IsActive).OrderBy(a => a.DisplayOrder))
                .Include(p => p.Reviews.Where(r => r.Status == "Approved"))
                    .ThenInclude(r => r.Customer)
                .FirstOrDefaultAsync(p => p.Slug.ToLower() == normalizedSlug && p.IsPublished && p.Status == "Approved");

            if (property == null) return (PropertyDetailDto?)null;

            var amenities = JsonSerializer.Deserialize<List<string>>(property.AmenitiesJson) ?? new List<string>();
            var approvedReviews = property.Reviews.ToList();
            double avgRating = approvedReviews.Any() ? Math.Round(approvedReviews.Average(r => r.Rating), 1) : 0;

            var imageDtos = property.Images
                .OrderByDescending(i => i.IsPrimary)
                .ThenBy(i => i.DisplayOrder)
                .Select(i => new PropertyImageDto(i.Id, i.ImageUrl, i.Caption, i.IsPrimary))
                .ToList();

            var unitDtos = property.Units.Select(u => new AccommodationUnitDto(
                u.Id,
                u.Name,
                u.UnitType,
                u.MaxGuests,
                u.BedConfiguration,
                u.BaseNightlyRate,
                u.TotalUnits,
                JsonSerializer.Deserialize<List<string>>(u.AmenitiesJson) ?? new List<string>(),
                u.IsActive
            )).ToList();

            var reviewDtos = approvedReviews.OrderByDescending(r => r.CreatedAtUtc).Select(r => new ReviewDto(
                r.Id,
                r.Customer.FullName,
                r.Rating,
                r.Comment,
                r.OwnerResponse,
                r.CreatedAtUtc
            )).ToList();

            var activityDtos = property.Activities
                .Where(a => a.IsActive)
                .OrderBy(a => a.DisplayOrder)
                .Select(a => new PropertyActivityDto(
                    a.Id,
                    a.Title,
                    a.Description,
                    a.Duration,
                    a.PricePerPerson,
                    a.IsActive
                ))
                .ToList();

            return new PropertyDetailDto(
                property.Id,
                property.OrganizationId,
                property.Organization.Name,
                property.Name,
                property.Slug,
                property.Tagline,
                property.Description,
                property.AddressLine,
                property.Latitude,
                property.Longitude,
                property.CheckInTime,
                property.CheckOutTime,
                property.HouseRules,
                property.CancellationPolicy,
                property.IsInstantBookable,
                property.Category.Name,
                property.Destination.Name,
                amenities,
                imageDtos,
                unitDtos,
                reviewDtos,
                avgRating,
                approvedReviews.Count,
                property.OfficialWebsiteUrl,
                property.ContactPhone,
                property.GooglePlaceId,
                property.GoogleMapsUri,
                property.GoogleAttributionRequired,
                null,
                activityDtos
            );
        });

        if (dto == null)
        {
            return NotFound(new { message = "Property not found." });
        }

        return Ok(dto);
    }
}
