using System;
using System.Collections.Generic;
using System.Linq;
using System.Text.Json;
using System.Threading.Tasks;
using Microsoft.EntityFrameworkCore;
using Aavora.Api.Domain;

namespace Aavora.Api.Data;

public static class DbSeeder
{
    public static async Task SeedAsync(AavoraDbContext db)
    {
        if (await db.Destinations.AnyAsync())
        {
            return; // Already seeded
        }

        // 1. Seed Users
        var adminUser = new User
        {
            Id = Guid.Parse("11111111-1111-1111-1111-111111111111"),
            Email = "admin@aavora.in",
            PasswordHash = BCrypt.Net.BCrypt.HashPassword("Admin@123456"),
            FullName = "AAVORA Platform Admin",
            PhoneNumber = "+91 98765 43210",
            Role = "PlatformAdmin",
            PreferredLanguage = "en",
            IsActive = true
        };

        var ownerUser1 = new User
        {
            Id = Guid.Parse("22222222-2222-2222-2222-222222222222"),
            Email = "joidastays@aavora.in",
            PasswordHash = BCrypt.Net.BCrypt.HashPassword("Owner@123456"),
            FullName = "Ramesh Hegde",
            PhoneNumber = "+91 94812 34567",
            Role = "OrgMember",
            PreferredLanguage = "en",
            IsActive = true
        };

        var ownerUser2 = new User
        {
            Id = Guid.Parse("33333333-3333-3333-3333-333333333333"),
            Email = "kaliwilderness@aavora.in",
            PasswordHash = BCrypt.Net.BCrypt.HashPassword("Owner@123456"),
            FullName = "Pooja Patil",
            PhoneNumber = "+91 98450 12345",
            Role = "OrgMember",
            PreferredLanguage = "kn",
            IsActive = true
        };

        var customerUser = new User
        {
            Id = Guid.Parse("44444444-4444-4444-4444-444444444444"),
            Email = "customer@aavora.in",
            PasswordHash = BCrypt.Net.BCrypt.HashPassword("Customer@123456"),
            FullName = "Aditi Sharma",
            PhoneNumber = "+91 99001 87654",
            Role = "Customer",
            PreferredLanguage = "en",
            IsActive = true
        };

        await db.Users.AddRangeAsync(adminUser, ownerUser1, ownerUser2, customerUser);

        // 2. Seed Organizations
        var org1 = new Organization
        {
            Id = Guid.Parse("aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa"),
            Name = "Joida Riverbank Hospitality (Demo)",
            Slug = "joida-riverbank-hospitality",
            Description = "Authentic family-run homestays and riverfront stays in Joida taluk.",
            ContactEmail = "joidastays@aavora.in",
            ContactPhone = "+91 94812 34567",
            TaxId = "29AAACJ1234F1Z5",
            IsVerified = true
        };

        var org2 = new Organization
        {
            Id = Guid.Parse("bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb"),
            Name = "Kali Wilderness Escapes (Demo)",
            Slug = "kali-wilderness-escapes",
            Description = "Eco-conscious nature retreats and wildlife cottages in Western Ghats.",
            ContactEmail = "kaliwilderness@aavora.in",
            ContactPhone = "+91 98450 12345",
            TaxId = "29BBBCK5678G1Z2",
            IsVerified = true
        };

        await db.Organizations.AddRangeAsync(org1, org2);

        // Memberships
        await db.OrganizationMemberships.AddRangeAsync(
            new OrganizationMembership { OrganizationId = org1.Id, UserId = ownerUser1.Id, Role = "Owner" },
            new OrganizationMembership { OrganizationId = org2.Id, UserId = ownerUser2.Id, Role = "Owner" }
        );

        // 3. Seed Destinations (Initial Launch Focus: Joida, Uttara Kannada)
        var destJoida = new Destination
        {
            Id = Guid.Parse("d1111111-1111-1111-1111-111111111111"),
            Name = "Joida",
            Slug = "joida",
            District = "Uttara Kannada",
            State = "Karnataka",
            Country = "India",
            Description = "Enveloped by the Kali Tiger Reserve, Joida is a tranquil wilderness haven renowned for untouched dense forests, gushing rivers, and serene village hospitality.",
            ImageUrl = "https://images.unsplash.com/photo-1511497584788-87676104235f?auto=format&fit=crop&w=1200&q=80",
            Latitude = 15.1587m,
            Longitude = 74.4842m,
            IsFeatured = true,
            DisplayOrder = 1
        };

        var destDandeli = new Destination
        {
            Id = Guid.Parse("d2222222-2222-2222-2222-222222222222"),
            Name = "Dandeli",
            Slug = "dandeli",
            District = "Uttara Kannada",
            State = "Karnataka",
            Country = "India",
            Description = "Famous for thrilling white-water rafting on the Kali River, hornbill sightings, and verdant teak sanctuaries.",
            ImageUrl = "https://images.unsplash.com/photo-1544644181-1484b3fdfc62?auto=format&fit=crop&w=1200&q=80",
            Latitude = 15.2415m,
            Longitude = 74.6190m,
            IsFeatured = true,
            DisplayOrder = 2
        };

        var destGokarna = new Destination
        {
            Id = Guid.Parse("d3333333-3333-3333-3333-333333333333"),
            Name = "Gokarna",
            Slug = "gokarna",
            District = "Uttara Kannada",
            State = "Karnataka",
            Country = "India",
            Description = "A sacred coastal town where palm-fringed cliffs meet golden sands and peaceful Arabian Sea shores.",
            ImageUrl = "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1200&q=80",
            Latitude = 14.5479m,
            Longitude = 74.3188m,
            IsFeatured = true,
            DisplayOrder = 3
        };

        var destKarwar = new Destination
        {
            Id = Guid.Parse("d4444444-4444-4444-4444-444444444444"),
            Name = "Karwar",
            Slug = "karwar",
            District = "Uttara Kannada",
            State = "Karnataka",
            Country = "India",
            Description = "The scenic coastal port city that inspired Rabindranath Tagore, surrounded by gentle bays and seafood delights.",
            ImageUrl = "https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=1200&q=80",
            Latitude = 14.8136m,
            Longitude = 74.1298m,
            IsFeatured = false,
            DisplayOrder = 4
        };

        await db.Destinations.AddRangeAsync(destJoida, destDandeli, destGokarna, destKarwar);

        // 4. Seed Categories
        var catHomestay = new AccommodationCategory
        {
            Id = Guid.Parse("c1111111-1111-1111-1111-111111111111"),
            Name = "Homestays",
            Slug = "homestays",
            Description = "Stay with local families, savor authentic regional meals, and experience genuine local warmth.",
            IconName = "Home",
            DisplayOrder = 1
        };

        var catResort = new AccommodationCategory
        {
            Id = Guid.Parse("c2222222-2222-2222-2222-222222222222"),
            Name = "Resorts",
            Slug = "resorts",
            Description = "Full-service resorts offering scenic vistas, dining, wellness, and curated excursions.",
            IconName = "Hotel",
            DisplayOrder = 2
        };

        var catCottage = new AccommodationCategory
        {
            Id = Guid.Parse("c3333333-3333-3333-3333-333333333333"),
            Name = "Cottages",
            Slug = "cottages",
            Description = "Private standalone wooden and stone cottages nestled in plantations and riverside groves.",
            IconName = "Building2",
            DisplayOrder = 3
        };

        var catNatureStay = new AccommodationCategory
        {
            Id = Guid.Parse("c4444444-4444-4444-4444-444444444444"),
            Name = "Nature Stays",
            Slug = "nature-stays",
            Description = "Eco-retreats designed to bring you in deep harmony with the forest canopy and local wildlife.",
            IconName = "Trees",
            DisplayOrder = 4
        };

        var catCamps = new AccommodationCategory
        {
            Id = Guid.Parse("c5555555-5555-5555-5555-555555555555"),
            Name = "Camps & Tents",
            Slug = "camps-tents",
            Description = "Riverside glamping and safari dome tents beneath starlit Western Ghats skies.",
            IconName = "Tent",
            DisplayOrder = 5
        };

        var catLodge = new AccommodationCategory
        {
            Id = Guid.Parse("c6666666-6666-6666-6666-666666666666"),
            Name = "Lodges",
            Slug = "lodges",
            Description = "Comfortable, heritage-style forest lodges for travelers exploring nature preserves.",
            IconName = "Compass",
            DisplayOrder = 6
        };

        await db.Categories.AddRangeAsync(catHomestay, catResort, catCottage, catNatureStay, catCamps, catLodge);

        // 5. Seed Demonstration Properties in Joida
        // Property 1: River Mist Homestay - Joida
        var p1 = new Property
        {
            Id = Guid.Parse("e1111111-1111-1111-1111-111111111111"),
            OrganizationId = org1.Id,
            DestinationId = destJoida.Id,
            CategoryId = catHomestay.Id,
            Name = "River Mist Homestay (Demonstration)",
            Slug = "river-mist-homestay-joida",
            Tagline = "Wake up to misty river breezes and authentic Uttara Kannada homecooked cuisine.",
            Description = "Nestled alongside a gentle tributary of the Kali river in Joida, River Mist Homestay is run by a welcoming local family. Built with local laterite stone and surrounded by betel nut and pepper groves, guests enjoy tranquil river swimming, guided hornbill walks, and fresh Malnad meals prepared on traditional wood-fired stoves.",
            AddressLine = "Gund Road, Near Riverbank, Joida Taluk, Karnataka 581186",
            Latitude = 15.1420m,
            Longitude = 74.4715m,
            CheckInTime = "13:00",
            CheckOutTime = "11:00",
            HouseRules = "Traditional vegetarian/seafood home meals available on advance notice. No loud music after 9:30 PM. Please tread lightly around the plantation flora.",
            CancellationPolicy = "Free cancellation up to 48 hours before check-in. 50% refund thereafter.",
            IsInstantBookable = true,
            Status = "Approved",
            IsPublished = true,
            IsFeatured = true,
            AmenitiesJson = JsonSerializer.Serialize(new[] { "Homecooked Meals", "River Access", "Forest View", "Campfire", "Hot Water", "Free Parking", "Guided Trek" })
        };

        // Property 2: Kali Canopy Nature Retreat
        var p2 = new Property
        {
            Id = Guid.Parse("e2222222-2222-2222-2222-222222222222"),
            OrganizationId = org2.Id,
            DestinationId = destJoida.Id,
            CategoryId = catNatureStay.Id,
            Name = "Kali Canopy Nature Retreat (Demonstration)",
            Slug = "kali-canopy-nature-retreat",
            Tagline = "Immerse yourself inside the pristine evergreen canopy of Joida's Kali reserve.",
            Description = "Kali Canopy Nature Retreat offers eco-luxury cottages elevated right on the edge of the wilderness sanctuary. Featuring solar-powered amenities, panoramic forest balconies, and resident naturalists who lead dawn birdwatching expeditions and nocturnal frog walks.",
            AddressLine = "Castlerock Foothills, Joida Buffer Zone, Karnataka 581186",
            Latitude = 15.1785m,
            Longitude = 74.4950m,
            CheckInTime = "14:00",
            CheckOutTime = "11:00",
            HouseRules = "Zero single-use plastics allowed on premises. Strictly no flash photography of wild fauna at night.",
            CancellationPolicy = "Free cancellation up to 7 days before check-in. Non-refundable within 48 hours.",
            IsInstantBookable = true,
            Status = "Approved",
            IsPublished = true,
            IsFeatured = true,
            AmenitiesJson = JsonSerializer.Serialize(new[] { "Forest View", "Naturalist Guides", "Restaurant", "WiFi", "Solar Hot Water", "Nature Trails", "Birdwatching Deck" })
        };

        // Property 3: Hornbill Riverside Cottage
        var p3 = new Property
        {
            Id = Guid.Parse("e3333333-3333-3333-3333-333333333333"),
            OrganizationId = org1.Id,
            DestinationId = destJoida.Id,
            CategoryId = catCottage.Id,
            Name = "Hornbill Riverside Cottage (Demonstration)",
            Slug = "hornbill-riverside-cottage-joida",
            Tagline = "Charming timber cottages right on the riverbank where great hornbills fly overhead.",
            Description = "Rustic wooden cottages handcrafted from reclaimed timber, positioned right on the riverbank. Ideal for couples and small families looking for quiet rejuvenation, river kayaking, and stargazing beside a private evening bonfire.",
            AddressLine = "Vincholi Cross, Joida, Karnataka 581186",
            Latitude = 15.1320m,
            Longitude = 74.4601m,
            CheckInTime = "13:00",
            CheckOutTime = "11:00",
            HouseRules = "Lifejackets must be worn during any river boating. Quiet hours after 10 PM.",
            CancellationPolicy = "Free cancellation up to 48 hours before check-in.",
            IsInstantBookable = true,
            Status = "Approved",
            IsPublished = true,
            IsFeatured = true,
            AmenitiesJson = JsonSerializer.Serialize(new[] { "River View", "Private Balcony", "Kayak Rental", "Campfire", "Breakfast Included", "WiFi" })
        };

        // Property 4: Supaa Valley Camps & Tents
        var p4 = new Property
        {
            Id = Guid.Parse("e4444444-4444-4444-4444-444444444444"),
            OrganizationId = org2.Id,
            DestinationId = destJoida.Id,
            CategoryId = catCamps.Id,
            Name = "Supaa Valley Camps & Glamping (Demonstration)",
            Slug = "supaa-valley-camps-joida",
            Tagline = "Comfortable luxury dome glamping under the starry skies of the Western Ghats.",
            Description = "Overlooking the tranquil backwaters of the Supa Dam reservoir in Joida, Supaa Valley Camps brings high-comfort glamping with attached modern washrooms, barbecue nights, and morning coracle boat rides across silent waters.",
            AddressLine = "Supa Reservoir Bank, Joida, Karnataka 581186",
            Latitude = 15.1950m,
            Longitude = 74.5200m,
            CheckInTime = "15:00",
            CheckOutTime = "11:00",
            HouseRules = "Campfires strictly restricted to designated stone fire-pits. No littering in the backwater area.",
            CancellationPolicy = "Full refund if cancelled 3 days prior to arrival.",
            IsInstantBookable = false, // Request to book demonstration
            Status = "Approved",
            IsPublished = true,
            IsFeatured = true,
            AmenitiesJson = JsonSerializer.Serialize(new[] { "Reservoir View", "BBQ Facility", "Coracle Rides", "Campfire", "Attached Washrooms", "Stargazing Setup" })
        };

        await db.Properties.AddRangeAsync(p1, p2, p3, p4);

        // Images for Properties
        await db.PropertyImages.AddRangeAsync(
            // P1 Images
            new PropertyImage { PropertyId = p1.Id, ImageUrl = "https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=1200&q=80", Caption = "Verandah overlooking the garden and betel groves", IsPrimary = true, DisplayOrder = 1 },
            new PropertyImage { PropertyId = p1.Id, ImageUrl = "https://images.unsplash.com/photo-1590490360182-c33d57733427?auto=format&fit=crop&w=1200&q=80", Caption = "Warm, traditional bedroom interior", IsPrimary = false, DisplayOrder = 2 },
            new PropertyImage { PropertyId = p1.Id, ImageUrl = "https://images.unsplash.com/photo-1544644181-1484b3fdfc62?auto=format&fit=crop&w=1200&q=80", Caption = "Kali river flowing steps away from the homestay", IsPrimary = false, DisplayOrder = 3 },

            // P2 Images
            new PropertyImage { PropertyId = p2.Id, ImageUrl = "https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&w=1200&q=80", Caption = "Forest-facing luxury cottage", IsPrimary = true, DisplayOrder = 1 },
            new PropertyImage { PropertyId = p2.Id, ImageUrl = "https://images.unsplash.com/photo-1618773928121-c32242e63f39?auto=format&fit=crop&w=1200&q=80", Caption = "Spacious bedroom with forest panorama", IsPrimary = false, DisplayOrder = 2 },
            new PropertyImage { PropertyId = p2.Id, ImageUrl = "https://images.unsplash.com/photo-1511497584788-87676104235f?auto=format&fit=crop&w=1200&q=80", Caption = "Canopy walkway", IsPrimary = false, DisplayOrder = 3 },

            // P3 Images
            new PropertyImage { PropertyId = p3.Id, ImageUrl = "https://images.unsplash.com/photo-1518780664697-55e3ad937233?auto=format&fit=crop&w=1200&q=80", Caption = "Handcrafted wooden cottage exterior", IsPrimary = true, DisplayOrder = 1 },
            new PropertyImage { PropertyId = p3.Id, ImageUrl = "https://images.unsplash.com/photo-1595526114035-0d45ed16cfbf?auto=format&fit=crop&w=1200&q=80", Caption = "Cozy wooden interior with river breeze", IsPrimary = false, DisplayOrder = 2 },

            // P4 Images
            new PropertyImage { PropertyId = p4.Id, ImageUrl = "https://images.unsplash.com/photo-1504280390367-361c6d9f38f4?auto=format&fit=crop&w=1200&q=80", Caption = "Luxury dome tents on the lake shore", IsPrimary = true, DisplayOrder = 1 },
            new PropertyImage { PropertyId = p4.Id, ImageUrl = "https://images.unsplash.com/photo-1523987355523-c7b5b0dd90a7?auto=format&fit=crop&w=1200&q=80", Caption = "Campfire evening under Western Ghats skies", IsPrimary = false, DisplayOrder = 2 }
        );

        // 6. Seed Accommodation Units
        var u1_1 = new AccommodationUnit
        {
            Id = Guid.Parse("f1111111-1111-1111-1111-111111111111"),
            PropertyId = p1.Id,
            Name = "Heritage Betel Grove Room",
            UnitType = "ExclusiveUnit",
            MaxGuests = 3,
            BedConfiguration = "1 Queen Bed + 1 Rollaway Bed",
            BaseNightlyRate = 2800.00m,
            TotalUnits = 2,
            AmenitiesJson = JsonSerializer.Serialize(new[] { "Garden View", "Private Bathroom", "Hot Water", "Breakfast Included" }),
            IsActive = true
        };

        var u1_2 = new AccommodationUnit
        {
            Id = Guid.Parse("f1111111-2222-2222-2222-222222222222"),
            PropertyId = p1.Id,
            Name = "Riverside Family Suite",
            UnitType = "ExclusiveUnit",
            MaxGuests = 5,
            BedConfiguration = "2 Queen Beds",
            BaseNightlyRate = 4200.00m,
            TotalUnits = 1,
            AmenitiesJson = JsonSerializer.Serialize(new[] { "River View", "Private Verandah", "Hot Water", "All Meals Included" }),
            IsActive = true
        };

        var u2_1 = new AccommodationUnit
        {
            Id = Guid.Parse("f2222222-1111-1111-1111-111111111111"),
            PropertyId = p2.Id,
            Name = "Canopy Deluxe Villa",
            UnitType = "ExclusiveUnit",
            MaxGuests = 2,
            BedConfiguration = "1 King Bed",
            BaseNightlyRate = 5800.00m,
            TotalUnits = 3,
            AmenitiesJson = JsonSerializer.Serialize(new[] { "Private Balcony", "Air Conditioning", "WiFi", "Minibar", "Bathtub" }),
            IsActive = true
        };

        var u3_1 = new AccommodationUnit
        {
            Id = Guid.Parse("f3333333-1111-1111-1111-111111111111"),
            PropertyId = p3.Id,
            Name = "Waterfront Wooden Cottage",
            UnitType = "ExclusiveUnit",
            MaxGuests = 4,
            BedConfiguration = "1 King Bed + 2 Twin Beds",
            BaseNightlyRate = 4600.00m,
            TotalUnits = 2,
            AmenitiesJson = JsonSerializer.Serialize(new[] { "Riverfront Deck", "Kayak Access", "Hot Shower", "Tea Maker" }),
            IsActive = true
        };

        var u4_1 = new AccommodationUnit
        {
            Id = Guid.Parse("f4444444-1111-1111-1111-111111111111"),
            PropertyId = p4.Id,
            Name = "Lakeview Glamping Dome",
            UnitType = "ExclusiveUnit",
            MaxGuests = 2,
            BedConfiguration = "1 Plush Queen Bed",
            BaseNightlyRate = 3200.00m,
            TotalUnits = 4,
            AmenitiesJson = JsonSerializer.Serialize(new[] { "Lake View", "Attached Bathroom", "Fan", "Solar Power", "Bonfire" }),
            IsActive = true
        };

        await db.AccommodationUnits.AddRangeAsync(u1_1, u1_2, u2_1, u3_1, u4_1);

        // 7. Seed Sample Verified Booking & Review (Demonstration)
        var sampleBooking = new Booking
        {
            Id = Guid.Parse("b1111111-1111-1111-1111-111111111111"),
            BookingReference = "AAV-2026-89412",
            CustomerId = customerUser.Id,
            PropertyId = p1.Id,
            CheckInDate = DateOnly.FromDateTime(DateTime.UtcNow.AddDays(-10)),
            CheckOutDate = DateOnly.FromDateTime(DateTime.UtcNow.AddDays(-8)),
            TotalNights = 2,
            TotalGuests = 2,
            PrimaryGuestName = "Aditi Sharma",
            PrimaryGuestEmail = "customer@aavora.in",
            PrimaryGuestPhone = "+91 99001 87654",
            SpecialRequests = "Vegetarian Malnad dinner requested on arrival night.",
            BaseAmount = 5600.00m,
            TaxesAmount = 672.00m, // 12% GST
            FeesAmount = 0.00m,
            TotalAmount = 6272.00m,
            Currency = "INR",
            Status = "Completed",
            BookingType = "Instant",
            CreatedAtUtc = DateTime.UtcNow.AddDays(-20)
        };

        var sampleBookingItem = new BookingItem
        {
            Id = Guid.NewGuid(),
            BookingId = sampleBooking.Id,
            AccommodationUnitId = u1_1.Id,
            UnitsBooked = 1,
            RatePerNight = 2800.00m
        };

        var samplePayment = new Payment
        {
            Id = Guid.NewGuid(),
            BookingId = sampleBooking.Id,
            PaymentReference = "PAY-SANDBOX-10023",
            Provider = "DevelopmentSandbox",
            Amount = 6272.00m,
            Currency = "INR",
            Status = "Success",
            GatewayOrderId = "order_demo_10023",
            GatewayPaymentId = "pay_demo_98765",
            CreatedAtUtc = DateTime.UtcNow.AddDays(-20),
            CompletedAtUtc = DateTime.UtcNow.AddDays(-20)
        };

        var sampleReview = new Review
        {
            Id = Guid.NewGuid(),
            BookingId = sampleBooking.Id,
            CustomerId = customerUser.Id,
            PropertyId = p1.Id,
            Rating = 5,
            Comment = "Unforgettable two nights in Joida! The hospitality of Ramesh's family was heartwarming. The food served on plantain leaves was sublime, and waking up to the mist over the river was magical. A true home away from home.",
            OwnerResponse = "Thank you so much Aditi! It was a pleasure hosting you. Please visit us again in the monsoon season!",
            Status = "Approved",
            CreatedAtUtc = DateTime.UtcNow.AddDays(-7)
        };

        await db.Bookings.AddAsync(sampleBooking);
        await db.BookingItems.AddAsync(sampleBookingItem);
        await db.Payments.AddAsync(samplePayment);
        await db.Reviews.AddAsync(sampleReview);

        // 8. Seed Sample Notification for Customer
        await db.Notifications.AddAsync(new Notification
        {
            Id = Guid.NewGuid(),
            UserId = customerUser.Id,
            Title = "Welcome to AAVORA",
            Message = "Explore authentic stays and nature escapes across Joida and Karnataka. Your journey starts here!",
            Category = "System",
            LinkUrl = "/explore",
            IsRead = false,
            CreatedAtUtc = DateTime.UtcNow
        });

        // Seed Sample Notification for Owner
        await db.Notifications.AddAsync(new Notification
        {
            Id = Guid.NewGuid(),
            UserId = ownerUser1.Id,
            Title = "New Verified Review",
            Message = "Aditi Sharma left a 5-star review for River Mist Homestay.",
            Category = "Review",
            LinkUrl = "/owner/reservations",
            IsRead = false,
            CreatedAtUtc = DateTime.UtcNow.AddDays(-7)
        });

        await db.SaveChangesAsync();
    }
}
