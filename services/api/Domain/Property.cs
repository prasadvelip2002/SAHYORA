using System;
using System.Collections.Generic;

namespace Aavora.Api.Domain;

public class Property
{
    public Guid Id { get; set; } = Guid.NewGuid();
    public Guid OrganizationId { get; set; }
    public Organization Organization { get; set; } = null!;

    public Guid DestinationId { get; set; }
    public Destination Destination { get; set; } = null!;

    public Guid CategoryId { get; set; }
    public AccommodationCategory Category { get; set; } = null!;

    public string Name { get; set; } = string.Empty;
    public string Slug { get; set; } = string.Empty;
    public string? Tagline { get; set; }
    public string Description { get; set; } = string.Empty;
    public string AddressLine { get; set; } = string.Empty;
    public decimal Latitude { get; set; }
    public decimal Longitude { get; set; }
    public string CheckInTime { get; set; } = "13:00";
    public string CheckOutTime { get; set; } = "11:00";
    public string HouseRules { get; set; } = "No smoking inside rooms. Quiet hours after 10 PM. Respect local wildlife and nature.";
    public string CancellationPolicy { get; set; } = "Free cancellation up to 48 hours before check-in. 50% refund thereafter.";
    public bool IsInstantBookable { get; set; } = true;
    public string Status { get; set; } = "Approved"; // Draft, UnderReview, Approved, Suspended
    public bool IsPublished { get; set; } = true;
    public bool IsFeatured { get; set; } = false;
    public string AmenitiesJson { get; set; } = "[]"; // Serialized array of strings
    public string? OfficialWebsiteUrl { get; set; }
    public string? ContactPhone { get; set; }
    public string? GooglePlaceId { get; set; }
    public string? GoogleMapsUri { get; set; }
    public bool GoogleAttributionRequired { get; set; } = false;
    public DateTime? LastMetadataSyncUtc { get; set; }
    public DateTime CreatedAtUtc { get; set; } = DateTime.UtcNow;
    public DateTime? UpdatedAtUtc { get; set; }

    // Navigation
    public ICollection<PropertyImage> Images { get; set; } = new List<PropertyImage>();
    public ICollection<AccommodationUnit> Units { get; set; } = new List<AccommodationUnit>();
    public ICollection<Booking> Bookings { get; set; } = new List<Booking>();
    public ICollection<Enquiry> Enquiries { get; set; } = new List<Enquiry>();
    public ICollection<Review> Reviews { get; set; } = new List<Review>();
    public ICollection<SavedProperty> SavedByUsers { get; set; } = new List<SavedProperty>();
    public ICollection<PropertyActivity> Activities { get; set; } = new List<PropertyActivity>();
}

public class PropertyActivity
{
    public Guid Id { get; set; } = Guid.NewGuid();
    public Guid PropertyId { get; set; }
    public Property Property { get; set; } = null!;
    public string Title { get; set; } = string.Empty;
    public string? Description { get; set; }
    public string Duration { get; set; } = "2 Hours";
    public decimal PricePerPerson { get; set; }
    public bool IsActive { get; set; } = true;
    public int DisplayOrder { get; set; } = 0;
    public DateTime CreatedAtUtc { get; set; } = DateTime.UtcNow;
}

public class PropertyImage
{
    public Guid Id { get; set; } = Guid.NewGuid();
    public Guid PropertyId { get; set; }
    public Property Property { get; set; } = null!;
    public string ImageUrl { get; set; } = string.Empty;
    public string? Caption { get; set; }
    public bool IsPrimary { get; set; } = false;
    public int DisplayOrder { get; set; } = 0;
}

public class UploadedMedia
{
    public Guid Id { get; set; } = Guid.NewGuid();
    public Guid? UploadedByUserId { get; set; }
    public string FileName { get; set; } = string.Empty;
    public string ContentType { get; set; } = "image/jpeg";
    public byte[] Data { get; set; } = Array.Empty<byte>();
    public DateTime CreatedAtUtc { get; set; } = DateTime.UtcNow;
}
