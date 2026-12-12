using System;
using System.Collections.Generic;

namespace Aavora.Api.Domain;

public class AccommodationUnit
{
    public Guid Id { get; set; } = Guid.NewGuid();
    public Guid PropertyId { get; set; }
    public Property Property { get; set; } = null!;

    public string Name { get; set; } = string.Empty; // e.g. "Riverside Wooden Cottage", "Standard Room"
    public string UnitType { get; set; } = "ExclusiveUnit"; // "ExclusiveUnit" or "SharedCapacity"
    public int MaxGuests { get; set; } = 2;
    public string BedConfiguration { get; set; } = "1 Queen Bed";
    public decimal BaseNightlyRate { get; set; }
    public int TotalUnits { get; set; } = 1; // Number of physical rooms/units of this type
    public string AmenitiesJson { get; set; } = "[]";
    public bool IsActive { get; set; } = true;

    // Navigation
    public ICollection<DailyRate> DailyRates { get; set; } = new List<DailyRate>();
    public ICollection<AvailabilityBlock> AvailabilityBlocks { get; set; } = new List<AvailabilityBlock>();
    public ICollection<ExternalCalendarFeed> ExternalCalendarFeeds { get; set; } = new List<ExternalCalendarFeed>();
    public ICollection<BookingItem> BookingItems { get; set; } = new List<BookingItem>();
}

public class DailyRate
{
    public Guid Id { get; set; } = Guid.NewGuid();
    public Guid AccommodationUnitId { get; set; }
    public AccommodationUnit AccommodationUnit { get; set; } = null!;
    public DateOnly Date { get; set; }
    public decimal Price { get; set; }
    public bool IsClosed { get; set; } = false;
}

public class AvailabilityBlock
{
    public Guid Id { get; set; } = Guid.NewGuid();
    public Guid AccommodationUnitId { get; set; }
    public AccommodationUnit AccommodationUnit { get; set; } = null!;
    public DateOnly StartDate { get; set; }
    public DateOnly EndDate { get; set; }
    public string Reason { get; set; } = "Maintenance";
    public string Source { get; set; } = "Manual"; // Manual | iCal
    public Guid? SourceFeedId { get; set; }
    public string? ExternalEventUid { get; set; }
    public DateTime CreatedAtUtc { get; set; } = DateTime.UtcNow;
}

public class ExternalCalendarFeed
{
    public Guid Id { get; set; } = Guid.NewGuid();
    public Guid AccommodationUnitId { get; set; }
    public AccommodationUnit AccommodationUnit { get; set; } = null!;
    public string ProviderName { get; set; } = "Airbnb";
    public string FeedUrl { get; set; } = string.Empty;
    public bool IsActive { get; set; } = true;
    public string Status { get; set; } = "Connected"; // Connected, Syncing, Error, Paused
    public DateTime? LastSyncedAtUtc { get; set; }
    public string? LastSyncError { get; set; }
    public string? LastConflictNote { get; set; }
    public int EventsSyncedCount { get; set; } = 0;
    public DateTime CreatedAtUtc { get; set; } = DateTime.UtcNow;
    public DateTime? UpdatedAtUtc { get; set; }
}
