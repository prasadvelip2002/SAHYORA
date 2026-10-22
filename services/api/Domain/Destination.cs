using System;
using System.Collections.Generic;

namespace Aavora.Api.Domain;

public class Destination
{
    public Guid Id { get; set; } = Guid.NewGuid();
    public string Name { get; set; } = string.Empty; // e.g. Joida
    public string Slug { get; set; } = string.Empty; // e.g. joida
    public string District { get; set; } = "Uttara Kannada";
    public string State { get; set; } = "Karnataka";
    public string Country { get; set; } = "India";
    public string Description { get; set; } = string.Empty;
    public string ImageUrl { get; set; } = string.Empty;
    public decimal Latitude { get; set; }
    public decimal Longitude { get; set; }
    public bool IsFeatured { get; set; } = true;
    public int DisplayOrder { get; set; } = 0;
    public DateTime CreatedAtUtc { get; set; } = DateTime.UtcNow;

    // Navigation
    public ICollection<Property> Properties { get; set; } = new List<Property>();
}

public class AccommodationCategory
{
    public Guid Id { get; set; } = Guid.NewGuid();
    public string Name { get; set; } = string.Empty; // Homestays, Resorts, Cottages, Nature Stays, Camps & Tents, Lodges
    public string Slug { get; set; } = string.Empty;
    public string Description { get; set; } = string.Empty;
    public string IconName { get; set; } = "Home"; // Lucide icon name
    public int DisplayOrder { get; set; } = 0;

    // Navigation
    public ICollection<Property> Properties { get; set; } = new List<Property>();
}
