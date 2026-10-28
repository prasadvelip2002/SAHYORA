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
            await SeedAdditionalJoidaStaysAsync(db);
            await SeedDandeliStaysAsync(db);
            await SeedGokarnaStaysAsync(db);
            await SeedKarwarStaysAsync(db);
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

    public static async Task SeedAdditionalJoidaStaysAsync(AavoraDbContext db)
    {
        var destJoida = await db.Destinations.FirstOrDefaultAsync(d => d.Slug == "joida");
        if (destJoida == null) return;

        var org1 = await db.Organizations.FirstOrDefaultAsync(o => o.Slug == "joida-riverbank-hospitality")
                   ?? await db.Organizations.FirstOrDefaultAsync();
        var org2 = await db.Organizations.FirstOrDefaultAsync(o => o.Slug == "kali-wilderness-escapes")
                   ?? org1;
        if (org1 == null) return;

        var catHomestay = await db.Categories.FirstOrDefaultAsync(c => c.Slug == "homestays");
        var catResort = await db.Categories.FirstOrDefaultAsync(c => c.Slug == "resorts");
        var catCottage = await db.Categories.FirstOrDefaultAsync(c => c.Slug == "cottages");
        var catNatureStay = await db.Categories.FirstOrDefaultAsync(c => c.Slug == "nature-stays");
        var catCamps = await db.Categories.FirstOrDefaultAsync(c => c.Slug == "camps-tents");
        var catLodge = await db.Categories.FirstOrDefaultAsync(c => c.Slug == "lodges");

        // Stay 1: Malnad Spices Plantation Homestay
        if (!await db.Properties.AnyAsync(p => p.Slug == "malnad-spices-plantation-homestay-joida"))
        {
            var p = new Property
            {
                Id = Guid.NewGuid(),
                OrganizationId = org1.Id,
                DestinationId = destJoida.Id,
                CategoryId = catHomestay?.Id ?? destJoida.Id,
                Name = "Malnad Spices Plantation Homestay (Demonstration)",
                Slug = "malnad-spices-plantation-homestay-joida",
                Tagline = "Stay amidst organic cardamom and pepper groves with warm family hospitality.",
                Description = "Nestled in the rolling emerald hills of Joida, this multi-generation Malnad spice estate offers authentic family homestay living. Wake up to the aroma of freshly roasted filter coffee and wild cardamom, savor authentic home-cooked Akki Rotti and spicy fish curry prepared on traditional wood-fired chulhas, and explore shaded trails lined with betel nut trees and secret freshwater springs.",
                AddressLine = "Anshi Ghat Road, Joida Taluk, Karnataka 581186",
                Latitude = 15.1620m,
                Longitude = 74.4780m,
                CheckInTime = "13:00",
                CheckOutTime = "11:00",
                HouseRules = "Homecooked Malnad cuisine prepared fresh daily. Please respect plantation biodiversity. Quiet hours after 10 PM.",
                CancellationPolicy = "Free cancellation up to 48 hours before check-in. 50% refund thereafter.",
                IsInstantBookable = true,
                Status = "Approved",
                IsPublished = true,
                IsFeatured = true,
                AmenitiesJson = JsonSerializer.Serialize(new[] { "Homecooked Meals", "Spice Tour", "Forest View", "Campfire", "Hot Water", "Free Parking", "WiFi", "Guided Trek" })
            };
            await db.Properties.AddAsync(p);

            await db.PropertyImages.AddRangeAsync(
                new PropertyImage { Id = Guid.NewGuid(), PropertyId = p.Id, ImageUrl = "https://images.unsplash.com/photo-1544644181-1484b3fdfc62?auto=format&fit=crop&w=1200&q=80", Caption = "Traditional Malnad verandah surrounded by pepper vines", IsPrimary = true, DisplayOrder = 1 },
                new PropertyImage { Id = Guid.NewGuid(), PropertyId = p.Id, ImageUrl = "https://images.unsplash.com/photo-1590490360182-c33d57733427?auto=format&fit=crop&w=1200&q=80", Caption = "Cozy timber bedroom with garden views", IsPrimary = false, DisplayOrder = 2 },
                new PropertyImage { Id = Guid.NewGuid(), PropertyId = p.Id, ImageUrl = "https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=1200&q=80", Caption = "Cardamom and betel nut grove trail", IsPrimary = false, DisplayOrder = 3 }
            );

            await db.AccommodationUnits.AddRangeAsync(
                new AccommodationUnit { Id = Guid.NewGuid(), PropertyId = p.Id, Name = "Cardamom Heritage Room", UnitType = "ExclusiveUnit", MaxGuests = 3, BedConfiguration = "1 Queen Bed + 1 Single Bed", BaseNightlyRate = 2400.00m, TotalUnits = 3, AmenitiesJson = JsonSerializer.Serialize(new[] { "Garden View", "Private Bath", "Hot Water", "Breakfast Included" }), IsActive = true },
                new AccommodationUnit { Id = Guid.NewGuid(), PropertyId = p.Id, Name = "Pepper Grove Family Suite", UnitType = "ExclusiveUnit", MaxGuests = 5, BedConfiguration = "2 Queen Beds", BaseNightlyRate = 3600.00m, TotalUnits = 2, AmenitiesJson = JsonSerializer.Serialize(new[] { "Plantation View", "Attached Bath", "Hot Water", "All Meals Available" }), IsActive = true }
            );
        }

        // Stay 2: Kali Riverbend Homestay & Farm
        if (!await db.Properties.AnyAsync(p => p.Slug == "kali-riverbend-homestay-joida"))
        {
            var p = new Property
            {
                Id = Guid.NewGuid(),
                OrganizationId = org1.Id,
                DestinationId = destJoida.Id,
                CategoryId = catHomestay?.Id ?? destJoida.Id,
                Name = "Kali Riverbend Homestay & Farm (Demonstration)",
                Slug = "kali-riverbend-homestay-joida",
                Tagline = "Traditional earthen tiled homestay perched right on the pristine Kali riverbank.",
                Description = "Located on a quiet riverbend of the Kali River in Joida, this homestay offers private steps down to crystal-clear river waters. Perfect for peaceful morning dips, coracle boat crossings, and evenings gathered around a crackling wood fire listening to river birds and village folklore.",
                AddressLine = "Ulavi Cross, Near Kali Riverbend, Joida Taluk 581186",
                Latitude = 15.1380m,
                Longitude = 74.4550m,
                CheckInTime = "13:00",
                CheckOutTime = "11:00",
                HouseRules = "Life jackets required for river activities. Homecooked vegetarian and river fish preparations on request.",
                CancellationPolicy = "Free cancellation up to 48 hours prior to check-in.",
                IsInstantBookable = true,
                Status = "Approved",
                IsPublished = true,
                IsFeatured = true,
                AmenitiesJson = JsonSerializer.Serialize(new[] { "River Access", "Homecooked Meals", "Campfire", "Coracle Rides", "Guided Trek", "WiFi", "Hot Water", "Free Parking" })
            };
            await db.Properties.AddAsync(p);

            await db.PropertyImages.AddRangeAsync(
                new PropertyImage { Id = Guid.NewGuid(), PropertyId = p.Id, ImageUrl = "https://images.unsplash.com/photo-1510798831971-661eb04b3739?auto=format&fit=crop&w=1200&q=80", Caption = "Riverbank homestay courtyard with ancient clay tiles", IsPrimary = true, DisplayOrder = 1 },
                new PropertyImage { Id = Guid.NewGuid(), PropertyId = p.Id, ImageUrl = "https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=1200&q=80", Caption = "Sunset glow across the Kali River bend", IsPrimary = false, DisplayOrder = 2 },
                new PropertyImage { Id = Guid.NewGuid(), PropertyId = p.Id, ImageUrl = "https://images.unsplash.com/photo-1595526114035-0d45ed16cfbf?auto=format&fit=crop&w=1200&q=80", Caption = "Warm bedroom with rustic wooden furnishings", IsPrimary = false, DisplayOrder = 3 }
            );

            await db.AccommodationUnits.AddRangeAsync(
                new AccommodationUnit { Id = Guid.NewGuid(), PropertyId = p.Id, Name = "Riverbank Courtyard Room", UnitType = "ExclusiveUnit", MaxGuests = 3, BedConfiguration = "1 Queen Bed", BaseNightlyRate = 2600.00m, TotalUnits = 2, AmenitiesJson = JsonSerializer.Serialize(new[] { "River View", "Private Bath", "Hot Shower", "Breakfast Included" }), IsActive = true },
                new AccommodationUnit { Id = Guid.NewGuid(), PropertyId = p.Id, Name = "Riverside Loft Suite", UnitType = "ExclusiveUnit", MaxGuests = 4, BedConfiguration = "1 King Bed + 2 Single Mattresses", BaseNightlyRate = 4000.00m, TotalUnits = 1, AmenitiesJson = JsonSerializer.Serialize(new[] { "River Panorama", "Balcony", "Hot Water", "Dinner Included" }), IsActive = true }
            );
        }

        // Stay 3: Wildwoods Canopy Treehouse Sanctuary
        if (!await db.Properties.AnyAsync(p => p.Slug == "wildwoods-canopy-treehouse-joida"))
        {
            var p = new Property
            {
                Id = Guid.NewGuid(),
                OrganizationId = org2.Id,
                DestinationId = destJoida.Id,
                CategoryId = catNatureStay?.Id ?? destJoida.Id,
                Name = "Wildwoods Canopy Treehouse Sanctuary (Demonstration)",
                Slug = "wildwoods-canopy-treehouse-joida",
                Tagline = "Handcrafted starlit treehouses suspended 30 feet above the Western Ghats rainforest floor.",
                Description = "Designed by local artisans using sustainable fallen teak and bamboo, Wildwoods Canopy elevates you directly into the rainforest mid-canopy. Fall asleep to the chorus of cicadas and nocturnal frogs, and wake up level with Malabar pied hornbills and flying squirrels grazing on wild fig branches.",
                AddressLine = "Syntheri Rocks Forest Belt, Joida 581186",
                Latitude = 15.1820m,
                Longitude = 74.5020m,
                CheckInTime = "14:00",
                CheckOutTime = "11:00",
                HouseRules = "Zero noise pollution policy. Strictly no open flames or smoking on wooden treehouse structures.",
                CancellationPolicy = "Free cancellation up to 7 days before arrival.",
                IsInstantBookable = true,
                Status = "Approved",
                IsPublished = true,
                IsFeatured = true,
                AmenitiesJson = JsonSerializer.Serialize(new[] { "Forest View", "Birdwatching Deck", "Breakfast Included", "Naturalist Guides", "Solar Hot Water", "Nature Trails", "WiFi" })
            };
            await db.Properties.AddAsync(p);

            await db.PropertyImages.AddRangeAsync(
                new PropertyImage { Id = Guid.NewGuid(), PropertyId = p.Id, ImageUrl = "https://images.unsplash.com/photo-1448375240586-882707db888b?auto=format&fit=crop&w=1200&q=80", Caption = "Treehouse elevated into lush green jungle canopy", IsPrimary = true, DisplayOrder = 1 },
                new PropertyImage { Id = Guid.NewGuid(), PropertyId = p.Id, ImageUrl = "https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?auto=format&fit=crop&w=1200&q=80", Caption = "Panoramic open-air timber balcony", IsPrimary = false, DisplayOrder = 2 },
                new PropertyImage { Id = Guid.NewGuid(), PropertyId = p.Id, ImageUrl = "https://images.unsplash.com/photo-1518780664697-55e3ad937233?auto=format&fit=crop&w=1200&q=80", Caption = "Canopy bedroom looking out into the mist", IsPrimary = false, DisplayOrder = 3 }
            );

            await db.AccommodationUnits.AddRangeAsync(
                new AccommodationUnit { Id = Guid.NewGuid(), PropertyId = p.Id, Name = "Starlit Canopy Chalet", UnitType = "ExclusiveUnit", MaxGuests = 2, BedConfiguration = "1 King Bed", BaseNightlyRate = 5200.00m, TotalUnits = 2, AmenitiesJson = JsonSerializer.Serialize(new[] { "Canopy Deck", "Telescope", "En-suite Bath", "Organic Breakfast" }), IsActive = true },
                new AccommodationUnit { Id = Guid.NewGuid(), PropertyId = p.Id, Name = "High Forest Family Treehouse", UnitType = "ExclusiveUnit", MaxGuests = 4, BedConfiguration = "1 King Bed + 2 Twin Beds", BaseNightlyRate = 6800.00m, TotalUnits = 1, AmenitiesJson = JsonSerializer.Serialize(new[] { "Double Balcony", "Valley View", "En-suite Bath", "Guide Included" }), IsActive = true }
            );
        }

        // Stay 4: Supa Backwaters Timber Eco-Cottage
        if (!await db.Properties.AnyAsync(p => p.Slug == "supa-backwaters-timber-cottage-joida"))
        {
            var p = new Property
            {
                Id = Guid.NewGuid(),
                OrganizationId = org1.Id,
                DestinationId = destJoida.Id,
                CategoryId = catCottage?.Id ?? destJoida.Id,
                Name = "Supa Backwaters Timber Eco-Cottage (Demonstration)",
                Slug = "supa-backwaters-timber-cottage-joida",
                Tagline = "Teak timber cottage facing the shimmering calm waters of Supa reservoir.",
                Description = "Set right on the edge of the Supa Dam reservoir in Joida, this timber cottage provides uninterrupted views of endless blue waters and forested islands. Guests enjoy private kayaks, peaceful sunset verandahs, and bonfires under unpolluted starry night skies.",
                AddressLine = "Supa Dam Catchment Area, Joida Taluk 581186",
                Latitude = 15.1980m,
                Longitude = 74.5230m,
                CheckInTime = "13:30",
                CheckOutTime = "11:00",
                HouseRules = "Kayaks available with mandatory life vests. Quiet hours after 10 PM. No plastic disposal into backwaters.",
                CancellationPolicy = "Free cancellation up to 48 hours before check-in.",
                IsInstantBookable = true,
                Status = "Approved",
                IsPublished = true,
                IsFeatured = true,
                AmenitiesJson = JsonSerializer.Serialize(new[] { "Reservoir View", "Kayak Rental", "Private Balcony", "Campfire", "Free Parking", "Breakfast Included", "Hot Water" })
            };
            await db.Properties.AddAsync(p);

            await db.PropertyImages.AddRangeAsync(
                new PropertyImage { Id = Guid.NewGuid(), PropertyId = p.Id, ImageUrl = "https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?auto=format&fit=crop&w=1200&q=80", Caption = "Timber cottage overlooking tranquil reservoir backwaters", IsPrimary = true, DisplayOrder = 1 },
                new PropertyImage { Id = Guid.NewGuid(), PropertyId = p.Id, ImageUrl = "https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&w=1200&q=80", Caption = "Sunlight streaming into cozy wood-paneled bedroom", IsPrimary = false, DisplayOrder = 2 },
                new PropertyImage { Id = Guid.NewGuid(), PropertyId = p.Id, ImageUrl = "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1200&q=80", Caption = "Private waterfront jetty and kayak dock", IsPrimary = false, DisplayOrder = 3 }
            );

            await db.AccommodationUnits.AddRangeAsync(
                new AccommodationUnit { Id = Guid.NewGuid(), PropertyId = p.Id, Name = "Waterfront Wooden Cottage", UnitType = "ExclusiveUnit", MaxGuests = 3, BedConfiguration = "1 King Bed + 1 Daybed", BaseNightlyRate = 4500.00m, TotalUnits = 2, AmenitiesJson = JsonSerializer.Serialize(new[] { "Water View", "Private Deck", "Kayak Access", "Hot Shower" }), IsActive = true },
                new AccommodationUnit { Id = Guid.NewGuid(), PropertyId = p.Id, Name = "Backwaters Family Cottage", UnitType = "ExclusiveUnit", MaxGuests = 5, BedConfiguration = "2 Queen Beds", BaseNightlyRate = 5800.00m, TotalUnits = 1, AmenitiesJson = JsonSerializer.Serialize(new[] { "Panoramic View", "Kitchenette", "Balcony", "Campfire Included" }), IsActive = true }
            );
        }

        // Stay 5: Anshi Rainforest Heritage Homestay
        if (!await db.Properties.AnyAsync(p => p.Slug == "anshi-rainforest-heritage-homestay-joida"))
        {
            var p = new Property
            {
                Id = Guid.NewGuid(),
                OrganizationId = org1.Id,
                DestinationId = destJoida.Id,
                CategoryId = catHomestay?.Id ?? destJoida.Id,
                Name = "Anshi Rainforest Heritage Homestay (Demonstration)",
                Slug = "anshi-rainforest-heritage-homestay-joida",
                Tagline = "Ancestral courtyard home enveloped by the bio-rich wilderness of Anshi National Park.",
                Description = "A traditional hundred-year-old courtyard homestay constructed from clay bricks, brass fittings, and heavy jackfruit timber beams. Situated on the fringe of Anshi National Park in Joida, guests can participate in traditional organic farming, learn local herbal remedies, and enjoy guided treks along ancient spice trade footpaths.",
                AddressLine = "Anshi Village, Near Wildlife Checkpost, Joida 581186",
                Latitude = 15.0120m,
                Longitude = 74.3850m,
                CheckInTime = "13:00",
                CheckOutTime = "11:00",
                HouseRules = "Traditional home with pure vegetarian meals options upon request. Alcohol strictly prohibited on family premises.",
                CancellationPolicy = "Free cancellation up to 3 days before check-in.",
                IsInstantBookable = true,
                Status = "Approved",
                IsPublished = true,
                IsFeatured = true,
                AmenitiesJson = JsonSerializer.Serialize(new[] { "Homecooked Meals", "Nature Trails", "Hot Water", "Free Parking", "Birdwatching Deck", "Campfire", "Organic Garden" })
            };
            await db.Properties.AddAsync(p);

            await db.PropertyImages.AddRangeAsync(
                new PropertyImage { Id = Guid.NewGuid(), PropertyId = p.Id, ImageUrl = "https://images.unsplash.com/photo-1587061949409-02df41d5e562?auto=format&fit=crop&w=1200&q=80", Caption = "Heritage terracotta roofed courtyard homestay", IsPrimary = true, DisplayOrder = 1 },
                new PropertyImage { Id = Guid.NewGuid(), PropertyId = p.Id, ImageUrl = "https://images.unsplash.com/photo-1595526114035-0d45ed16cfbf?auto=format&fit=crop&w=1200&q=80", Caption = "Traditional wood beam bedroom", IsPrimary = false, DisplayOrder = 2 },
                new PropertyImage { Id = Guid.NewGuid(), PropertyId = p.Id, ImageUrl = "https://images.unsplash.com/photo-1473448912268-2022ce9509d8?auto=format&fit=crop&w=1200&q=80", Caption = "Dense evergreen rainforest canopy surrounding the stay", IsPrimary = false, DisplayOrder = 3 }
            );

            await db.AccommodationUnits.AddRangeAsync(
                new AccommodationUnit { Id = Guid.NewGuid(), PropertyId = p.Id, Name = "Heritage Thotti Mane Room", UnitType = "ExclusiveUnit", MaxGuests = 2, BedConfiguration = "1 Queen Bed", BaseNightlyRate = 2700.00m, TotalUnits = 2, AmenitiesJson = JsonSerializer.Serialize(new[] { "Courtyard View", "Attached Bathroom", "Solar Water", "Breakfast Included" }), IsActive = true },
                new AccommodationUnit { Id = Guid.NewGuid(), PropertyId = p.Id, Name = "Rainforest Verandah Suite", UnitType = "ExclusiveUnit", MaxGuests = 4, BedConfiguration = "1 King Bed + 2 Floor Mattresses", BaseNightlyRate = 3900.00m, TotalUnits = 1, AmenitiesJson = JsonSerializer.Serialize(new[] { "Forest View", "Private Porch", "Hot Water", "Meals Included" }), IsActive = true }
            );
        }

        // Stay 6: Dudh Sagar Foothills Forest Lodge
        if (!await db.Properties.AnyAsync(p => p.Slug == "dudh-sagar-foothills-lodge-joida"))
        {
            var p = new Property
            {
                Id = Guid.NewGuid(),
                OrganizationId = org2.Id,
                DestinationId = destJoida.Id,
                CategoryId = catLodge?.Id ?? destJoida.Id,
                Name = "Dudh Sagar Foothills Forest Lodge (Demonstration)",
                Slug = "dudh-sagar-foothills-lodge-joida",
                Tagline = "Rustic stone lodge located at the border foothills where pristine waterfalls plunge.",
                Description = "Positioned along the misty railway ghats and forested valleys leading toward Dudhsagar and Castlerock in Joida taluk. Built with solid granite and red stone, this lodge provides an ideal staging base for serious nature photographers, waterfall trekkers, and railway heritage enthusiasts.",
                AddressLine = "Castlerock Western Slopes, Joida Taluk 581186",
                Latitude = 15.2950m,
                Longitude = 74.3350m,
                CheckInTime = "14:00",
                CheckOutTime = "11:00",
                HouseRules = "Trekking permits arranged on request. Leech socks provided during monsoon season. No plastic waste disposal on forest trails.",
                CancellationPolicy = "Free cancellation up to 48 hours before check-in.",
                IsInstantBookable = true,
                Status = "Approved",
                IsPublished = true,
                IsFeatured = false,
                AmenitiesJson = JsonSerializer.Serialize(new[] { "Forest View", "Guided Trek", "Restaurant", "Campfire", "WiFi", "Hot Water", "Free Parking" })
            };
            await db.Properties.AddAsync(p);

            await db.PropertyImages.AddRangeAsync(
                new PropertyImage { Id = Guid.NewGuid(), PropertyId = p.Id, ImageUrl = "https://images.unsplash.com/photo-1571896349842-33c89424de2d?auto=format&fit=crop&w=1200&q=80", Caption = "Granite stone lodge tucked beneath forested hills", IsPrimary = true, DisplayOrder = 1 },
                new PropertyImage { Id = Guid.NewGuid(), PropertyId = p.Id, ImageUrl = "https://images.unsplash.com/photo-1618773928121-c32242e63f39?auto=format&fit=crop&w=1200&q=80", Caption = "Airy bedroom with sweeping mountain views", IsPrimary = false, DisplayOrder = 2 },
                new PropertyImage { Id = Guid.NewGuid(), PropertyId = p.Id, ImageUrl = "https://images.unsplash.com/photo-1448375240586-882707db888b?auto=format&fit=crop&w=1200&q=80", Caption = "Mountain waterfall trail steps from property", IsPrimary = false, DisplayOrder = 3 }
            );

            await db.AccommodationUnits.AddRangeAsync(
                new AccommodationUnit { Id = Guid.NewGuid(), PropertyId = p.Id, Name = "Trekker Lodge Room", UnitType = "ExclusiveUnit", MaxGuests = 3, BedConfiguration = "1 Queen Bed + 1 Single Bed", BaseNightlyRate = 3100.00m, TotalUnits = 3, AmenitiesJson = JsonSerializer.Serialize(new[] { "Mountain View", "Hot Shower", "Balcony", "Breakfast Included" }), IsActive = true },
                new AccommodationUnit { Id = Guid.NewGuid(), PropertyId = p.Id, Name = "Valley Crest Chalet", UnitType = "ExclusiveUnit", MaxGuests = 4, BedConfiguration = "2 Queen Beds", BaseNightlyRate = 4800.00m, TotalUnits = 2, AmenitiesJson = JsonSerializer.Serialize(new[] { "Panoramic Vista", "Attached Bath", "Fireplace", "Guide Included" }), IsActive = true }
            );
        }

        // Stay 7: Syntheri Gorge Eco-Resort & Cottages
        if (!await db.Properties.AnyAsync(p => p.Slug == "syntheri-gorge-eco-resort-joida"))
        {
            var p = new Property
            {
                Id = Guid.NewGuid(),
                OrganizationId = org2.Id,
                DestinationId = destJoida.Id,
                CategoryId = catResort?.Id ?? destJoida.Id,
                Name = "Syntheri Gorge Eco-Resort & Cottages (Demonstration)",
                Slug = "syntheri-gorge-eco-resort-joida",
                Tagline = "Eco-luxury stone villas nestled near the volcanic monoliths and gushing ravines.",
                Description = "Located just a short drive from the famous 300-foot volcanic granite Syntheri Rocks in Joida. This upscale eco-resort merges modern luxury with raw wilderness, featuring private garden plunge pools, organic farm-to-table dining, and wellness therapies utilizing indigenous Western Ghats herbs.",
                AddressLine = "Syntheri Rocks Road, Gund, Joida Taluk 581186",
                Latitude = 15.1250m,
                Longitude = 74.4980m,
                CheckInTime = "14:00",
                CheckOutTime = "11:00",
                HouseRules = "Swimwear mandatory for pool use. Spa treatments require 2-hour advance booking.",
                CancellationPolicy = "Free cancellation up to 5 days before check-in.",
                IsInstantBookable = true,
                Status = "Approved",
                IsPublished = true,
                IsFeatured = true,
                AmenitiesJson = JsonSerializer.Serialize(new[] { "Forest View", "Swimming Pool", "Restaurant", "WiFi", "Air Conditioning", "Spa & Wellness", "Guided Trek", "Free Parking" })
            };
            await db.Properties.AddAsync(p);

            await db.PropertyImages.AddRangeAsync(
                new PropertyImage { Id = Guid.NewGuid(), PropertyId = p.Id, ImageUrl = "https://images.unsplash.com/photo-1540541338287-41700207dee6?auto=format&fit=crop&w=1200&q=80", Caption = "Luxury stone villa and pool nestled in tropical greenery", IsPrimary = true, DisplayOrder = 1 },
                new PropertyImage { Id = Guid.NewGuid(), PropertyId = p.Id, ImageUrl = "https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&w=1200&q=80", Caption = "Elegantly appointed bedroom suite with plush linens", IsPrimary = false, DisplayOrder = 2 },
                new PropertyImage { Id = Guid.NewGuid(), PropertyId = p.Id, ImageUrl = "https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=1200&q=80", Caption = "Gorge nature walk through towering trees", IsPrimary = false, DisplayOrder = 3 }
            );

            await db.AccommodationUnits.AddRangeAsync(
                new AccommodationUnit { Id = Guid.NewGuid(), PropertyId = p.Id, Name = "Gorge View Stone Villa", UnitType = "ExclusiveUnit", MaxGuests = 3, BedConfiguration = "1 King Bed + 1 Daybed", BaseNightlyRate = 6500.00m, TotalUnits = 4, AmenitiesJson = JsonSerializer.Serialize(new[] { "Forest View", "Air Conditioning", "Bathtub", "Mini Bar", "WiFi" }), IsActive = true },
                new AccommodationUnit { Id = Guid.NewGuid(), PropertyId = p.Id, Name = "Presidential Wilderness Pavilion", UnitType = "ExclusiveUnit", MaxGuests = 5, BedConfiguration = "2 King Beds", BaseNightlyRate = 9200.00m, TotalUnits = 2, AmenitiesJson = JsonSerializer.Serialize(new[] { "Private Pool", "Living Room", "Butler Service", "All Meals Included" }), IsActive = true }
            );
        }

        // Stay 8: Nagzari Valley Glamping & Safari Camp
        if (!await db.Properties.AnyAsync(p => p.Slug == "nagzari-valley-glamping-joida"))
        {
            var p = new Property
            {
                Id = Guid.NewGuid(),
                OrganizationId = org2.Id,
                DestinationId = destJoida.Id,
                CategoryId = catCamps?.Id ?? destJoida.Id,
                Name = "Nagzari Valley Glamping & Safari Camp (Demonstration)",
                Slug = "nagzari-valley-glamping-joida",
                Tagline = "Safari bell tents amidst teak forests with night campfires and barbecue feasts.",
                Description = "Located on a scenic plateau overlooking the deep Nagzari Valley gorge in Joida. Features heavy waterproof canvas bell tents elevated on wooden decking, private attached bathrooms with hot showers, barbecue evenings with live folk music, and morning safari walks into the teak forest.",
                AddressLine = "Nagzari Valley Reserve Edge, Joida 581186",
                Latitude = 15.1650m,
                Longitude = 74.5380m,
                CheckInTime = "14:30",
                CheckOutTime = "11:00",
                HouseRules = "Campfire strictly managed by camp staff. Flashlights provided for evening walks.",
                CancellationPolicy = "Full refund if cancelled 48 hours prior to arrival.",
                IsInstantBookable = true,
                Status = "Approved",
                IsPublished = true,
                IsFeatured = false,
                AmenitiesJson = JsonSerializer.Serialize(new[] { "BBQ Facility", "Campfire", "Attached Washrooms", "Stargazing Setup", "Hot Water", "Nature Trails", "Free Parking" })
            };
            await db.Properties.AddAsync(p);

            await db.PropertyImages.AddRangeAsync(
                new PropertyImage { Id = Guid.NewGuid(), PropertyId = p.Id, ImageUrl = "https://images.unsplash.com/photo-1504280390367-361c6d9f38f4?auto=format&fit=crop&w=1200&q=80", Caption = "Safari bell tents glowing warmly under the evening dusk", IsPrimary = true, DisplayOrder = 1 },
                new PropertyImage { Id = Guid.NewGuid(), PropertyId = p.Id, ImageUrl = "https://images.unsplash.com/photo-1523987355523-c7b5b0dd90a7?auto=format&fit=crop&w=1200&q=80", Caption = "Communal campfire circle with acoustic music", IsPrimary = false, DisplayOrder = 2 },
                new PropertyImage { Id = Guid.NewGuid(), PropertyId = p.Id, ImageUrl = "https://images.unsplash.com/photo-1510312305653-8ed496efae75?auto=format&fit=crop&w=1200&q=80", Caption = "Comfortable interior with real bed and lanterns", IsPrimary = false, DisplayOrder = 3 }
            );

            await db.AccommodationUnits.AddRangeAsync(
                new AccommodationUnit { Id = Guid.NewGuid(), PropertyId = p.Id, Name = "Luxury Safari Bell Tent", UnitType = "ExclusiveUnit", MaxGuests = 2, BedConfiguration = "1 Queen Bed", BaseNightlyRate = 3400.00m, TotalUnits = 4, AmenitiesJson = JsonSerializer.Serialize(new[] { "Valley View", "Attached Bath", "Solar Lamp", "Breakfast & BBQ" }), IsActive = true },
                new AccommodationUnit { Id = Guid.NewGuid(), PropertyId = p.Id, Name = "Family Glamping Pod", UnitType = "ExclusiveUnit", MaxGuests = 4, BedConfiguration = "2 Queen Beds", BaseNightlyRate = 4800.00m, TotalUnits = 2, AmenitiesJson = JsonSerializer.Serialize(new[] { "Spacious Deck", "En-suite Bath", "Campfire Access", "Dinner Included" }), IsActive = true }
            );
        }

        // Stay 9: Wild Honey Areca Grove Homestay
        if (!await db.Properties.AnyAsync(p => p.Slug == "wild-honey-areca-grove-homestay-joida"))
        {
            var p = new Property
            {
                Id = Guid.NewGuid(),
                OrganizationId = org1.Id,
                DestinationId = destJoida.Id,
                CategoryId = catHomestay?.Id ?? destJoida.Id,
                Name = "Wild Honey Areca Grove Homestay (Demonstration)",
                Slug = "wild-honey-areca-grove-homestay-joida",
                Tagline = "Pure farm retreat surrounded by betel nut palms, wild bee hives, and spring streams.",
                Description = "Nestled in an idyllic rural valley in Joida, Wild Honey Homestay is a self-sustaining organic farm producing honey, spices, and areca nuts. Guests can watch traditional beekeeping, sample warm golden honey straight from combs, bathe in pure spring water streams, and relax in open hammocks under rustling palms.",
                AddressLine = "Diggi Road, Joida Rural, Karnataka 581186",
                Latitude = 15.1480m,
                Longitude = 74.4420m,
                CheckInTime = "12:30",
                CheckOutTime = "11:00",
                HouseRules = "Experience authentic rural village living. Vegetarian homecooked meals cooked with farm-grown organic produce.",
                CancellationPolicy = "Free cancellation up to 48 hours before check-in.",
                IsInstantBookable = true,
                Status = "Approved",
                IsPublished = true,
                IsFeatured = true,
                AmenitiesJson = JsonSerializer.Serialize(new[] { "Homecooked Meals", "Campfire", "Hot Water", "Free Parking", "Forest View", "Guided Trek", "Farm Tour" })
            };
            await db.Properties.AddAsync(p);

            await db.PropertyImages.AddRangeAsync(
                new PropertyImage { Id = Guid.NewGuid(), PropertyId = p.Id, ImageUrl = "https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=1200&q=80", Caption = "Farmstead verandah shaded by soaring betel nut trees", IsPrimary = true, DisplayOrder = 1 },
                new PropertyImage { Id = Guid.NewGuid(), PropertyId = p.Id, ImageUrl = "https://images.unsplash.com/photo-1590490360182-c33d57733427?auto=format&fit=crop&w=1200&q=80", Caption = "Simple, spotless traditional room with natural breeze", IsPrimary = false, DisplayOrder = 2 },
                new PropertyImage { Id = Guid.NewGuid(), PropertyId = p.Id, ImageUrl = "https://images.unsplash.com/photo-1544644181-1484b3fdfc62?auto=format&fit=crop&w=1200&q=80", Caption = "Organic areca nut plantation and fresh water stream", IsPrimary = false, DisplayOrder = 3 }
            );

            await db.AccommodationUnits.AddRangeAsync(
                new AccommodationUnit { Id = Guid.NewGuid(), PropertyId = p.Id, Name = "Areca Garden Room", UnitType = "ExclusiveUnit", MaxGuests = 3, BedConfiguration = "1 Queen Bed + 1 Rollaway Bed", BaseNightlyRate = 2500.00m, TotalUnits = 2, AmenitiesJson = JsonSerializer.Serialize(new[] { "Farm View", "Attached Bath", "Hot Water", "Breakfast Included" }), IsActive = true },
                new AccommodationUnit { Id = Guid.NewGuid(), PropertyId = p.Id, Name = "Plantation Cottage Unit", UnitType = "ExclusiveUnit", MaxGuests = 4, BedConfiguration = "1 King Bed + 1 Twin Bed", BaseNightlyRate = 3700.00m, TotalUnits = 1, AmenitiesJson = JsonSerializer.Serialize(new[] { "Private Porch", "Hammock", "All Organic Meals Included" }), IsActive = true }
            );
        }

        var raftingProp = await db.Properties.Include(p => p.Images).FirstOrDefaultAsync(p => p.Slug == "kali-rapid-view-rafting-resort-dandeli");
        if (raftingProp != null)
        {
            var primaryImg = raftingProp.Images.FirstOrDefault(i => i.IsPrimary);
            if (primaryImg != null)
            {
                primaryImg.ImageUrl = "https://images.unsplash.com/photo-1530866495561-507c9faab2ed?auto=format&fit=crop&w=1200&q=80";
                primaryImg.Caption = "White water river rafting adventure on the Kali River rapids";
            }
        }

        // Update images for existing seeded properties
        var kurumgadProp = await db.Properties.Include(p => p.Images).FirstOrDefaultAsync(p => p.Slug == "kurumgad-island-ocean-villa-karwar");
        if (kurumgadProp != null)
        {
            var primaryImg = kurumgadProp.Images.FirstOrDefault(i => i.IsPrimary);
            if (primaryImg != null)
            {
                primaryImg.ImageUrl = "https://images.unsplash.com/photo-1437622368342-7a3d73a34c8f?auto=format&fit=crop&w=1200&q=80";
                primaryImg.Caption = "Majestic sea turtle gliding in crystal azure waters of Kurumgad Tortoise Island";
            }
        }

        var baithkolProp = await db.Properties.Include(p => p.Images).FirstOrDefaultAsync(p => p.Slug == "baithkol-harbor-fishermen-homestay-karwar");
        if (baithkolProp != null)
        {
            var primaryImg = baithkolProp.Images.FirstOrDefault(i => i.IsPrimary);
            if (primaryImg != null && primaryImg.ImageUrl.Contains("photo-1544552866-d3ed42536cfd"))
            {
                primaryImg.ImageUrl = "https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=1200&q=80";
                primaryImg.Caption = "Baithkol colorful fishing trawlers and harbor bay";
            }
        }

        await db.SaveChangesAsync();
    }


    public static async Task SeedDandeliStaysAsync(AavoraDbContext db)
    {
        var destDandeli = await db.Destinations.FirstOrDefaultAsync(d => d.Slug == "dandeli");
        if (destDandeli == null) return;

        var org2 = await db.Organizations.FirstOrDefaultAsync(o => o.Slug == "kali-wilderness-escapes")
                   ?? await db.Organizations.FirstOrDefaultAsync();
        var org1 = await db.Organizations.FirstOrDefaultAsync(o => o.Slug == "joida-riverbank-hospitality")
                   ?? org2;
        if (org2 == null) return;

        var catHomestay = await db.Categories.FirstOrDefaultAsync(c => c.Slug == "homestays");
        var catResort = await db.Categories.FirstOrDefaultAsync(c => c.Slug == "resorts");
        var catCottage = await db.Categories.FirstOrDefaultAsync(c => c.Slug == "cottages");
        var catNatureStay = await db.Categories.FirstOrDefaultAsync(c => c.Slug == "nature-stays");
        var catCamps = await db.Categories.FirstOrDefaultAsync(c => c.Slug == "camps-tents");
        var catLodge = await db.Categories.FirstOrDefaultAsync(c => c.Slug == "lodges");

        // 1. Kali Rapid View Rafting Camp & Resort
        if (!await db.Properties.AnyAsync(p => p.Slug == "kali-rapid-view-rafting-resort-dandeli"))
        {
            var p = new Property
            {
                Id = Guid.NewGuid(),
                OrganizationId = org2.Id,
                DestinationId = destDandeli.Id,
                CategoryId = catResort?.Id ?? destDandeli.Id,
                Name = "Kali Rapid View Rafting Camp & Resort (Demonstration)",
                Slug = "kali-rapid-view-rafting-resort-dandeli",
                Tagline = "Adrenaline-fueled riverside resort with direct Kali white-water rafting launch and natural river jacuzzi.",
                Description = "Perched right beside the roaring Grade III rapids of the Kali River near Ganeshgudi in Dandeli, this full-service adventure resort offers on-site white-water rafting expeditions, guided river kayaking, natural river jacuzzi baths, and evening barbecue buffets overlooking the illuminated river rapids.",
                AddressLine = "Near Kali Rapids, Ganeshgudi, Dandeli, Karnataka 581325",
                Latitude = 15.2810m,
                Longitude = 74.5820m,
                CheckInTime = "13:00",
                CheckOutTime = "11:00",
                HouseRules = "Rafting permits and certified lifejackets mandatory for all water sports. Quiet hours after 10:30 PM.",
                CancellationPolicy = "Free cancellation up to 48 hours before check-in. 50% refund thereafter.",
                IsInstantBookable = true,
                Status = "Approved",
                IsPublished = true,
                IsFeatured = true,
                AmenitiesJson = JsonSerializer.Serialize(new[] { "White Water Rafting", "River Jacuzzi", "Swimming Pool", "Kayak Rental", "Campfire", "Restaurant", "WiFi", "Hot Water" })
            };
            await db.Properties.AddAsync(p);

            await db.PropertyImages.AddRangeAsync(
                new PropertyImage { Id = Guid.NewGuid(), PropertyId = p.Id, ImageUrl = "https://images.unsplash.com/photo-1530866495561-507c9faab2ed?auto=format&fit=crop&w=1200&q=80", Caption = "White water river rafting adventure on the Kali River rapids", IsPrimary = true, DisplayOrder = 1 },
                new PropertyImage { Id = Guid.NewGuid(), PropertyId = p.Id, ImageUrl = "https://images.unsplash.com/photo-1510312305653-8ed496efae75?auto=format&fit=crop&w=1200&q=80", Caption = "Riverside wooden chalet with river breeze", IsPrimary = false, DisplayOrder = 2 },
                new PropertyImage { Id = Guid.NewGuid(), PropertyId = p.Id, ImageUrl = "https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=1200&q=80", Caption = "Rocky natural river jacuzzi pools along the Kali", IsPrimary = false, DisplayOrder = 3 }
            );

            await db.AccommodationUnits.AddRangeAsync(
                new AccommodationUnit { Id = Guid.NewGuid(), PropertyId = p.Id, Name = "River Rapids Deluxe Cottage", UnitType = "ExclusiveUnit", MaxGuests = 3, BedConfiguration = "1 King Bed + 1 Rollaway Bed", BaseNightlyRate = 4200.00m, TotalUnits = 4, AmenitiesJson = JsonSerializer.Serialize(new[] { "River View", "Air Conditioning", "Hot Shower", "Breakfast Included" }), IsActive = true },
                new AccommodationUnit { Id = Guid.NewGuid(), PropertyId = p.Id, Name = "Rafters Family Chalet", UnitType = "ExclusiveUnit", MaxGuests = 5, BedConfiguration = "2 Queen Beds + 1 Single Bed", BaseNightlyRate = 6500.00m, TotalUnits = 2, AmenitiesJson = JsonSerializer.Serialize(new[] { "Rapid View Deck", "En-suite Bath", "Hot Water", "All Meals Included" }), IsActive = true }
            );
        }

        // 2. Hornbill Trail Wilderness Lodge
        if (!await db.Properties.AnyAsync(p => p.Slug == "hornbill-trail-wilderness-lodge-dandeli"))
        {
            var p = new Property
            {
                Id = Guid.NewGuid(),
                OrganizationId = org2.Id,
                DestinationId = destDandeli.Id,
                CategoryId = catLodge?.Id ?? destDandeli.Id,
                Name = "Hornbill Trail Wilderness Lodge (Demonstration)",
                Slug = "hornbill-trail-wilderness-lodge-dandeli",
                Tagline = "Wake to the resonant calls of the Great Indian Hornbill amidst dense teak canopies.",
                Description = "Situated in Dandeli's designated Hornbill Conservation Reserve, this boutique timber lodge is surrounded by towering fig, teak, and rosewood trees. With custom elevated canopy viewing platforms, professional ornithology guides, and tranquil bamboo-lined cottages, it is a haven for wildlife lovers and photographers.",
                AddressLine = "Kogilban Road, Dandeli, Uttara Kannada 581325",
                Latitude = 15.2450m,
                Longitude = 74.6280m,
                CheckInTime = "14:00",
                CheckOutTime = "11:00",
                HouseRules = "Binoculars and birding guides available at reception. Flash photography strictly forbidden around nesting sites.",
                CancellationPolicy = "Free cancellation up to 48 hours prior to check-in.",
                IsInstantBookable = true,
                Status = "Approved",
                IsPublished = true,
                IsFeatured = true,
                AmenitiesJson = JsonSerializer.Serialize(new[] { "Naturalist Guides", "Birdwatching Deck", "Breakfast Included", "Free Parking", "Forest View", "Hot Water", "WiFi" })
            };
            await db.Properties.AddAsync(p);

            await db.PropertyImages.AddRangeAsync(
                new PropertyImage { Id = Guid.NewGuid(), PropertyId = p.Id, ImageUrl = "https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&w=1200&q=80", Caption = "Timber forest lodge nestled in dense teak canopy", IsPrimary = true, DisplayOrder = 1 },
                new PropertyImage { Id = Guid.NewGuid(), PropertyId = p.Id, ImageUrl = "https://images.unsplash.com/photo-1590490360182-c33d57733427?auto=format&fit=crop&w=1200&q=80", Caption = "Warm handcrafted wooden bedroom", IsPrimary = false, DisplayOrder = 2 },
                new PropertyImage { Id = Guid.NewGuid(), PropertyId = p.Id, ImageUrl = "https://images.unsplash.com/photo-1448375240586-882707db888b?auto=format&fit=crop&w=1200&q=80", Caption = "Canopy bird observation deck", IsPrimary = false, DisplayOrder = 3 }
            );

            await db.AccommodationUnits.AddRangeAsync(
                new AccommodationUnit { Id = Guid.NewGuid(), PropertyId = p.Id, Name = "Canopy Hornbill Suite", UnitType = "ExclusiveUnit", MaxGuests = 2, BedConfiguration = "1 King Bed", BaseNightlyRate = 3800.00m, TotalUnits = 3, AmenitiesJson = JsonSerializer.Serialize(new[] { "Balcony", "Birding Telescope", "Hot Water", "Breakfast Included" }), IsActive = true },
                new AccommodationUnit { Id = Guid.NewGuid(), PropertyId = p.Id, Name = "Teak Haven Family Room", UnitType = "ExclusiveUnit", MaxGuests = 4, BedConfiguration = "1 King Bed + 2 Twin Beds", BaseNightlyRate = 5400.00m, TotalUnits = 2, AmenitiesJson = JsonSerializer.Serialize(new[] { "Forest View", "Spacious Verandah", "Attached Bath", "Guide Included" }), IsActive = true }
            );
        }

        // 3. Bison River Safari Resort & Cottages
        if (!await db.Properties.AnyAsync(p => p.Slug == "bison-river-safari-resort-dandeli"))
        {
            var p = new Property
            {
                Id = Guid.NewGuid(),
                OrganizationId = org2.Id,
                DestinationId = destDandeli.Id,
                CategoryId = catResort?.Id ?? destDandeli.Id,
                Name = "Bison River Safari Resort & Cottages (Demonstration)",
                Slug = "bison-river-safari-resort-dandeli",
                Tagline = "Luxury riverside cottages overlooking wildlife drinking corridors along the Kali.",
                Description = "Bordering the Dandeli Wildlife Sanctuary, Bison River Safari Resort features riverside luxury cottages where wild deer, giant squirrels, and Indian bison frequently come to drink. Daily open-top safari jeeps depart directly from the resort for deep jungle game drives into the Anshi Tiger Reserve.",
                AddressLine = "Alnavar-Dandeli Road, Near Wildlife Range Office, Dandeli 581325",
                Latitude = 15.2280m,
                Longitude = 74.6450m,
                CheckInTime = "14:00",
                CheckOutTime = "11:00",
                HouseRules = "Safari bookings require photo identification. Swimming pool open from 7 AM to 7 PM.",
                CancellationPolicy = "Free cancellation up to 7 days before check-in.",
                IsInstantBookable = true,
                Status = "Approved",
                IsPublished = true,
                IsFeatured = true,
                AmenitiesJson = JsonSerializer.Serialize(new[] { "Wildlife Safari", "Swimming Pool", "River View", "Restaurant", "Air Conditioning", "Campfire", "WiFi" })
            };
            await db.Properties.AddAsync(p);

            await db.PropertyImages.AddRangeAsync(
                new PropertyImage { Id = Guid.NewGuid(), PropertyId = p.Id, ImageUrl = "https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=1200&q=80", Caption = "Luxury riverfront resort with manicured gardens", IsPrimary = true, DisplayOrder = 1 },
                new PropertyImage { Id = Guid.NewGuid(), PropertyId = p.Id, ImageUrl = "https://images.unsplash.com/photo-1618773928121-c32242e63f39?auto=format&fit=crop&w=1200&q=80", Caption = "Elegant panoramic suite with private river balcony", IsPrimary = false, DisplayOrder = 2 },
                new PropertyImage { Id = Guid.NewGuid(), PropertyId = p.Id, ImageUrl = "https://images.unsplash.com/photo-1473448912268-2022ce9509d8?auto=format&fit=crop&w=1200&q=80", Caption = "Open-top 4x4 safari starting point at sunrise", IsPrimary = false, DisplayOrder = 3 }
            );

            await db.AccommodationUnits.AddRangeAsync(
                new AccommodationUnit { Id = Guid.NewGuid(), PropertyId = p.Id, Name = "River Safari Cottage", UnitType = "ExclusiveUnit", MaxGuests = 3, BedConfiguration = "1 King Bed + 1 Single Bed", BaseNightlyRate = 5600.00m, TotalUnits = 4, AmenitiesJson = JsonSerializer.Serialize(new[] { "River View", "AC", "Bathtub", "Mini Bar", "Buffet Breakfast" }), IsActive = true },
                new AccommodationUnit { Id = Guid.NewGuid(), PropertyId = p.Id, Name = "Wilderness Pool Villa", UnitType = "ExclusiveUnit", MaxGuests = 4, BedConfiguration = "2 King Beds", BaseNightlyRate = 8200.00m, TotalUnits = 2, AmenitiesJson = JsonSerializer.Serialize(new[] { "Private Plunge Pool", "Living Area", "Safari Included", "All Meals" }), IsActive = true }
            );
        }

        // 4. Shiroli Peak Panorama Homestay
        if (!await db.Properties.AnyAsync(p => p.Slug == "shiroli-peak-panorama-homestay-dandeli"))
        {
            var p = new Property
            {
                Id = Guid.NewGuid(),
                OrganizationId = org1.Id,
                DestinationId = destDandeli.Id,
                CategoryId = catHomestay?.Id ?? destDandeli.Id,
                Name = "Shiroli Peak Panorama Homestay (Demonstration)",
                Slug = "shiroli-peak-panorama-homestay-dandeli",
                Tagline = "Hilltop plantation homestay offering endless sunset vistas across the misty Sahyadri valleys.",
                Description = "Perched on the upper ridges approaching Shiroli Peak—the highest vantage point in Uttara Kannada—this family homestay offers staggering 360-degree views of dense jungle hills. Guests enjoy authentic home-cooked Malnad meals, fresh coffee from the host's private bushes, and sunset bonfires watching golden skies turn into starry heavens.",
                AddressLine = "Shiroli Peak Approach, Dandeli Rural, Karnataka 581325",
                Latitude = 15.2100m,
                Longitude = 74.5900m,
                CheckInTime = "13:00",
                CheckOutTime = "11:00",
                HouseRules = "Traditional vegetarian and Malnad poultry dishes prepared with home ingredients. Quiet hours after 10 PM.",
                CancellationPolicy = "Free cancellation up to 48 hours before check-in.",
                IsInstantBookable = true,
                Status = "Approved",
                IsPublished = true,
                IsFeatured = true,
                AmenitiesJson = JsonSerializer.Serialize(new[] { "Homecooked Meals", "Mountain View", "Campfire", "Guided Trek", "Hot Water", "Free Parking", "WiFi" })
            };
            await db.Properties.AddAsync(p);

            await db.PropertyImages.AddRangeAsync(
                new PropertyImage { Id = Guid.NewGuid(), PropertyId = p.Id, ImageUrl = "https://images.unsplash.com/photo-1510798831971-661eb04b3739?auto=format&fit=crop&w=1200&q=80", Caption = "Hilltop homestay courtyard overlooking the Sahyadri mountains", IsPrimary = true, DisplayOrder = 1 },
                new PropertyImage { Id = Guid.NewGuid(), PropertyId = p.Id, ImageUrl = "https://images.unsplash.com/photo-1595526114035-0d45ed16cfbf?auto=format&fit=crop&w=1200&q=80", Caption = "Cozy guest room with wooden rafters and mountain breeze", IsPrimary = false, DisplayOrder = 2 },
                new PropertyImage { Id = Guid.NewGuid(), PropertyId = p.Id, ImageUrl = "https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=1200&q=80", Caption = "Golden sunset over the Western Ghats from the homestay deck", IsPrimary = false, DisplayOrder = 3 }
            );

            await db.AccommodationUnits.AddRangeAsync(
                new AccommodationUnit { Id = Guid.NewGuid(), PropertyId = p.Id, Name = "Sunset Vista Room", UnitType = "ExclusiveUnit", MaxGuests = 3, BedConfiguration = "1 Queen Bed + 1 Single Bed", BaseNightlyRate = 2500.00m, TotalUnits = 3, AmenitiesJson = JsonSerializer.Serialize(new[] { "Valley View", "Attached Bath", "Hot Shower", "Breakfast Included" }), IsActive = true },
                new AccommodationUnit { Id = Guid.NewGuid(), PropertyId = p.Id, Name = "Sahyadri Family Suite", UnitType = "ExclusiveUnit", MaxGuests = 5, BedConfiguration = "2 Queen Beds + 1 Single Bed", BaseNightlyRate = 3800.00m, TotalUnits = 1, AmenitiesJson = JsonSerializer.Serialize(new[] { "Panoramic Deck", "Private Bath", "Hot Water", "All Meals Available" }), IsActive = true }
            );
        }

        // 5. Kulgi Forest Canopy Camp & Tents
        if (!await db.Properties.AnyAsync(p => p.Slug == "kulgi-forest-canopy-camp-dandeli"))
        {
            var p = new Property
            {
                Id = Guid.NewGuid(),
                OrganizationId = org2.Id,
                DestinationId = destDandeli.Id,
                CategoryId = catCamps?.Id ?? destDandeli.Id,
                Name = "Kulgi Forest Canopy Camp & Tents (Demonstration)",
                Slug = "kulgi-forest-canopy-camp-dandeli",
                Tagline = "Authentic forest department border glamping under century-old teak trees.",
                Description = "Located adjacent to the iconic Kulgi Nature Camp and Dandeli's Nature Interpretation Center, this eco-glamping retreat offers large weatherproof Swiss tents on elevated teakwood platforms. Wake up to dawn chorus birds, take guided walks to the nearby geological museum and herb garden, and savor outdoor tandoor dinners by the campfire.",
                AddressLine = "Kulgi Nature Camp Road, Dandeli Reserve, 581325",
                Latitude = 15.1750m,
                Longitude = 74.6300m,
                CheckInTime = "14:00",
                CheckOutTime = "11:00",
                HouseRules = "Zero plastic litter policy. Campfires in designated stone fire rings only. Nature trail rules apply.",
                CancellationPolicy = "Free cancellation up to 48 hours before arrival.",
                IsInstantBookable = true,
                Status = "Approved",
                IsPublished = true,
                IsFeatured = false,
                AmenitiesJson = JsonSerializer.Serialize(new[] { "Attached Washrooms", "Nature Trails", "Campfire", "BBQ Facility", "Forest View", "Solar Hot Water", "Free Parking" })
            };
            await db.Properties.AddAsync(p);

            await db.PropertyImages.AddRangeAsync(
                new PropertyImage { Id = Guid.NewGuid(), PropertyId = p.Id, ImageUrl = "https://images.unsplash.com/photo-1504280390367-361c6d9f38f4?auto=format&fit=crop&w=1200&q=80", Caption = "Luxury Swiss tents surrounded by mature teak forest", IsPrimary = true, DisplayOrder = 1 },
                new PropertyImage { Id = Guid.NewGuid(), PropertyId = p.Id, ImageUrl = "https://images.unsplash.com/photo-1523987355523-c7b5b0dd90a7?auto=format&fit=crop&w=1200&q=80", Caption = "Evening campfire circle with acoustic music", IsPrimary = false, DisplayOrder = 2 },
                new PropertyImage { Id = Guid.NewGuid(), PropertyId = p.Id, ImageUrl = "https://images.unsplash.com/photo-1518780664697-55e3ad937233?auto=format&fit=crop&w=1200&q=80", Caption = "Lush green Kulgi nature trail steps from camp", IsPrimary = false, DisplayOrder = 3 }
            );

            await db.AccommodationUnits.AddRangeAsync(
                new AccommodationUnit { Id = Guid.NewGuid(), PropertyId = p.Id, Name = "Teak Canopy Swiss Tent", UnitType = "ExclusiveUnit", MaxGuests = 2, BedConfiguration = "1 Queen Bed", BaseNightlyRate = 3200.00m, TotalUnits = 4, AmenitiesJson = JsonSerializer.Serialize(new[] { "Attached Bath", "Solar Hot Water", "Campfire Access", "Breakfast & BBQ" }), IsActive = true },
                new AccommodationUnit { Id = Guid.NewGuid(), PropertyId = p.Id, Name = "Jungle Safari Dorm Tent", UnitType = "ExclusiveUnit", MaxGuests = 4, BedConfiguration = "2 Bunk Beds", BaseNightlyRate = 4500.00m, TotalUnits = 2, AmenitiesJson = JsonSerializer.Serialize(new[] { "En-suite Bath", "Individual Lockers", "Hot Shower", "Guided Walk" }), IsActive = true }
            );
        }

        // 6. Moulangi River Echo Eco-Cottages
        if (!await db.Properties.AnyAsync(p => p.Slug == "moulangi-river-echo-cottages-dandeli"))
        {
            var p = new Property
            {
                Id = Guid.NewGuid(),
                OrganizationId = org1.Id,
                DestinationId = destDandeli.Id,
                CategoryId = catCottage?.Id ?? destDandeli.Id,
                Name = "Moulangi River Echo Eco-Cottages (Demonstration)",
                Slug = "moulangi-river-echo-cottages-dandeli",
                Tagline = "Peaceful bamboo-shaded cottages beside steep granite cliffs and crystal river eddies.",
                Description = "Nestled alongside the famous Moulangi Eco Park where dramatic limestone and granite outcrops create quiet, deep natural swimming pools along the Kali River. Featuring rustic timber and stone cottages surrounded by bamboo thickets, private kayak launches, and secluded hammocks listening to the echo of the river.",
                AddressLine = "Moulangi Eco Park Belt, Dandeli, Karnataka 581325",
                Latitude = 15.2600m,
                Longitude = 74.6050m,
                CheckInTime = "13:30",
                CheckOutTime = "11:00",
                HouseRules = "Lifejackets provided and required for deep river pools. Eco-friendly soaps only in outdoor showers.",
                CancellationPolicy = "Free cancellation up to 48 hours prior to check-in.",
                IsInstantBookable = true,
                Status = "Approved",
                IsPublished = true,
                IsFeatured = true,
                AmenitiesJson = JsonSerializer.Serialize(new[] { "River Access", "Kayak Rental", "Private Balcony", "Campfire", "Breakfast Included", "Free Parking", "Hot Water" })
            };
            await db.Properties.AddAsync(p);

            await db.PropertyImages.AddRangeAsync(
                new PropertyImage { Id = Guid.NewGuid(), PropertyId = p.Id, ImageUrl = "https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?auto=format&fit=crop&w=1200&q=80", Caption = "Timber cottage shaded by towering bamboo clusters", IsPrimary = true, DisplayOrder = 1 },
                new PropertyImage { Id = Guid.NewGuid(), PropertyId = p.Id, ImageUrl = "https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&w=1200&q=80", Caption = "Wood-paneled room looking out to the river", IsPrimary = false, DisplayOrder = 2 },
                new PropertyImage { Id = Guid.NewGuid(), PropertyId = p.Id, ImageUrl = "https://images.unsplash.com/photo-1544644181-1484b3fdfc62?auto=format&fit=crop&w=1200&q=80", Caption = "Natural stone swimming pool on the Kali River", IsPrimary = false, DisplayOrder = 3 }
            );

            await db.AccommodationUnits.AddRangeAsync(
                new AccommodationUnit { Id = Guid.NewGuid(), PropertyId = p.Id, Name = "Bamboo Grove Cottage", UnitType = "ExclusiveUnit", MaxGuests = 3, BedConfiguration = "1 King Bed + 1 Single Bed", BaseNightlyRate = 4000.00m, TotalUnits = 3, AmenitiesJson = JsonSerializer.Serialize(new[] { "River View", "Private Porch", "Hot Water", "Breakfast Included" }), IsActive = true },
                new AccommodationUnit { Id = Guid.NewGuid(), PropertyId = p.Id, Name = "Granite Cliff Chalet", UnitType = "ExclusiveUnit", MaxGuests = 4, BedConfiguration = "2 Queen Beds", BaseNightlyRate = 5200.00m, TotalUnits = 2, AmenitiesJson = JsonSerializer.Serialize(new[] { "Cliff Panorama", "Balcony", "Kayak Included", "Hot Shower" }), IsActive = true }
            );
        }

        // 7. Kavala Ancient Caves Heritage Homestay
        if (!await db.Properties.AnyAsync(p => p.Slug == "kavala-caves-heritage-homestay-dandeli"))
        {
            var p = new Property
            {
                Id = Guid.NewGuid(),
                OrganizationId = org1.Id,
                DestinationId = destDandeli.Id,
                CategoryId = catHomestay?.Id ?? destDandeli.Id,
                Name = "Kavala Ancient Caves Heritage Homestay (Demonstration)",
                Slug = "kavala-caves-heritage-homestay-dandeli",
                Tagline = "Traditional village farmstay at the threshold of the mysterious subterranean Kavala limestone caves.",
                Description = "Resting in a quiet agrarian hamlet near the trailhead to the ancient Kavala limestone caves in Dandeli. Run by a local farmer family who have guided cave pilgrims for three generations. Guests experience home-cooked ragi mudde, organic honey, and guided dawn treks down the 375 steps to the subterranean stalagmite formations.",
                AddressLine = "Kavala Caves Trail, Ambikanagar Road, Dandeli 581325",
                Latitude = 15.1200m,
                Longitude = 74.5700m,
                CheckInTime = "12:30",
                CheckOutTime = "11:00",
                HouseRules = "Traditional Malnad vegetarian home cooking. Flashlights and cave walking sticks provided by the family.",
                CancellationPolicy = "Free cancellation up to 48 hours before check-in.",
                IsInstantBookable = true,
                Status = "Approved",
                IsPublished = true,
                IsFeatured = false,
                AmenitiesJson = JsonSerializer.Serialize(new[] { "Homecooked Meals", "Cave Trekking Guide", "Campfire", "Hot Water", "Free Parking", "Nature Trails" })
            };
            await db.Properties.AddAsync(p);

            await db.PropertyImages.AddRangeAsync(
                new PropertyImage { Id = Guid.NewGuid(), PropertyId = p.Id, ImageUrl = "https://images.unsplash.com/photo-1587061949409-02df41d5e562?auto=format&fit=crop&w=1200&q=80", Caption = "Traditional terracotta courtyard farmhouse", IsPrimary = true, DisplayOrder = 1 },
                new PropertyImage { Id = Guid.NewGuid(), PropertyId = p.Id, ImageUrl = "https://images.unsplash.com/photo-1590490360182-c33d57733427?auto=format&fit=crop&w=1200&q=80", Caption = "Spotless rural room with handcrafted wood furnishings", IsPrimary = false, DisplayOrder = 2 },
                new PropertyImage { Id = Guid.NewGuid(), PropertyId = p.Id, ImageUrl = "https://images.unsplash.com/photo-1473448912268-2022ce9509d8?auto=format&fit=crop&w=1200&q=80", Caption = "Ancient limestone cave forest path", IsPrimary = false, DisplayOrder = 3 }
            );

            await db.AccommodationUnits.AddRangeAsync(
                new AccommodationUnit { Id = Guid.NewGuid(), PropertyId = p.Id, Name = "Pilgrim Courtyard Room", UnitType = "ExclusiveUnit", MaxGuests = 2, BedConfiguration = "1 Queen Bed", BaseNightlyRate = 2300.00m, TotalUnits = 2, AmenitiesJson = JsonSerializer.Serialize(new[] { "Courtyard View", "Attached Bath", "Hot Water", "Breakfast Included" }), IsActive = true },
                new AccommodationUnit { Id = Guid.NewGuid(), PropertyId = p.Id, Name = "Heritage Farm Attic", UnitType = "ExclusiveUnit", MaxGuests = 4, BedConfiguration = "1 King Bed + 2 Mattresses", BaseNightlyRate = 3500.00m, TotalUnits = 1, AmenitiesJson = JsonSerializer.Serialize(new[] { "Farm View", "Attached Bath", "Hot Water", "All Meals Included" }), IsActive = true }
            );
        }

        // 8. Crocodile Sanctuary Waterfront Retreat
        if (!await db.Properties.AnyAsync(p => p.Slug == "crocodile-sanctuary-waterfront-dandeli"))
        {
            var p = new Property
            {
                Id = Guid.NewGuid(),
                OrganizationId = org2.Id,
                DestinationId = destDandeli.Id,
                CategoryId = catNatureStay?.Id ?? destDandeli.Id,
                Name = "Crocodile Sanctuary Waterfront Retreat (Demonstration)",
                Slug = "crocodile-sanctuary-waterfront-dandeli",
                Tagline = "Eco-retreat overlooking the tranquil Kali waters where mugger crocodiles bask in the morning sun.",
                Description = "Set adjacent to the famous Dandeli Crocodile Park along a wide, gentle bend of the Kali River. Guests can safely observe wild mugger crocodiles basking on sandy river islands from private elevated viewing decks, enjoy sunset coracle boat rides with trained marshals, and dine under open stars.",
                AddressLine = "Near Crocodile Park, Kali Riverbank, Dandeli 581325",
                Latitude = 15.2510m,
                Longitude = 74.6180m,
                CheckInTime = "14:00",
                CheckOutTime = "11:00",
                HouseRules = "Crocodile viewing permitted only from designated raised decks. Strictly no swimming in sanctuary marsh zones.",
                CancellationPolicy = "Free cancellation up to 48 hours prior to arrival.",
                IsInstantBookable = true,
                Status = "Approved",
                IsPublished = true,
                IsFeatured = true,
                AmenitiesJson = JsonSerializer.Serialize(new[] { "River View", "Birdwatching Deck", "Swimming Pool", "Restaurant", "WiFi", "Air Conditioning", "Free Parking" })
            };
            await db.Properties.AddAsync(p);

            await db.PropertyImages.AddRangeAsync(
                new PropertyImage { Id = Guid.NewGuid(), PropertyId = p.Id, ImageUrl = "https://images.unsplash.com/photo-1540541338287-41700207dee6?auto=format&fit=crop&w=1200&q=80", Caption = "Waterfront retreat and pool facing the tranquil river stretch", IsPrimary = true, DisplayOrder = 1 },
                new PropertyImage { Id = Guid.NewGuid(), PropertyId = p.Id, ImageUrl = "https://images.unsplash.com/photo-1618773928121-c32242e63f39?auto=format&fit=crop&w=1200&q=80", Caption = "Spacious bedroom with panoramic glass doors", IsPrimary = false, DisplayOrder = 2 },
                new PropertyImage { Id = Guid.NewGuid(), PropertyId = p.Id, ImageUrl = "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1200&q=80", Caption = "Elevated wooden river watch deck", IsPrimary = false, DisplayOrder = 3 }
            );

            await db.AccommodationUnits.AddRangeAsync(
                new AccommodationUnit { Id = Guid.NewGuid(), PropertyId = p.Id, Name = "River Watch Suite", UnitType = "ExclusiveUnit", MaxGuests = 3, BedConfiguration = "1 King Bed + 1 Single Bed", BaseNightlyRate = 4800.00m, TotalUnits = 3, AmenitiesJson = JsonSerializer.Serialize(new[] { "River View", "AC", "Balcony", "Breakfast Included" }), IsActive = true },
                new AccommodationUnit { Id = Guid.NewGuid(), PropertyId = p.Id, Name = "Marsh View Villa", UnitType = "ExclusiveUnit", MaxGuests = 4, BedConfiguration = "2 King Beds", BaseNightlyRate = 6800.00m, TotalUnits = 2, AmenitiesJson = JsonSerializer.Serialize(new[] { "Private Verandah", "AC", "Bathtub", "All Meals Included" }), IsActive = true }
            );
        }

        // 9. Teak Heritage Plantation Homestay
        if (!await db.Properties.AnyAsync(p => p.Slug == "teak-heritage-plantation-homestay-dandeli"))
        {
            var p = new Property
            {
                Id = Guid.NewGuid(),
                OrganizationId = org1.Id,
                DestinationId = destDandeli.Id,
                CategoryId = catHomestay?.Id ?? destDandeli.Id,
                Name = "Teak Heritage Plantation Homestay (Demonstration)",
                Slug = "teak-heritage-plantation-homestay-dandeli",
                Tagline = "Charming family-managed homestay nestled in vintage teak plantations with home-cooked Malnad delicacies.",
                Description = "A historic timber-merchant estate home located on the leafy outskirts of Dandeli. Built with solid aged Burma teak, featuring antique copper boilers, fragrant spice gardens with black pepper and cardamom, and authentic vegetarian and North Karnataka home-cooked cuisine prepared with ancestral warmth.",
                AddressLine = "Haliyal Road, Near Old Depot, Dandeli 581325",
                Latitude = 15.2390m,
                Longitude = 74.6350m,
                CheckInTime = "13:00",
                CheckOutTime = "11:00",
                HouseRules = "Traditional home environment. Quiet hours after 9:30 PM. Tea and coffee served on the main verandah.",
                CancellationPolicy = "Free cancellation up to 48 hours before check-in.",
                IsInstantBookable = true,
                Status = "Approved",
                IsPublished = true,
                IsFeatured = true,
                AmenitiesJson = JsonSerializer.Serialize(new[] { "Homecooked Meals", "Spice Tour", "Campfire", "Hot Water", "Free Parking", "WiFi" })
            };
            await db.Properties.AddAsync(p);

            await db.PropertyImages.AddRangeAsync(
                new PropertyImage { Id = Guid.NewGuid(), PropertyId = p.Id, ImageUrl = "https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=1200&q=80", Caption = "Vintage plantation bungalow shaded by historic teak trees", IsPrimary = true, DisplayOrder = 1 },
                new PropertyImage { Id = Guid.NewGuid(), PropertyId = p.Id, ImageUrl = "https://images.unsplash.com/photo-1595526114035-0d45ed16cfbf?auto=format&fit=crop&w=1200&q=80", Caption = "Polished teakwood bedroom with traditional brass accents", IsPrimary = false, DisplayOrder = 2 },
                new PropertyImage { Id = Guid.NewGuid(), PropertyId = p.Id, ImageUrl = "https://images.unsplash.com/photo-1544644181-1484b3fdfc62?auto=format&fit=crop&w=1200&q=80", Caption = "Pepper vines and spice garden trail", IsPrimary = false, DisplayOrder = 3 }
            );

            await db.AccommodationUnits.AddRangeAsync(
                new AccommodationUnit { Id = Guid.NewGuid(), PropertyId = p.Id, Name = "Vintage Teak Room", UnitType = "ExclusiveUnit", MaxGuests = 3, BedConfiguration = "1 Queen Bed + 1 Rollaway", BaseNightlyRate = 2600.00m, TotalUnits = 3, AmenitiesJson = JsonSerializer.Serialize(new[] { "Garden View", "Attached Bath", "Hot Water", "Breakfast Included" }), IsActive = true },
                new AccommodationUnit { Id = Guid.NewGuid(), PropertyId = p.Id, Name = "Planter's Verandah Cottage", UnitType = "ExclusiveUnit", MaxGuests = 4, BedConfiguration = "1 King Bed + 1 Twin Bed", BaseNightlyRate = 3900.00m, TotalUnits = 2, AmenitiesJson = JsonSerializer.Serialize(new[] { "Private Verandah", "Attached Bath", "Hot Water", "All Meals Available" }), IsActive = true }
            );
        }

        // 10. Kali Adventure Jungle Camp & Glamping
        if (!await db.Properties.AnyAsync(p => p.Slug == "kali-adventure-jungle-camp-dandeli"))
        {
            var p = new Property
            {
                Id = Guid.NewGuid(),
                OrganizationId = org2.Id,
                DestinationId = destDandeli.Id,
                CategoryId = catCamps?.Id ?? destDandeli.Id,
                Name = "Kali Adventure Jungle Camp & Glamping (Demonstration)",
                Slug = "kali-adventure-jungle-camp-dandeli",
                Tagline = "Action-packed riverfront safari camp with ziplines across Kali waters, coracles, and night bonfires.",
                Description = "A premier adventure camp on the banks of the Kali River in Dandeli. Offering thrilling river crossings, ziplining over rushing water, water roller zorbing, and morning coracle rides, followed by comfortable weather-sealed bell tents with real spring mattresses and electric power.",
                AddressLine = "Badgund Village, Near Kali River, Dandeli 581325",
                Latitude = 15.2750m,
                Longitude = 74.5950m,
                CheckInTime = "14:00",
                CheckOutTime = "11:00",
                HouseRules = "Safety briefings mandatory before all aerial and water adventure activities. Bonfire curfew at 11 PM.",
                CancellationPolicy = "Free cancellation up to 48 hours prior to arrival.",
                IsInstantBookable = true,
                Status = "Approved",
                IsPublished = true,
                IsFeatured = true,
                AmenitiesJson = JsonSerializer.Serialize(new[] { "Coracle Rides", "Zipline Access", "Campfire", "BBQ Facility", "Attached Washrooms", "Nature Trails", "Free Parking" })
            };
            await db.Properties.AddAsync(p);

            await db.PropertyImages.AddRangeAsync(
                new PropertyImage { Id = Guid.NewGuid(), PropertyId = p.Id, ImageUrl = "https://images.unsplash.com/photo-1504280390367-361c6d9f38f4?auto=format&fit=crop&w=1200&q=80", Caption = "Adventure safari camp on the banks of the Kali River", IsPrimary = true, DisplayOrder = 1 },
                new PropertyImage { Id = Guid.NewGuid(), PropertyId = p.Id, ImageUrl = "https://images.unsplash.com/photo-1523987355523-c7b5b0dd90a7?auto=format&fit=crop&w=1200&q=80", Caption = "Night campfire by the water with acoustic music", IsPrimary = false, DisplayOrder = 2 },
                new PropertyImage { Id = Guid.NewGuid(), PropertyId = p.Id, ImageUrl = "https://images.unsplash.com/photo-1510312305653-8ed496efae75?auto=format&fit=crop&w=1200&q=80", Caption = "Glamping bell tent interior with comfortable bedding", IsPrimary = false, DisplayOrder = 3 }
            );

            await db.AccommodationUnits.AddRangeAsync(
                new AccommodationUnit { Id = Guid.NewGuid(), PropertyId = p.Id, Name = "Adventure Safari Tent", UnitType = "ExclusiveUnit", MaxGuests = 2, BedConfiguration = "1 Queen Bed", BaseNightlyRate = 3100.00m, TotalUnits = 5, AmenitiesJson = JsonSerializer.Serialize(new[] { "River View", "Attached Bathroom", "Fan", "Breakfast & Activity Pass" }), IsActive = true },
                new AccommodationUnit { Id = Guid.NewGuid(), PropertyId = p.Id, Name = "Group Riverside Dome", UnitType = "ExclusiveUnit", MaxGuests = 4, BedConfiguration = "2 Queen Beds", BaseNightlyRate = 4600.00m, TotalUnits = 3, AmenitiesJson = JsonSerializer.Serialize(new[] { "Attached Bath", "Private Deck", "Campfire Access", "Dinner Included" }), IsActive = true }
            );
        }

        var raftingProp = await db.Properties.Include(p => p.Images).FirstOrDefaultAsync(p => p.Slug == "kali-rapid-view-rafting-resort-dandeli");
        if (raftingProp != null)
        {
            var primaryImg = raftingProp.Images.FirstOrDefault(i => i.IsPrimary);
            if (primaryImg != null)
            {
                primaryImg.ImageUrl = "https://images.unsplash.com/photo-1530866495561-507c9faab2ed?auto=format&fit=crop&w=1200&q=80";
                primaryImg.Caption = "White water river rafting adventure on the Kali River rapids";
            }
        }

        // Update images for existing seeded properties
        var kurumgadProp = await db.Properties.Include(p => p.Images).FirstOrDefaultAsync(p => p.Slug == "kurumgad-island-ocean-villa-karwar");
        if (kurumgadProp != null)
        {
            var primaryImg = kurumgadProp.Images.FirstOrDefault(i => i.IsPrimary);
            if (primaryImg != null)
            {
                primaryImg.ImageUrl = "https://images.unsplash.com/photo-1437622368342-7a3d73a34c8f?auto=format&fit=crop&w=1200&q=80";
                primaryImg.Caption = "Majestic sea turtle gliding in crystal azure waters of Kurumgad Tortoise Island";
            }
        }

        var baithkolProp = await db.Properties.Include(p => p.Images).FirstOrDefaultAsync(p => p.Slug == "baithkol-harbor-fishermen-homestay-karwar");
        if (baithkolProp != null)
        {
            var primaryImg = baithkolProp.Images.FirstOrDefault(i => i.IsPrimary);
            if (primaryImg != null && primaryImg.ImageUrl.Contains("photo-1544552866-d3ed42536cfd"))
            {
                primaryImg.ImageUrl = "https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=1200&q=80";
                primaryImg.Caption = "Baithkol colorful fishing trawlers and harbor bay";
            }
        }

        await db.SaveChangesAsync();
    }


    public static async Task SeedGokarnaStaysAsync(AavoraDbContext db)
    {
        var destGokarna = await db.Destinations.FirstOrDefaultAsync(d => d.Slug == "gokarna");
        if (destGokarna == null) return;

        var org1 = await db.Organizations.FirstOrDefaultAsync(o => o.Slug == "joida-riverbank-hospitality")
                   ?? await db.Organizations.FirstOrDefaultAsync();
        var org2 = await db.Organizations.FirstOrDefaultAsync(o => o.Slug == "kali-wilderness-escapes")
                   ?? org1;
        if (org1 == null) return;

        var catHomestay = await db.Categories.FirstOrDefaultAsync(c => c.Slug == "homestays");
        var catResort = await db.Categories.FirstOrDefaultAsync(c => c.Slug == "resorts");
        var catCottage = await db.Categories.FirstOrDefaultAsync(c => c.Slug == "cottages");
        var catNatureStay = await db.Categories.FirstOrDefaultAsync(c => c.Slug == "nature-stays");
        var catCamps = await db.Categories.FirstOrDefaultAsync(c => c.Slug == "camps-tents");
        var catLodge = await db.Categories.FirstOrDefaultAsync(c => c.Slug == "lodges");

        // 1. Om Beach Cliffside Ocean Villa & Yoga Sanctuary
        if (!await db.Properties.AnyAsync(p => p.Slug == "om-beach-cliffside-ocean-villa-gokarna"))
        {
            var p = new Property
            {
                Id = Guid.NewGuid(),
                OrganizationId = org2.Id,
                DestinationId = destGokarna.Id,
                CategoryId = catResort?.Id ?? destGokarna.Id,
                Name = "Om Beach Cliffside Ocean Villa & Yoga Sanctuary (Demonstration)",
                Slug = "om-beach-cliffside-ocean-villa-gokarna",
                Tagline = "Perched atop Om Beach cliffs with panoramic Arabian Sea views, infinity pool, and dawn dolphin watching.",
                Description = "Perched on the red laterite cliffs directly overlooking the iconic double-crescent Om Beach in Gokarna. Guests enjoy private cliffside access down to the sand, an ocean-facing infinity pool with spectacular Arabian Sea sunsets, morning dolphin spotting from private balconies, and open-air yoga shala sessions guided by certified masters.",
                AddressLine = "Om Beach Cliff, Gokarna, Uttara Kannada, Karnataka 581326",
                Latitude = 14.5180m,
                Longitude = 74.3180m,
                CheckInTime = "14:00",
                CheckOutTime = "11:00",
                HouseRules = "Infinity pool open 7 AM to 7:30 PM. Yoga sessions commence at 6:30 AM daily. Quiet hours after 10:30 PM.",
                CancellationPolicy = "Free cancellation up to 48 hours before check-in. 50% refund thereafter.",
                IsInstantBookable = true,
                Status = "Approved",
                IsPublished = true,
                IsFeatured = true,
                AmenitiesJson = JsonSerializer.Serialize(new[] { "Sea View", "Infinity Pool", "Dolphin Watching", "Sea Kayaking", "Yoga Shala", "Restaurant", "WiFi", "Air Conditioning", "Free Parking" })
            };
            await db.Properties.AddAsync(p);

            await db.PropertyImages.AddRangeAsync(
                new PropertyImage { Id = Guid.NewGuid(), PropertyId = p.Id, ImageUrl = "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1200&q=80", Caption = "Cliffside ocean villa overlooking turquoise Arabian Sea", IsPrimary = true, DisplayOrder = 1 },
                new PropertyImage { Id = Guid.NewGuid(), PropertyId = p.Id, ImageUrl = "https://images.unsplash.com/photo-1540541338287-41700207dee6?auto=format&fit=crop&w=1200&q=80", Caption = "Infinity pool facing breathtaking coastal sunset", IsPrimary = false, DisplayOrder = 2 },
                new PropertyImage { Id = Guid.NewGuid(), PropertyId = p.Id, ImageUrl = "https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&w=1200&q=80", Caption = "Luxury ocean-facing bedroom suite with private balcony", IsPrimary = false, DisplayOrder = 3 }
            );

            await db.AccommodationUnits.AddRangeAsync(
                new AccommodationUnit { Id = Guid.NewGuid(), PropertyId = p.Id, Name = "Ocean Cliff Villa", UnitType = "ExclusiveUnit", MaxGuests = 3, BedConfiguration = "1 King Bed + 1 Daybed", BaseNightlyRate = 6800.00m, TotalUnits = 3, AmenitiesJson = JsonSerializer.Serialize(new[] { "Panoramic Sea View", "Air Conditioning", "Bathtub", "Private Sundeck", "Breakfast Included" }), IsActive = true },
                new AccommodationUnit { Id = Guid.NewGuid(), PropertyId = p.Id, Name = "Arabian Sea Sunset Suite", UnitType = "ExclusiveUnit", MaxGuests = 4, BedConfiguration = "2 King Beds", BaseNightlyRate = 8900.00m, TotalUnits = 2, AmenitiesJson = JsonSerializer.Serialize(new[] { "Direct Cliff View", "Private Jacuzzi", "Mini Bar", "All Meals Included" }), IsActive = true }
            );
        }

        // 2. Kudle Beach Bohemian Surf Shack & Cottages
        if (!await db.Properties.AnyAsync(p => p.Slug == "kudle-beach-surf-shack-gokarna"))
        {
            var p = new Property
            {
                Id = Guid.NewGuid(),
                OrganizationId = org1.Id,
                DestinationId = destGokarna.Id,
                CategoryId = catCottage?.Id ?? destGokarna.Id,
                Name = "Kudle Beach Bohemian Surf Shack & Cottages (Demonstration)",
                Slug = "kudle-beach-surf-shack-gokarna",
                Tagline = "Steps away from Kudle's golden sands with beginner surfing, beachside yoga, and candlelit seafood dinners.",
                Description = "Nestled right on the golden sand dunes of Kudle Beach, this bohemian retreat features handcrafted wooden cottages with swaying palm hammocks. Offering certified beginner surf lessons, sunrise yoga, paddleboard rentals, and barefoot candlelit dinners serving freshly caught grilled Kingfish and coastal curries.",
                AddressLine = "Kudle Beach South Shore, Gokarna 581326",
                Latitude = 14.5290m,
                Longitude = 74.3150m,
                CheckInTime = "13:00",
                CheckOutTime = "11:00",
                HouseRules = "Barefoot beach vibe. Surfboard rentals and wax available at surf hut. Quiet hours after 10 PM.",
                CancellationPolicy = "Free cancellation up to 48 hours prior to check-in.",
                IsInstantBookable = true,
                Status = "Approved",
                IsPublished = true,
                IsFeatured = true,
                AmenitiesJson = JsonSerializer.Serialize(new[] { "Direct Beach Access", "Surf Lessons", "Beach Cafe", "Yoga Sessions", "Free Parking", "WiFi", "Hot Shower" })
            };
            await db.Properties.AddAsync(p);

            await db.PropertyImages.AddRangeAsync(
                new PropertyImage { Id = Guid.NewGuid(), PropertyId = p.Id, ImageUrl = "https://images.unsplash.com/photo-1510798831971-661eb04b3739?auto=format&fit=crop&w=1200&q=80", Caption = "Charming wooden beach cottage steps from waves", IsPrimary = true, DisplayOrder = 1 },
                new PropertyImage { Id = Guid.NewGuid(), PropertyId = p.Id, ImageUrl = "https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?auto=format&fit=crop&w=1200&q=80", Caption = "Open beachside verandah with hammocks and sea breeze", IsPrimary = false, DisplayOrder = 2 },
                new PropertyImage { Id = Guid.NewGuid(), PropertyId = p.Id, ImageUrl = "https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=1200&q=80", Caption = "Golden sunset over rolling Kudle waves", IsPrimary = false, DisplayOrder = 3 }
            );

            await db.AccommodationUnits.AddRangeAsync(
                new AccommodationUnit { Id = Guid.NewGuid(), PropertyId = p.Id, Name = "Beachfront Wooden Shack", UnitType = "ExclusiveUnit", MaxGuests = 2, BedConfiguration = "1 Queen Bed", BaseNightlyRate = 3800.00m, TotalUnits = 4, AmenitiesJson = JsonSerializer.Serialize(new[] { "Beach Access", "Fan", "Attached Shower", "Breakfast Included" }), IsActive = true },
                new AccommodationUnit { Id = Guid.NewGuid(), PropertyId = p.Id, Name = "Kudle Family Beach Chalet", UnitType = "ExclusiveUnit", MaxGuests = 4, BedConfiguration = "2 Queen Beds", BaseNightlyRate = 5200.00m, TotalUnits = 2, AmenitiesJson = JsonSerializer.Serialize(new[] { "Sea View", "Private Porch", "Hot Water", "Surfboard Included" }), IsActive = true }
            );
        }

        // 3. Paradise Beach Secluded Eco-Glamping & Tents
        if (!await db.Properties.AnyAsync(p => p.Slug == "paradise-beach-eco-glamping-gokarna"))
        {
            var p = new Property
            {
                Id = Guid.NewGuid(),
                OrganizationId = org2.Id,
                DestinationId = destGokarna.Id,
                CategoryId = catCamps?.Id ?? destGokarna.Id,
                Name = "Paradise Beach Secluded Eco-Glamping & Tents (Demonstration)",
                Slug = "paradise-beach-eco-glamping-gokarna",
                Tagline = "Boat-in only off-grid luxury beach tents nestled between coconut palms and untamed ocean rocks.",
                Description = "A pristine off-grid sanctuary accessible only via traditional fishing boat from Belekan Jetty or by coastal cliff trek. High-end safari bell tents nestled directly under coconut palm groves beside crystal clear sea coves, where you fall asleep to the rhythm of ocean waves and wake up with the entire beach to yourself.",
                AddressLine = "Paradise Beach, Accessible via Belekan Boat Jetty, Gokarna 581326",
                Latitude = 14.5020m,
                Longitude = 74.3310m,
                CheckInTime = "14:00",
                CheckOutTime = "11:00",
                HouseRules = "Complimentary roundtrip boat transfer included. Eco-sensitive zone: carry all non-biodegradable trash back.",
                CancellationPolicy = "Free cancellation up to 72 hours before arrival.",
                IsInstantBookable = true,
                Status = "Approved",
                IsPublished = true,
                IsFeatured = true,
                AmenitiesJson = JsonSerializer.Serialize(new[] { "Boat Transfer Included", "Snorkeling Gear", "Beach Campfire", "Fresh Seafood BBQ", "Solar Power", "Stargazing", "Nature Trails" })
            };
            await db.Properties.AddAsync(p);

            await db.PropertyImages.AddRangeAsync(
                new PropertyImage { Id = Guid.NewGuid(), PropertyId = p.Id, ImageUrl = "https://images.unsplash.com/photo-1504280390367-361c6d9f38f4?auto=format&fit=crop&w=1200&q=80", Caption = "Canvas glamping tents under swaying coconut palms", IsPrimary = true, DisplayOrder = 1 },
                new PropertyImage { Id = Guid.NewGuid(), PropertyId = p.Id, ImageUrl = "https://images.unsplash.com/photo-1523987355523-c7b5b0dd90a7?auto=format&fit=crop&w=1200&q=80", Caption = "Beach campfire under starlit coastal sky", IsPrimary = false, DisplayOrder = 2 },
                new PropertyImage { Id = Guid.NewGuid(), PropertyId = p.Id, ImageUrl = "https://images.unsplash.com/photo-1510312305653-8ed496efae75?auto=format&fit=crop&w=1200&q=80", Caption = "Comfortable beach tent interior with sea breeze", IsPrimary = false, DisplayOrder = 3 }
            );

            await db.AccommodationUnits.AddRangeAsync(
                new AccommodationUnit { Id = Guid.NewGuid(), PropertyId = p.Id, Name = "Ocean Breeze Safari Tent", UnitType = "ExclusiveUnit", MaxGuests = 2, BedConfiguration = "1 Queen Bed", BaseNightlyRate = 3500.00m, TotalUnits = 4, AmenitiesJson = JsonSerializer.Serialize(new[] { "Sea View", "Attached Bath", "Solar Lamp", "Breakfast & BBQ" }), IsActive = true },
                new AccommodationUnit { Id = Guid.NewGuid(), PropertyId = p.Id, Name = "Full Moon Beach Pod", UnitType = "ExclusiveUnit", MaxGuests = 4, BedConfiguration = "2 Queen Beds", BaseNightlyRate = 4800.00m, TotalUnits = 2, AmenitiesJson = JsonSerializer.Serialize(new[] { "Beachfront Deck", "Attached Bath", "Snorkeling Pass", "Dinner Included" }), IsActive = true }
            );
        }

        // 4. Nirvana Bioluminescent Beach Retreat
        if (!await db.Properties.AnyAsync(p => p.Slug == "nirvana-bioluminescent-beach-retreat-gokarna"))
        {
            var p = new Property
            {
                Id = Guid.NewGuid(),
                OrganizationId = org1.Id,
                DestinationId = destGokarna.Id,
                CategoryId = catNatureStay?.Id ?? destGokarna.Id,
                Name = "Nirvana Bioluminescent Beach Retreat (Demonstration)",
                Slug = "nirvana-bioluminescent-beach-retreat-gokarna",
                Tagline = "Long stretch of undisturbed white sands with midnight bioluminescent plankton walks and stargazing.",
                Description = "Set along the serene, uncrowded sands of Nirvana Beach across the Aghanashini river estuary from Gokarna. World-renowned for night-time blue bioluminescent waves during season, this eco-resort offers tranquil coastal cottages, guided night beach walks, and private bonfires under zero-light-pollution skies.",
                AddressLine = "Nirvana Beach Road, Kumta-Gokarna Coastal Belt, 581351",
                Latitude = 14.4750m,
                Longitude = 74.3520m,
                CheckInTime = "13:30",
                CheckOutTime = "11:00",
                HouseRules = "Guided bioluminescent night walks depart at 10 PM. No flashlights or flash photography during plankton viewing.",
                CancellationPolicy = "Free cancellation up to 48 hours before check-in.",
                IsInstantBookable = true,
                Status = "Approved",
                IsPublished = true,
                IsFeatured = true,
                AmenitiesJson = JsonSerializer.Serialize(new[] { "Direct Beach Access", "Bioluminescence Walk", "Campfire", "Seafood Dining", "Free Parking", "Hot Water", "WiFi" })
            };
            await db.Properties.AddAsync(p);

            await db.PropertyImages.AddRangeAsync(
                new PropertyImage { Id = Guid.NewGuid(), PropertyId = p.Id, ImageUrl = "https://images.unsplash.com/photo-1518780664697-55e3ad937233?auto=format&fit=crop&w=1200&q=80", Caption = "Beach retreat nestled in tropical coastal grove", IsPrimary = true, DisplayOrder = 1 },
                new PropertyImage { Id = Guid.NewGuid(), PropertyId = p.Id, ImageUrl = "https://images.unsplash.com/photo-1590490360182-c33d57733427?auto=format&fit=crop&w=1200&q=80", Caption = "Tranquil wooden bedroom with ocean sound", IsPrimary = false, DisplayOrder = 2 },
                new PropertyImage { Id = Guid.NewGuid(), PropertyId = p.Id, ImageUrl = "https://images.unsplash.com/photo-1473448912268-2022ce9509d8?auto=format&fit=crop&w=1200&q=80", Caption = "Pristine Nirvana sand beach stretching for miles", IsPrimary = false, DisplayOrder = 3 }
            );

            await db.AccommodationUnits.AddRangeAsync(
                new AccommodationUnit { Id = Guid.NewGuid(), PropertyId = p.Id, Name = "Bioluminescence Beach Suite", UnitType = "ExclusiveUnit", MaxGuests = 3, BedConfiguration = "1 King Bed + 1 Single Bed", BaseNightlyRate = 4200.00m, TotalUnits = 3, AmenitiesJson = JsonSerializer.Serialize(new[] { "Ocean Breeze", "Private Porch", "Hot Shower", "Breakfast Included" }), IsActive = true },
                new AccommodationUnit { Id = Guid.NewGuid(), PropertyId = p.Id, Name = "Coastal Palm Villa", UnitType = "ExclusiveUnit", MaxGuests = 5, BedConfiguration = "2 King Beds + 1 Daybed", BaseNightlyRate = 6000.00m, TotalUnits = 2, AmenitiesJson = JsonSerializer.Serialize(new[] { "Direct Beach Gate", "Air Conditioning", "En-suite Bath", "Night Walk Guide" }), IsActive = true }
            );
        }

        // 5. Half Moon Bay Private Timber Cottages
        if (!await db.Properties.AnyAsync(p => p.Slug == "half-moon-bay-timber-cottages-gokarna"))
        {
            var p = new Property
            {
                Id = Guid.NewGuid(),
                OrganizationId = org2.Id,
                DestinationId = destGokarna.Id,
                CategoryId = catCottage?.Id ?? destGokarna.Id,
                Name = "Half Moon Bay Private Timber Cottages (Demonstration)",
                Slug = "half-moon-bay-timber-cottages-gokarna",
                Tagline = "Tucked inside a private turquoise ocean cove accessible by scenic five-beach coastal cliff hike.",
                Description = "A hidden gem located right on the curve of Half Moon Beach, tucked between Om Beach and Paradise Beach. With private sea kayaks for paddling across emerald waters, cliff-jumping points into deep blue sea, and timber cottages crafted from sustainable wood with panoramic sunrise and sunset views.",
                AddressLine = "Half Moon Bay, Between Om & Paradise Beach, Gokarna 581326",
                Latitude = 14.5110m,
                Longitude = 74.3240m,
                CheckInTime = "13:00",
                CheckOutTime = "11:00",
                HouseRules = "Five-beach cliff trail hiking assistance available. Life vests mandatory for sea kayaking.",
                CancellationPolicy = "Free cancellation up to 48 hours prior to check-in.",
                IsInstantBookable = true,
                Status = "Approved",
                IsPublished = true,
                IsFeatured = true,
                AmenitiesJson = JsonSerializer.Serialize(new[] { "Sea View", "Sea Kayaking", "Private Balcony", "Breakfast Included", "Hiking Guide", "Beach Campfire", "Solar Hot Water" })
            };
            await db.Properties.AddAsync(p);

            await db.PropertyImages.AddRangeAsync(
                new PropertyImage { Id = Guid.NewGuid(), PropertyId = p.Id, ImageUrl = "https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?auto=format&fit=crop&w=1200&q=80", Caption = "Timber cottages overlooking secluded half-moon cove", IsPrimary = true, DisplayOrder = 1 },
                new PropertyImage { Id = Guid.NewGuid(), PropertyId = p.Id, ImageUrl = "https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=1200&q=80", Caption = "Sunset deck over turquoise water", IsPrimary = false, DisplayOrder = 2 },
                new PropertyImage { Id = Guid.NewGuid(), PropertyId = p.Id, ImageUrl = "https://images.unsplash.com/photo-1595526114035-0d45ed16cfbf?auto=format&fit=crop&w=1200&q=80", Caption = "Airy wood-finished bedroom with coastal breeze", IsPrimary = false, DisplayOrder = 3 }
            );

            await db.AccommodationUnits.AddRangeAsync(
                new AccommodationUnit { Id = Guid.NewGuid(), PropertyId = p.Id, Name = "Half Moon Cove Cottage", UnitType = "ExclusiveUnit", MaxGuests = 2, BedConfiguration = "1 Queen Bed", BaseNightlyRate = 4500.00m, TotalUnits = 3, AmenitiesJson = JsonSerializer.Serialize(new[] { "Cove View", "Private Balcony", "Hot Shower", "Breakfast Included" }), IsActive = true },
                new AccommodationUnit { Id = Guid.NewGuid(), PropertyId = p.Id, Name = "Cliffside Timber Cabin", UnitType = "ExclusiveUnit", MaxGuests = 4, BedConfiguration = "1 King Bed + 2 Single Mattresses", BaseNightlyRate = 5800.00m, TotalUnits = 2, AmenitiesJson = JsonSerializer.Serialize(new[] { "Panoramic Sea Deck", "Kayak Pass", "Hot Water", "All Meals" }), IsActive = true }
            );
        }

        // 6. Kotitirtha Sacred Lake Heritage Homestay
        if (!await db.Properties.AnyAsync(p => p.Slug == "kotitirtha-sacred-lake-homestay-gokarna"))
        {
            var p = new Property
            {
                Id = Guid.NewGuid(),
                OrganizationId = org1.Id,
                DestinationId = destGokarna.Id,
                CategoryId = catHomestay?.Id ?? destGokarna.Id,
                Name = "Kotitirtha Sacred Lake Heritage Homestay (Demonstration)",
                Slug = "kotitirtha-sacred-lake-homestay-gokarna",
                Tagline = "Centuries-old heritage agrahara homestay beside Kotitirtha holy lake and Mahabaleshwar Temple.",
                Description = "A pristine 120-year-old Brahmin agrahara home located right on the historic steps of Kotitirtha sacred lake in Gokarna town. Featuring traditional clay-tiled courtyards, brass oil lamps, morning temple bell chants, and authentic pure satvik Havyaka meals prepared by the host family.",
                AddressLine = "Car Street, Near Kotitirtha West Gate, Gokarna 581326",
                Latitude = 14.5420m,
                Longitude = 74.3190m,
                CheckInTime = "12:00",
                CheckOutTime = "11:00",
                HouseRules = "Strictly vegetarian satvik household. No alcohol or tobacco permitted on premises. Temple attire respected.",
                CancellationPolicy = "Free cancellation up to 24 hours before check-in.",
                IsInstantBookable = true,
                Status = "Approved",
                IsPublished = true,
                IsFeatured = true,
                AmenitiesJson = JsonSerializer.Serialize(new[] { "Pure Vegetarian Meals", "Temple Guide", "Hot Water", "Free Parking", "Traditional Courtyard", "WiFi" })
            };
            await db.Properties.AddAsync(p);

            await db.PropertyImages.AddRangeAsync(
                new PropertyImage { Id = Guid.NewGuid(), PropertyId = p.Id, ImageUrl = "https://images.unsplash.com/photo-1587061949409-02df41d5e562?auto=format&fit=crop&w=1200&q=80", Caption = "Heritage tiled agrahara house with courtyard", IsPrimary = true, DisplayOrder = 1 },
                new PropertyImage { Id = Guid.NewGuid(), PropertyId = p.Id, ImageUrl = "https://images.unsplash.com/photo-1590490360182-c33d57733427?auto=format&fit=crop&w=1200&q=80", Caption = "Spotless traditional room with handcrafted brass lamps", IsPrimary = false, DisplayOrder = 2 },
                new PropertyImage { Id = Guid.NewGuid(), PropertyId = p.Id, ImageUrl = "https://images.unsplash.com/photo-1448375240586-882707db888b?auto=format&fit=crop&w=1200&q=80", Caption = "Sacred lake reflections and quiet temple street", IsPrimary = false, DisplayOrder = 3 }
            );

            await db.AccommodationUnits.AddRangeAsync(
                new AccommodationUnit { Id = Guid.NewGuid(), PropertyId = p.Id, Name = "Agrahara Courtyard Room", UnitType = "ExclusiveUnit", MaxGuests = 2, BedConfiguration = "1 Queen Bed", BaseNightlyRate = 2200.00m, TotalUnits = 3, AmenitiesJson = JsonSerializer.Serialize(new[] { "Courtyard View", "Attached Bath", "Solar Hot Water", "Satvik Breakfast" }), IsActive = true },
                new AccommodationUnit { Id = Guid.NewGuid(), PropertyId = p.Id, Name = "Heritage Upper Floor Room", UnitType = "ExclusiveUnit", MaxGuests = 4, BedConfiguration = "2 Queen Beds", BaseNightlyRate = 3400.00m, TotalUnits = 2, AmenitiesJson = JsonSerializer.Serialize(new[] { "Lake View", "Attached Bath", "Hot Water", "Temple Darshan Assistance" }), IsActive = true }
            );
        }

        // 7. Main Beach Oceanfront Surf & Backpacker Lodge
        if (!await db.Properties.AnyAsync(p => p.Slug == "main-beach-oceanfront-surf-lodge-gokarna"))
        {
            var p = new Property
            {
                Id = Guid.NewGuid(),
                OrganizationId = org2.Id,
                DestinationId = destGokarna.Id,
                CategoryId = catLodge?.Id ?? destGokarna.Id,
                Name = "Main Beach Oceanfront Surf & Backpacker Lodge (Demonstration)",
                Slug = "main-beach-oceanfront-surf-lodge-gokarna",
                Tagline = "Energetic beachfront lodge with certified surf instruction, paddleboarding, and ocean sunset cafe.",
                Description = "Positioned right on Gokarna Main Beach where consistent gentle waves create Karnataka's premier beginner surf break. With on-site surf board rentals, stand-up paddleboarding tours up the Gangavali estuary, beach volleyball, and a rooftop sunset cafe serving fresh tropical smoothies.",
                AddressLine = "Main Beach Road, Near Gangaavali Estuary, Gokarna 581326",
                Latitude = 14.5490m,
                Longitude = 74.3120m,
                CheckInTime = "13:00",
                CheckOutTime = "11:00",
                HouseRules = "Surf instructors present on-site. Surfboards must be washed with freshwater after use.",
                CancellationPolicy = "Free cancellation up to 48 hours prior to check-in.",
                IsInstantBookable = true,
                Status = "Approved",
                IsPublished = true,
                IsFeatured = false,
                AmenitiesJson = JsonSerializer.Serialize(new[] { "Surf Board Rental", "Paddleboarding", "Direct Beach Access", "Beach Volleyball", "Restaurant", "WiFi", "Hot Shower", "Free Parking" })
            };
            await db.Properties.AddAsync(p);

            await db.PropertyImages.AddRangeAsync(
                new PropertyImage { Id = Guid.NewGuid(), PropertyId = p.Id, ImageUrl = "https://images.unsplash.com/photo-1571896349842-33c89424de2d?auto=format&fit=crop&w=1200&q=80", Caption = "Beachfront coastal lodge with sun terrace and ocean panorama", IsPrimary = true, DisplayOrder = 1 },
                new PropertyImage { Id = Guid.NewGuid(), PropertyId = p.Id, ImageUrl = "https://images.unsplash.com/photo-1618773928121-c32242e63f39?auto=format&fit=crop&w=1200&q=80", Caption = "Modern sunlit beach bedroom with sea breeze", IsPrimary = false, DisplayOrder = 2 },
                new PropertyImage { Id = Guid.NewGuid(), PropertyId = p.Id, ImageUrl = "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1200&q=80", Caption = "Surfboards on wide sandy shore at sunset", IsPrimary = false, DisplayOrder = 3 }
            );

            await db.AccommodationUnits.AddRangeAsync(
                new AccommodationUnit { Id = Guid.NewGuid(), PropertyId = p.Id, Name = "Surfer Private Studio", UnitType = "ExclusiveUnit", MaxGuests = 2, BedConfiguration = "1 Queen Bed", BaseNightlyRate = 2900.00m, TotalUnits = 4, AmenitiesJson = JsonSerializer.Serialize(new[] { "Direct Beach Gate", "Attached Bath", "WiFi", "Breakfast Included" }), IsActive = true },
                new AccommodationUnit { Id = Guid.NewGuid(), PropertyId = p.Id, Name = "Oceanfront Family Lodge", UnitType = "ExclusiveUnit", MaxGuests = 5, BedConfiguration = "2 Queen Beds + 1 Single Bed", BaseNightlyRate = 4600.00m, TotalUnits = 2, AmenitiesJson = JsonSerializer.Serialize(new[] { "Sea View Balcony", "Air Conditioning", "Hot Water", "Surf Lesson Discount" }), IsActive = true }
            );
        }

        // 8. Mirjan Estuary Coconut Grove Homestay
        if (!await db.Properties.AnyAsync(p => p.Slug == "mirjan-estuary-coconut-grove-homestay-gokarna"))
        {
            var p = new Property
            {
                Id = Guid.NewGuid(),
                OrganizationId = org1.Id,
                DestinationId = destGokarna.Id,
                CategoryId = catHomestay?.Id ?? destGokarna.Id,
                Name = "Mirjan Estuary Coconut Grove Homestay (Demonstration)",
                Slug = "mirjan-estuary-coconut-grove-homestay-gokarna",
                Tagline = "Peaceful family homestay in a breezy coconut orchard near historic Mirjan Fort and mangrove boat cruises.",
                Description = "A pastoral paradise located near the historic 16th-century laterite Mirjan Fort where the Aghanashini River opens into the sea. Surrounded by towering coconut palms, the homestay features traditional country boat rides through mangrove creeks, fresh coconut water on arrival, and authentic coastal fish thalis prepared with fresh coconut milk.",
                AddressLine = "Mirjan Fort Road, Aghanashini Riverbank, Gokarna Belt 581333",
                Latitude = 14.4920m,
                Longitude = 74.4190m,
                CheckInTime = "12:30",
                CheckOutTime = "11:00",
                HouseRules = "Mangrove boat cruises arranged at dawn and sunset. Traditional Konkani and coastal meals upon advance notice.",
                CancellationPolicy = "Free cancellation up to 48 hours before check-in.",
                IsInstantBookable = true,
                Status = "Approved",
                IsPublished = true,
                IsFeatured = true,
                AmenitiesJson = JsonSerializer.Serialize(new[] { "Homecooked Seafood Meals", "Mangrove Boat Cruise", "Fort Guided Walk", "Free Parking", "Hot Water", "WiFi", "Campfire" })
            };
            await db.Properties.AddAsync(p);

            await db.PropertyImages.AddRangeAsync(
                new PropertyImage { Id = Guid.NewGuid(), PropertyId = p.Id, ImageUrl = "https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=1200&q=80", Caption = "Traditional coastal plantation home in coconut grove", IsPrimary = true, DisplayOrder = 1 },
                new PropertyImage { Id = Guid.NewGuid(), PropertyId = p.Id, ImageUrl = "https://images.unsplash.com/photo-1595526114035-0d45ed16cfbf?auto=format&fit=crop&w=1200&q=80", Caption = "Airy bedroom with garden view and terracotta tiles", IsPrimary = false, DisplayOrder = 2 },
                new PropertyImage { Id = Guid.NewGuid(), PropertyId = p.Id, ImageUrl = "https://images.unsplash.com/photo-1544644181-1484b3fdfc62?auto=format&fit=crop&w=1200&q=80", Caption = "Aghanashini river estuary boat jetty with country boats", IsPrimary = false, DisplayOrder = 3 }
            );

            await db.AccommodationUnits.AddRangeAsync(
                new AccommodationUnit { Id = Guid.NewGuid(), PropertyId = p.Id, Name = "Coconut Orchard Room", UnitType = "ExclusiveUnit", MaxGuests = 3, BedConfiguration = "1 Queen Bed + 1 Single Bed", BaseNightlyRate = 2400.00m, TotalUnits = 3, AmenitiesJson = JsonSerializer.Serialize(new[] { "Garden View", "Attached Bath", "Hot Shower", "Breakfast Included" }), IsActive = true },
                new AccommodationUnit { Id = Guid.NewGuid(), PropertyId = p.Id, Name = "Planter's Estuary Suite", UnitType = "ExclusiveUnit", MaxGuests = 4, BedConfiguration = "2 Queen Beds", BaseNightlyRate = 3700.00m, TotalUnits = 2, AmenitiesJson = JsonSerializer.Serialize(new[] { "Verandah", "Attached Bath", "Hot Water", "Boat Cruise Discount" }), IsActive = true }
            );
        }

        // 9. Belekan Sunset Cove Eco-Resort & Scuba Villa
        if (!await db.Properties.AnyAsync(p => p.Slug == "belekan-sunset-cove-scuba-resort-gokarna"))
        {
            var p = new Property
            {
                Id = Guid.NewGuid(),
                OrganizationId = org2.Id,
                DestinationId = destGokarna.Id,
                CategoryId = catResort?.Id ?? destGokarna.Id,
                Name = "Belekan Sunset Cove Eco-Resort & Scuba Villa (Demonstration)",
                Slug = "belekan-sunset-cove-scuba-resort-gokarna",
                Tagline = "Exclusive cove resort with PADI certified scuba diving excursions, ocean snorkeling, and sunset seafood grill.",
                Description = "Overlooking the tranquil turquoise waters of Belekan Beach near the Tadadi marine harbor. This premium marine resort offers daily speed-boat scuba diving expeditions to nearby coastal coral patches and Netrani Island, guided sea snorkeling around rocky lagoons, and infinity-edge dining serving freshly landed crab and butter garlic tiger prawns.",
                AddressLine = "Belekan Beach Road, Near Tadadi Port, Gokarna 581326",
                Latitude = 14.4880m,
                Longitude = 74.3380m,
                CheckInTime = "14:00",
                CheckOutTime = "11:00",
                HouseRules = "Scuba diving medical declaration mandatory before sea dive. Speedboats depart sharply at 7:30 AM.",
                CancellationPolicy = "Free cancellation up to 5 days before check-in.",
                IsInstantBookable = true,
                Status = "Approved",
                IsPublished = true,
                IsFeatured = true,
                AmenitiesJson = JsonSerializer.Serialize(new[] { "Scuba Diving Excursions", "Snorkeling Gear", "Swimming Pool", "Sea View", "Restaurant", "Air Conditioning", "WiFi", "Free Parking" })
            };
            await db.Properties.AddAsync(p);

            await db.PropertyImages.AddRangeAsync(
                new PropertyImage { Id = Guid.NewGuid(), PropertyId = p.Id, ImageUrl = "https://images.unsplash.com/photo-1540541338287-41700207dee6?auto=format&fit=crop&w=1200&q=80", Caption = "Luxury cove resort overlooking emerald sea and private cove", IsPrimary = true, DisplayOrder = 1 },
                new PropertyImage { Id = Guid.NewGuid(), PropertyId = p.Id, ImageUrl = "https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&w=1200&q=80", Caption = "King ocean bedroom with private sundeck and plunge pool", IsPrimary = false, DisplayOrder = 2 },
                new PropertyImage { Id = Guid.NewGuid(), PropertyId = p.Id, ImageUrl = "https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=1200&q=80", Caption = "Rocky sea cove and boat jetty at sunset", IsPrimary = false, DisplayOrder = 3 }
            );

            await db.AccommodationUnits.AddRangeAsync(
                new AccommodationUnit { Id = Guid.NewGuid(), PropertyId = p.Id, Name = "Scuba Diver Deluxe Room", UnitType = "ExclusiveUnit", MaxGuests = 2, BedConfiguration = "1 King Bed", BaseNightlyRate = 5400.00m, TotalUnits = 3, AmenitiesJson = JsonSerializer.Serialize(new[] { "Sea View", "Air Conditioning", "Hot Water", "Snorkel Gear Pass" }), IsActive = true },
                new AccommodationUnit { Id = Guid.NewGuid(), PropertyId = p.Id, Name = "Cove View Luxury Villa", UnitType = "ExclusiveUnit", MaxGuests = 4, BedConfiguration = "2 King Beds", BaseNightlyRate = 7800.00m, TotalUnits = 2, AmenitiesJson = JsonSerializer.Serialize(new[] { "Private Plunge Pool", "Ocean Balcony", "Bathtub", "All Meals Included" }), IsActive = true }
            );
        }

        // 10. Gokarna Cliffside Yoga & Ayurveda Sanctuary
        if (!await db.Properties.AnyAsync(p => p.Slug == "gokarna-cliffside-yoga-ayurveda-sanctuary"))
        {
            var p = new Property
            {
                Id = Guid.NewGuid(),
                OrganizationId = org1.Id,
                DestinationId = destGokarna.Id,
                CategoryId = catNatureStay?.Id ?? destGokarna.Id,
                Name = "Gokarna Cliffside Yoga & Ayurveda Sanctuary (Demonstration)",
                Slug = "gokarna-cliffside-yoga-ayurveda-sanctuary",
                Tagline = "Rejuvenating coastal wellness retreat with cliffside open-air yoga shala, herbal therapies, and organic satvik cuisine.",
                Description = "Set high on the ocean cliffs between Kudle and Om Beach, this serene Ayurvedic sanctuary offers authentic Panchakarma detoxification, Kerala and coastal herbal massages, morning asana and pranayama on an open-air timber yoga deck above crashing waves, and nourishing farm-fresh satvik coastal cuisine.",
                AddressLine = "South Cliff Trail, Between Kudle & Om Beach, Gokarna 581326",
                Latitude = 14.5240m,
                Longitude = 74.3160m,
                CheckInTime = "13:30",
                CheckOutTime = "11:00",
                HouseRules = "Holistic wellness sanctuary. Alcohol, tobacco, and non-vegetarian food are prohibited. Morning silence observed until 8 AM.",
                CancellationPolicy = "Free cancellation up to 48 hours prior to arrival.",
                IsInstantBookable = true,
                Status = "Approved",
                IsPublished = true,
                IsFeatured = true,
                AmenitiesJson = JsonSerializer.Serialize(new[] { "Daily Yoga Classes", "Ayurvedic Treatments", "Sea View", "Organic Meals Included", "Meditation Deck", "Hot Water", "WiFi" })
            };
            await db.Properties.AddAsync(p);

            await db.PropertyImages.AddRangeAsync(
                new PropertyImage { Id = Guid.NewGuid(), PropertyId = p.Id, ImageUrl = "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1200&q=80", Caption = "Cliffside yoga deck overlooking sparkling sea waves", IsPrimary = true, DisplayOrder = 1 },
                new PropertyImage { Id = Guid.NewGuid(), PropertyId = p.Id, ImageUrl = "https://images.unsplash.com/photo-1510798831971-661eb04b3739?auto=format&fit=crop&w=1200&q=80", Caption = "Serene wooden wellness chalet with ocean view", IsPrimary = false, DisplayOrder = 2 },
                new PropertyImage { Id = Guid.NewGuid(), PropertyId = p.Id, ImageUrl = "https://images.unsplash.com/photo-1590490360182-c33d57733427?auto=format&fit=crop&w=1200&q=80", Caption = "Peaceful minimalist room with natural linen fabrics", IsPrimary = false, DisplayOrder = 3 }
            );

            await db.AccommodationUnits.AddRangeAsync(
                new AccommodationUnit { Id = Guid.NewGuid(), PropertyId = p.Id, Name = "Ayurveda Wellness Chalet", UnitType = "ExclusiveUnit", MaxGuests = 2, BedConfiguration = "1 Queen Bed", BaseNightlyRate = 4600.00m, TotalUnits = 3, AmenitiesJson = JsonSerializer.Serialize(new[] { "Sea View", "Meditation Mat", "Hot Water", "Yoga & Organic Breakfast" }), IsActive = true },
                new AccommodationUnit { Id = Guid.NewGuid(), PropertyId = p.Id, Name = "Prana Ocean Suite", UnitType = "ExclusiveUnit", MaxGuests = 3, BedConfiguration = "1 King Bed + 1 Single Bed", BaseNightlyRate = 6200.00m, TotalUnits = 2, AmenitiesJson = JsonSerializer.Serialize(new[] { "Cliff Panorama", "Balcony", "Herbal Steam Bath", "All Satvik Meals" }), IsActive = true }
            );
        }

        var raftingProp = await db.Properties.Include(p => p.Images).FirstOrDefaultAsync(p => p.Slug == "kali-rapid-view-rafting-resort-dandeli");
        if (raftingProp != null)
        {
            var primaryImg = raftingProp.Images.FirstOrDefault(i => i.IsPrimary);
            if (primaryImg != null)
            {
                primaryImg.ImageUrl = "https://images.unsplash.com/photo-1530866495561-507c9faab2ed?auto=format&fit=crop&w=1200&q=80";
                primaryImg.Caption = "White water river rafting adventure on the Kali River rapids";
            }
        }

        // Update images for existing seeded properties
        var kurumgadProp = await db.Properties.Include(p => p.Images).FirstOrDefaultAsync(p => p.Slug == "kurumgad-island-ocean-villa-karwar");
        if (kurumgadProp != null)
        {
            var primaryImg = kurumgadProp.Images.FirstOrDefault(i => i.IsPrimary);
            if (primaryImg != null)
            {
                primaryImg.ImageUrl = "https://images.unsplash.com/photo-1437622368342-7a3d73a34c8f?auto=format&fit=crop&w=1200&q=80";
                primaryImg.Caption = "Majestic sea turtle gliding in crystal azure waters of Kurumgad Tortoise Island";
            }
        }

        var baithkolProp = await db.Properties.Include(p => p.Images).FirstOrDefaultAsync(p => p.Slug == "baithkol-harbor-fishermen-homestay-karwar");
        if (baithkolProp != null)
        {
            var primaryImg = baithkolProp.Images.FirstOrDefault(i => i.IsPrimary);
            if (primaryImg != null && primaryImg.ImageUrl.Contains("photo-1544552866-d3ed42536cfd"))
            {
                primaryImg.ImageUrl = "https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=1200&q=80";
                primaryImg.Caption = "Baithkol colorful fishing trawlers and harbor bay";
            }
        }

        await db.SaveChangesAsync();
    }


    public static async Task SeedKarwarStaysAsync(AavoraDbContext db)
    {
        var destKarwar = await db.Destinations.FirstOrDefaultAsync(d => d.Slug == "karwar");
        if (destKarwar == null) return;

        var org1 = await db.Organizations.FirstOrDefaultAsync(o => o.Slug == "joida-riverbank-hospitality")
                   ?? await db.Organizations.FirstOrDefaultAsync();
        var org2 = await db.Organizations.FirstOrDefaultAsync(o => o.Slug == "kali-wilderness-escapes")
                   ?? org1;
        if (org1 == null) return;

        var catHomestay = await db.Categories.FirstOrDefaultAsync(c => c.Slug == "homestays");
        var catResort = await db.Categories.FirstOrDefaultAsync(c => c.Slug == "resorts");
        var catCottage = await db.Categories.FirstOrDefaultAsync(c => c.Slug == "cottages");
        var catNatureStay = await db.Categories.FirstOrDefaultAsync(c => c.Slug == "nature-stays");
        var catCamps = await db.Categories.FirstOrDefaultAsync(c => c.Slug == "camps-tents");
        var catLodge = await db.Categories.FirstOrDefaultAsync(c => c.Slug == "lodges");

        // 1. Devbagh Island Eco-Cottage & Water Sports Sanctuary
        if (!await db.Properties.AnyAsync(p => p.Slug == "devbagh-island-eco-cottage-karwar"))
        {
            var p = new Property
            {
                Id = Guid.NewGuid(),
                OrganizationId = org2.Id,
                DestinationId = destKarwar.Id,
                CategoryId = catCottage?.Id ?? destKarwar.Id,
                Name = "Devbagh Island Eco-Cottage & Water Sports Sanctuary (Demonstration)",
                Slug = "devbagh-island-eco-cottage-karwar",
                Tagline = "Boat-in private casuarina island paradise with dolphin cruises, water sports, and beachside Karwar seafood.",
                Description = "Nestled across the Kali river confluence, Devbagh Island is a secluded haven of whispering casuarina groves and endless golden sands. Accessible exclusively by motorized boat, guests enjoy dawn dolphin watching, jet skiing, banana boat rides, and candlelit seafood dinners on the sand.",
                AddressLine = "Devbagh Island Beach, Across Kali River Confluence, Karwar 581301",
                Latitude = 14.8322m,
                Longitude = 74.1189m,
                HouseRules = "Boat transfers run from 7 AM to 6 PM. Life jackets mandatory during all water sports. Eco-conservation zone.",
                CancellationPolicy = "Free cancellation up to 48 hours prior to check-in. Island boat transfers included in tariff.",
                IsInstantBookable = true,
                IsFeatured = true,
                IsPublished = true,
                Status = "Approved",
                AmenitiesJson = JsonSerializer.Serialize(new[] { "Private Island Access", "Dolphin Cruises", "Water Sports", "Direct Beach Access", "Restaurant", "WiFi", "Free Parking", "Air Conditioning" }),
                CreatedAtUtc = DateTime.UtcNow,
                UpdatedAtUtc = DateTime.UtcNow
            };
            await db.Properties.AddAsync(p);

            await db.PropertyImages.AddRangeAsync(
                new PropertyImage { Id = Guid.NewGuid(), PropertyId = p.Id, ImageUrl = "https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=1200&q=80", Caption = "Devbagh casuarina island shoreline at sunset", IsPrimary = true, DisplayOrder = 1 },
                new PropertyImage { Id = Guid.NewGuid(), PropertyId = p.Id, ImageUrl = "https://images.unsplash.com/photo-1540541338287-41700207dee6?auto=format&fit=crop&w=1200&q=80", Caption = "Water sports deck and oceanfront wooden cottages", IsPrimary = false, DisplayOrder = 2 },
                new PropertyImage { Id = Guid.NewGuid(), PropertyId = p.Id, ImageUrl = "https://images.unsplash.com/photo-1510798831971-661eb04b3739?auto=format&fit=crop&w=1200&q=80", Caption = "Casuarina grove hammock retreat overlooking the sea", IsPrimary = false, DisplayOrder = 3 }
            );

            await db.AccommodationUnits.AddRangeAsync(
                new AccommodationUnit { Id = Guid.NewGuid(), PropertyId = p.Id, Name = "Casuarina Oceanfront Cottage", UnitType = "ExclusiveUnit", MaxGuests = 2, BedConfiguration = "1 King Bed", BaseNightlyRate = 5600.00m, TotalUnits = 6, AmenitiesJson = JsonSerializer.Serialize(new[] { "Sea View", "Attached Bath", "AC", "Private Verandah", "Breakfast Included" }), IsActive = true },
                new AccommodationUnit { Id = Guid.NewGuid(), PropertyId = p.Id, Name = "Island Family Log House", UnitType = "ExclusiveUnit", MaxGuests = 4, BedConfiguration = "2 King Beds", BaseNightlyRate = 8200.00m, TotalUnits = 3, AmenitiesJson = JsonSerializer.Serialize(new[] { "Sea View", "Living Area", "Balcony", "AC", "Full Board Included" }), IsActive = true }
            );
        }

        // 2. Rabindranath Tagore Beach Heritage Surf & Coastal Resort
        if (!await db.Properties.AnyAsync(p => p.Slug == "tagore-beach-coastal-resort-karwar"))
        {
            var p = new Property
            {
                Id = Guid.NewGuid(),
                OrganizationId = org1.Id,
                DestinationId = destKarwar.Id,
                CategoryId = catResort?.Id ?? destKarwar.Id,
                Name = "Rabindranath Tagore Beach Heritage Surf & Coastal Resort (Demonstration)",
                Slug = "tagore-beach-coastal-resort-karwar",
                Tagline = "Inspired by Tagore's poetic memoirs with oceanfront infinity pool, sea breeze gazebo, and Warship museum proximity.",
                Description = "Overlooking the legendary crescent shore where young Rabindranath Tagore was inspired to write his poetic plays, this heritage coastal resort blends timeless Konkan charm with contemporary seaside luxury. Featuring an ocean infinity pool, coastal seafood pavilion, and evening classical music recitals.",
                AddressLine = "Tagore Beach Promenade, Opp INS Chapal Warship Museum, Karwar 581302",
                Latitude = 14.8090m,
                Longitude = 74.1240m,
                HouseRules = "Quiet hours after 10 PM. Swimming pool open from 7 AM to 8 PM. Suitable for all age groups.",
                CancellationPolicy = "Free cancellation up to 48 hours prior to check-in.",
                IsInstantBookable = true,
                IsFeatured = true,
                IsPublished = true,
                Status = "Approved",
                AmenitiesJson = JsonSerializer.Serialize(new[] { "Sea View", "Infinity Pool", "Tagore Gazebo", "Restaurant", "Direct Beach Access", "Air Conditioning", "WiFi", "Free Parking" }),
                CreatedAtUtc = DateTime.UtcNow,
                UpdatedAtUtc = DateTime.UtcNow
            };
            await db.Properties.AddAsync(p);

            await db.PropertyImages.AddRangeAsync(
                new PropertyImage { Id = Guid.NewGuid(), PropertyId = p.Id, ImageUrl = "https://images.unsplash.com/photo-1571896349842-33c89424de2d?auto=format&fit=crop&w=1200&q=80", Caption = "Tagore beach infinity pool overlooking Arabian Sea", IsPrimary = true, DisplayOrder = 1 },
                new PropertyImage { Id = Guid.NewGuid(), PropertyId = p.Id, ImageUrl = "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1200&q=80", Caption = "Panoramic sunset across Tagore beach promenade", IsPrimary = false, DisplayOrder = 2 },
                new PropertyImage { Id = Guid.NewGuid(), PropertyId = p.Id, ImageUrl = "https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?auto=format&fit=crop&w=1200&q=80", Caption = "Heritage coastal suite with private balcony", IsPrimary = false, DisplayOrder = 3 }
            );

            await db.AccommodationUnits.AddRangeAsync(
                new AccommodationUnit { Id = Guid.NewGuid(), PropertyId = p.Id, Name = "Arabian Sea View Deluxe", UnitType = "ExclusiveUnit", MaxGuests = 2, BedConfiguration = "1 King Bed", BaseNightlyRate = 4800.00m, TotalUnits = 8, AmenitiesJson = JsonSerializer.Serialize(new[] { "Sea View", "AC", "Mini Fridge", "Balcony", "Free Breakfast" }), IsActive = true },
                new AccommodationUnit { Id = Guid.NewGuid(), PropertyId = p.Id, Name = "Executive Tagore Heritage Suite", UnitType = "ExclusiveUnit", MaxGuests = 3, BedConfiguration = "1 King Bed + 1 Daybed", BaseNightlyRate = 6900.00m, TotalUnits = 4, AmenitiesJson = JsonSerializer.Serialize(new[] { "Panoramic Sea View", "Living Lounge", "Bathtub", "AC", "Breakfast & High Tea" }), IsActive = true }
            );
        }

        // 3. Kurumgad Tortoise Island Snorkeling & Ocean Villa
        if (!await db.Properties.AnyAsync(p => p.Slug == "kurumgad-island-ocean-villa-karwar"))
        {
            var p = new Property
            {
                Id = Guid.NewGuid(),
                OrganizationId = org2.Id,
                DestinationId = destKarwar.Id,
                CategoryId = catResort?.Id ?? destKarwar.Id,
                Name = "Kurumgad Tortoise Island Snorkeling & Ocean Villa (Demonstration)",
                Slug = "kurumgad-island-ocean-villa-karwar",
                Tagline = "Historic tortoise-shaped island sanctuary with coral reef snorkeling, cliffside cabanas, and ancient shrine trails.",
                Description = "A pristine tortoise-shaped islet situated 4 km off the Karwar coastline. Surrounded by crystalline turquoise waters and vibrant coral rocks, Kurumgad is renowned for snorkeling, dolphin sightings, and exploring the centuries-old Narasimha temple ramparts atop the island summit.",
                AddressLine = "Kurumgad Island, 4km Offshore Arabian Sea, Karwar 581301",
                Latitude = 14.8190m,
                Longitude = 74.0850m,
                HouseRules = "Boarding from Karwar Fishing Jetty. Guided nature walks only on designated island pathways. Eco-sensitive marine park.",
                CancellationPolicy = "Free cancellation up to 72 hours prior to arrival. Includes boat transfer round trip.",
                IsInstantBookable = true,
                IsFeatured = true,
                IsPublished = true,
                Status = "Approved",
                AmenitiesJson = JsonSerializer.Serialize(new[] { "Island Snorkeling", "Boat Transfer Included", "Sea View", "Island Trekking", "Restaurant", "Hot Water", "WiFi", "Campfire" }),
                CreatedAtUtc = DateTime.UtcNow,
                UpdatedAtUtc = DateTime.UtcNow
            };
            await db.Properties.AddAsync(p);

            await db.PropertyImages.AddRangeAsync(
                new PropertyImage { Id = Guid.NewGuid(), PropertyId = p.Id, ImageUrl = "https://images.unsplash.com/photo-1437622368342-7a3d73a34c8f?auto=format&fit=crop&w=1200&q=80", Caption = "Majestic sea turtle gliding in crystal azure waters of Kurumgad Tortoise Island", IsPrimary = true, DisplayOrder = 1 },
                new PropertyImage { Id = Guid.NewGuid(), PropertyId = p.Id, ImageUrl = "https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=1200&q=80", Caption = "Cliffside ocean villa overlooking offshore rocks", IsPrimary = false, DisplayOrder = 2 },
                new PropertyImage { Id = Guid.NewGuid(), PropertyId = p.Id, ImageUrl = "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1200&q=80", Caption = "Private island snorkeling bay and boat jetty", IsPrimary = false, DisplayOrder = 3 }
            );

            await db.AccommodationUnits.AddRangeAsync(
                new AccommodationUnit { Id = Guid.NewGuid(), PropertyId = p.Id, Name = "Island Cliff Ocean Villa", UnitType = "ExclusiveUnit", MaxGuests = 2, BedConfiguration = "1 King Bed", BaseNightlyRate = 6200.00m, TotalUnits = 4, AmenitiesJson = JsonSerializer.Serialize(new[] { "Ocean View", "Snorkeling Kit", "Private Terrace", "AC", "All Meals Included" }), IsActive = true },
                new AccommodationUnit { Id = Guid.NewGuid(), PropertyId = p.Id, Name = "Snorkeler's Cove Suite", UnitType = "ExclusiveUnit", MaxGuests = 4, BedConfiguration = "2 Queen Beds", BaseNightlyRate = 8800.00m, TotalUnits = 2, AmenitiesJson = JsonSerializer.Serialize(new[] { "Sea View", "Private Deck", "Snorkeling Kit", "AC", "All Meals Included" }), IsActive = true }
            );
        }

        // 4. Sadashivgad Fort Hilltop Confluence Retreat
        if (!await db.Properties.AnyAsync(p => p.Slug == "sadashivgad-fort-hilltop-retreat-karwar"))
        {
            var p = new Property
            {
                Id = Guid.NewGuid(),
                OrganizationId = org1.Id,
                DestinationId = destKarwar.Id,
                CategoryId = catNatureStay?.Id ?? destKarwar.Id,
                Name = "Sadashivgad Fort Hilltop Confluence Retreat (Demonstration)",
                Slug = "sadashivgad-fort-hilltop-retreat-karwar",
                Tagline = "Historic hilltop sanctuary with 360-degree vistas of the Kali River meeting the Arabian Sea.",
                Description = "Perched on the hill adjacent to the historic 17th-century Sadashivgad Fort ruins, this retreat commands the most dramatic vantage point in Karnataka: watching the mighty Kali River empty into the open Arabian Sea. Features heritage stone courtyards, quiet sunset gazebos, and fresh local Uttara Kannada cuisine.",
                AddressLine = "Sadashivgad Hill, Near Kali River Bridge, Karwar 581352",
                Latitude = 14.8465m,
                Longitude = 74.1370m,
                HouseRules = "Fort ramparts walking hours: 6 AM to 6:30 PM. Respect historical heritage. Alcohol restricted to private verandas.",
                CancellationPolicy = "Free cancellation up to 48 hours prior to check-in.",
                IsInstantBookable = true,
                IsFeatured = false,
                IsPublished = true,
                Status = "Approved",
                AmenitiesJson = JsonSerializer.Serialize(new[] { "River & Ocean Confluence View", "Fort Guided Walk", "Sunset Meditation Deck", "Restaurant", "WiFi", "Free Parking", "Hot Water", "Air Conditioning" }),
                CreatedAtUtc = DateTime.UtcNow,
                UpdatedAtUtc = DateTime.UtcNow
            };
            await db.Properties.AddAsync(p);

            await db.PropertyImages.AddRangeAsync(
                new PropertyImage { Id = Guid.NewGuid(), PropertyId = p.Id, ImageUrl = "https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=1200&q=80", Caption = "Hilltop view of the Kali river bridge confluence", IsPrimary = true, DisplayOrder = 1 },
                new PropertyImage { Id = Guid.NewGuid(), PropertyId = p.Id, ImageUrl = "https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?auto=format&fit=crop&w=1200&q=80", Caption = "Stone architecture and panoramic sunset pavilion", IsPrimary = false, DisplayOrder = 2 },
                new PropertyImage { Id = Guid.NewGuid(), PropertyId = p.Id, ImageUrl = "https://images.unsplash.com/photo-1473448912268-2022ce9509d8?auto=format&fit=crop&w=1200&q=80", Caption = "Sadashivgad lush hill slopes and Kali backwaters", IsPrimary = false, DisplayOrder = 3 }
            );

            await db.AccommodationUnits.AddRangeAsync(
                new AccommodationUnit { Id = Guid.NewGuid(), PropertyId = p.Id, Name = "River-Ocean Confluence Room", UnitType = "ExclusiveUnit", MaxGuests = 2, BedConfiguration = "1 Queen Bed", BaseNightlyRate = 3900.00m, TotalUnits = 5, AmenitiesJson = JsonSerializer.Serialize(new[] { "River View", "AC", "Private Balcony", "Hot Shower", "Breakfast Included" }), IsActive = true },
                new AccommodationUnit { Id = Guid.NewGuid(), PropertyId = p.Id, Name = "Fort View Heritage Suite", UnitType = "ExclusiveUnit", MaxGuests = 4, BedConfiguration = "2 Queen Beds", BaseNightlyRate = 5400.00m, TotalUnits = 3, AmenitiesJson = JsonSerializer.Serialize(new[] { "Fort & River View", "AC", "Living Area", "Breakfast Included" }), IsActive = true }
            );
        }

        // 5. Majali Black Sand & Tilmati Beach Eco-Camp
        if (!await db.Properties.AnyAsync(p => p.Slug == "majali-tilmati-beach-eco-camp-karwar"))
        {
            var p = new Property
            {
                Id = Guid.NewGuid(),
                OrganizationId = org2.Id,
                DestinationId = destKarwar.Id,
                CategoryId = catCamps?.Id ?? destKarwar.Id,
                Name = "Majali Black Sand & Tilmati Beach Eco-Camp (Demonstration)",
                Slug = "majali-tilmati-beach-eco-camp-karwar",
                Tagline = "Beachfront glamping domes adjacent to the rare black basalt sands of Tilmati Beach with coastal cliff trekking.",
                Description = "A one-of-a-kind glamping sanctuary located in Majali near the Goa border. Famous as the base camp for trekking to Tilmati Beach—Karnataka's extraordinary black sand cove. Guests stay in geodesic air-conditioned beach domes surrounded by coconut palms, with sea kayaking and beachside bonfires.",
                AddressLine = "Majali Coastal Road, Near Tilmati Black Sand Beach Trail, Karwar 581345",
                Latitude = 14.8950m,
                Longitude = 74.1120m,
                HouseRules = "Do not collect black sand. Bonfires arranged in designated safety pits only. Eco-friendly resort.",
                CancellationPolicy = "Free cancellation up to 48 hours prior to check-in.",
                IsInstantBookable = true,
                IsFeatured = false,
                IsPublished = true,
                Status = "Approved",
                AmenitiesJson = JsonSerializer.Serialize(new[] { "Black Sand Beach Trek", "Beach Domes", "Sea Kayaking", "Campfire", "Restaurant", "WiFi", "Free Parking", "Hot Shower" }),
                CreatedAtUtc = DateTime.UtcNow,
                UpdatedAtUtc = DateTime.UtcNow
            };
            await db.Properties.AddAsync(p);

            await db.PropertyImages.AddRangeAsync(
                new PropertyImage { Id = Guid.NewGuid(), PropertyId = p.Id, ImageUrl = "https://images.unsplash.com/photo-1510312305653-8ed496efae75?auto=format&fit=crop&w=1200&q=80", Caption = "Beachfront geodesic dome illuminated under night stars", IsPrimary = true, DisplayOrder = 1 },
                new PropertyImage { Id = Guid.NewGuid(), PropertyId = p.Id, ImageUrl = "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1200&q=80", Caption = "Majali coastline and Tilmati headland trek", IsPrimary = false, DisplayOrder = 2 },
                new PropertyImage { Id = Guid.NewGuid(), PropertyId = p.Id, ImageUrl = "https://images.unsplash.com/photo-1523987355523-c7b5b0dd90a7?auto=format&fit=crop&w=1200&q=80", Caption = "Evening beach campfire with local acoustic music", IsPrimary = false, DisplayOrder = 3 }
            );

            await db.AccommodationUnits.AddRangeAsync(
                new AccommodationUnit { Id = Guid.NewGuid(), PropertyId = p.Id, Name = "Luxury Beach Glamping Dome", UnitType = "ExclusiveUnit", MaxGuests = 2, BedConfiguration = "1 Queen Bed", BaseNightlyRate = 3200.00m, TotalUnits = 6, AmenitiesJson = JsonSerializer.Serialize(new[] { "Ocean View", "AC", "Attached Bath", "Private Deck", "Breakfast & Trek Included" }), IsActive = true },
                new AccommodationUnit { Id = Guid.NewGuid(), PropertyId = p.Id, Name = "Coastal Family Bell Tent", UnitType = "ExclusiveUnit", MaxGuests = 4, BedConfiguration = "2 Queen Beds", BaseNightlyRate = 4600.00m, TotalUnits = 3, AmenitiesJson = JsonSerializer.Serialize(new[] { "Attached Bath", "Fan", "Campfire Access", "Breakfast Included" }), IsActive = true }
            );
        }

        // 6. Kali River Mangrove & Oyster Estuary Homestay
        if (!await db.Properties.AnyAsync(p => p.Slug == "kali-mangrove-estuary-homestay-karwar"))
        {
            var p = new Property
            {
                Id = Guid.NewGuid(),
                OrganizationId = org1.Id,
                DestinationId = destKarwar.Id,
                CategoryId = catHomestay?.Id ?? destKarwar.Id,
                Name = "Kali River Mangrove & Oyster Estuary Homestay (Demonstration)",
                Slug = "kali-mangrove-estuary-homestay-karwar",
                Tagline = "Authentic Karavali riverbank homestay with mangrove wooden boat safaris, crab curries, and oyster farm walks.",
                Description = "Experience true Karwari coastal hospitality on the tranquil backwaters of the Kali Estuary. Hosted by a warm local Konkani family, guests enjoy private wooden boat rides through emerald mangrove channels, oyster harvesting demonstrations, and world-renowned homecooked Karwar seafood meals.",
                AddressLine = "Halaga Backwaters, Kali Estuary Mangrove Belt, Karwar 581304",
                Latitude = 14.8510m,
                Longitude = 74.1550m,
                HouseRules = "Traditional vegetarian and fresh local seafood served. Shoes off in heritage veranda. Check-in after 12 PM.",
                CancellationPolicy = "Free cancellation up to 24 hours prior to check-in.",
                IsInstantBookable = true,
                IsFeatured = false,
                IsPublished = true,
                Status = "Approved",
                AmenitiesJson = JsonSerializer.Serialize(new[] { "Homecooked Seafood Meals", "Mangrove Boat Cruise", "River Access", "Free Parking", "WiFi", "Hot Water", "Campfire" }),
                CreatedAtUtc = DateTime.UtcNow,
                UpdatedAtUtc = DateTime.UtcNow
            };
            await db.Properties.AddAsync(p);

            await db.PropertyImages.AddRangeAsync(
                new PropertyImage { Id = Guid.NewGuid(), PropertyId = p.Id, ImageUrl = "https://images.unsplash.com/photo-1544644181-1484b3fdfc62?auto=format&fit=crop&w=1200&q=80", Caption = "Kali river mangrove backwaters and wooden jetty", IsPrimary = true, DisplayOrder = 1 },
                new PropertyImage { Id = Guid.NewGuid(), PropertyId = p.Id, ImageUrl = "https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=1200&q=80", Caption = "Traditional Konkan courtyard with clay roof tiles", IsPrimary = false, DisplayOrder = 2 },
                new PropertyImage { Id = Guid.NewGuid(), PropertyId = p.Id, ImageUrl = "https://images.unsplash.com/photo-1510798831971-661eb04b3739?auto=format&fit=crop&w=1200&q=80", Caption = "Riverside outdoor dining veranda by the mangroves", IsPrimary = false, DisplayOrder = 3 }
            );

            await db.AccommodationUnits.AddRangeAsync(
                new AccommodationUnit { Id = Guid.NewGuid(), PropertyId = p.Id, Name = "Mangrove Water-View Room", UnitType = "ExclusiveUnit", MaxGuests = 2, BedConfiguration = "1 Queen Bed", BaseNightlyRate = 2400.00m, TotalUnits = 4, AmenitiesJson = JsonSerializer.Serialize(new[] { "River View", "Attached Bathroom", "Fan", "Homecooked Breakfast" }), IsActive = true },
                new AccommodationUnit { Id = Guid.NewGuid(), PropertyId = p.Id, Name = "Riverside Verandah Cottage", UnitType = "ExclusiveUnit", MaxGuests = 4, BedConfiguration = "2 Queen Beds", BaseNightlyRate = 3600.00m, TotalUnits = 2, AmenitiesJson = JsonSerializer.Serialize(new[] { "River View", "Private Verandah", "Attached Bath", "Homecooked Meals Included" }), IsActive = true }
            );
        }

        // 7. Oyster Rock Maritime Lighthouse Heritage Lodge
        if (!await db.Properties.AnyAsync(p => p.Slug == "oyster-rock-lighthouse-lodge-karwar"))
        {
            var p = new Property
            {
                Id = Guid.NewGuid(),
                OrganizationId = org2.Id,
                DestinationId = destKarwar.Id,
                CategoryId = catLodge?.Id ?? destKarwar.Id,
                Name = "Oyster Rock Maritime Lighthouse Heritage Lodge (Demonstration)",
                Slug = "oyster-rock-lighthouse-lodge-karwar",
                Tagline = "Colonial maritime coastal lodge with telescope stargazing, lighthouse boat excursions, and captain's library.",
                Description = "A nautical coastal lodge honoring Karwar's rich maritime legacy and the famous 1860s Oyster Rock Lighthouse standing tall on the offshore island. Guests enjoy maritime artifacts, antique brass compasses, ocean horizon viewing decks equipped with high-powered telescopes, and guided boat tours.",
                AddressLine = "Lighthouse Jetty Road, Karwar Coast 581301",
                Latitude = 14.8020m,
                Longitude = 74.1160m,
                HouseRules = "Stargazing deck open till 11 PM. Respect quiet night atmosphere. Coastal safety rules apply.",
                CancellationPolicy = "Free cancellation up to 48 hours prior to arrival.",
                IsInstantBookable = true,
                IsFeatured = false,
                IsPublished = true,
                Status = "Approved",
                AmenitiesJson = JsonSerializer.Serialize(new[] { "Sea View", "Stargazing Telescope", "Lighthouse Boat Excursion", "Restaurant", "WiFi", "Hot Water", "Air Conditioning", "Free Parking" }),
                CreatedAtUtc = DateTime.UtcNow,
                UpdatedAtUtc = DateTime.UtcNow
            };
            await db.Properties.AddAsync(p);

            await db.PropertyImages.AddRangeAsync(
                new PropertyImage { Id = Guid.NewGuid(), PropertyId = p.Id, ImageUrl = "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1200&q=80", Caption = "Coastal rocky headland and offshore lighthouse horizon", IsPrimary = true, DisplayOrder = 1 },
                new PropertyImage { Id = Guid.NewGuid(), PropertyId = p.Id, ImageUrl = "https://images.unsplash.com/photo-1540541338287-41700207dee6?auto=format&fit=crop&w=1200&q=80", Caption = "Lighthouse lodge observation deck and ocean seating", IsPrimary = false, DisplayOrder = 2 },
                new PropertyImage { Id = Guid.NewGuid(), PropertyId = p.Id, ImageUrl = "https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?auto=format&fit=crop&w=1200&q=80", Caption = "Maritime timber suite with nautical brass fixtures", IsPrimary = false, DisplayOrder = 3 }
            );

            await db.AccommodationUnits.AddRangeAsync(
                new AccommodationUnit { Id = Guid.NewGuid(), PropertyId = p.Id, Name = "Lighthouse Keeper Suite", UnitType = "ExclusiveUnit", MaxGuests = 2, BedConfiguration = "1 King Bed", BaseNightlyRate = 3600.00m, TotalUnits = 5, AmenitiesJson = JsonSerializer.Serialize(new[] { "Ocean View", "AC", "Telescope Access", "Attached Bath", "Breakfast Included" }), IsActive = true },
                new AccommodationUnit { Id = Guid.NewGuid(), PropertyId = p.Id, Name = "Sailor's Bunk & Balcony", UnitType = "ExclusiveUnit", MaxGuests = 2, BedConfiguration = "2 Single Beds", BaseNightlyRate = 2400.00m, TotalUnits = 4, AmenitiesJson = JsonSerializer.Serialize(new[] { "Balcony", "Fan", "Attached Bath", "Free WiFi" }), IsActive = true }
            );
        }

        // 8. Binaga Crescent Beach Oceanfront Villa
        if (!await db.Properties.AnyAsync(p => p.Slug == "binaga-beach-oceanfront-villa-karwar"))
        {
            var p = new Property
            {
                Id = Guid.NewGuid(),
                OrganizationId = org1.Id,
                DestinationId = destKarwar.Id,
                CategoryId = catResort?.Id ?? destKarwar.Id,
                Name = "Binaga Crescent Beach Oceanfront Villa (Demonstration)",
                Slug = "binaga-beach-oceanfront-villa-karwar",
                Tagline = "Peaceful crescent cove resort with secluded swimming lagoon, private palm hammocks, and sunset grilled seafood.",
                Description = "Tucked along the scenic curve of Binaga Beach south of Karwar port, this oceanfront sanctuary offers uninterrupted views of gentle ocean waves, pristine golden sand, and lush tropical coconut trees. Perfect for travelers seeking tranquility, long beach walks, and unhurried coastal serenity.",
                AddressLine = "Binaga Crescent Bay, South of Karwar Port, Karwar 581307",
                Latitude = 14.7720m,
                Longitude = 74.1480m,
                HouseRules = "Private beach area for resident guests. Check-in 1 PM, Check-out 11 AM.",
                CancellationPolicy = "Free cancellation up to 48 hours prior to check-in.",
                IsInstantBookable = true,
                IsFeatured = false,
                IsPublished = true,
                Status = "Approved",
                AmenitiesJson = JsonSerializer.Serialize(new[] { "Direct Beach Access", "Swimming Pool", "Sea View", "Restaurant", "WiFi", "Air Conditioning", "Free Parking", "Hot Water" }),
                CreatedAtUtc = DateTime.UtcNow,
                UpdatedAtUtc = DateTime.UtcNow
            };
            await db.Properties.AddAsync(p);

            await db.PropertyImages.AddRangeAsync(
                new PropertyImage { Id = Guid.NewGuid(), PropertyId = p.Id, ImageUrl = "https://images.unsplash.com/photo-1540541338287-41700207dee6?auto=format&fit=crop&w=1200&q=80", Caption = "Binaga crescent bay turquoise water and pool", IsPrimary = true, DisplayOrder = 1 },
                new PropertyImage { Id = Guid.NewGuid(), PropertyId = p.Id, ImageUrl = "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1200&q=80", Caption = "Untouched golden beach and palm tree grove", IsPrimary = false, DisplayOrder = 2 },
                new PropertyImage { Id = Guid.NewGuid(), PropertyId = p.Id, ImageUrl = "https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=1200&q=80", Caption = "Oceanfront villa patio with private beach loungers", IsPrimary = false, DisplayOrder = 3 }
            );

            await db.AccommodationUnits.AddRangeAsync(
                new AccommodationUnit { Id = Guid.NewGuid(), PropertyId = p.Id, Name = "Crescent Oceanfront Chalet", UnitType = "ExclusiveUnit", MaxGuests = 2, BedConfiguration = "1 King Bed", BaseNightlyRate = 5100.00m, TotalUnits = 6, AmenitiesJson = JsonSerializer.Serialize(new[] { "Direct Sea View", "AC", "Private Patio", "Breakfast Included" }), IsActive = true },
                new AccommodationUnit { Id = Guid.NewGuid(), PropertyId = p.Id, Name = "Lagoon Family Villa", UnitType = "ExclusiveUnit", MaxGuests = 4, BedConfiguration = "2 King Beds", BaseNightlyRate = 7500.00m, TotalUnits = 3, AmenitiesJson = JsonSerializer.Serialize(new[] { "Sea & Pool View", "Living Area", "AC", "Breakfast Included" }), IsActive = true }
            );
        }

        // 9. Kadra Valley Rainforest & Dam Foothills Retreat
        if (!await db.Properties.AnyAsync(p => p.Slug == "kadra-valley-rainforest-retreat-karwar"))
        {
            var p = new Property
            {
                Id = Guid.NewGuid(),
                OrganizationId = org2.Id,
                DestinationId = destKarwar.Id,
                CategoryId = catNatureStay?.Id ?? destKarwar.Id,
                Name = "Kadra Valley Rainforest & Dam Foothills Retreat (Demonstration)",
                Slug = "kadra-valley-rainforest-retreat-karwar",
                Tagline = "Where the Western Ghats embrace Karwar with misty reservoir views, stream walks, and hornbill birding.",
                Description = "Located at the verdant gateway where the Sahyadri mountains descend toward the Karwar coast, Kadra is a hidden paradise of emerald backwaters and cascading mountain streams. Guests enjoy misty morning reservoir walks, Malabar pied hornbill birdwatching, and organic Malnad-Karavali fusion meals.",
                AddressLine = "Kadra Dam Backwaters, Karwar-Kaiga Road, Karwar 581365",
                Latitude = 14.8960m,
                Longitude = 74.3120m,
                HouseRules = "Dam perimeter security regulations apply. Guided forest trails recommended. Quiet nature retreat.",
                CancellationPolicy = "Free cancellation up to 48 hours prior to check-in.",
                IsInstantBookable = true,
                IsFeatured = false,
                IsPublished = true,
                Status = "Approved",
                AmenitiesJson = JsonSerializer.Serialize(new[] { "Forest View", "Dam Water View", "Stream Trek", "Birdwatching", "Homecooked Meals", "Free Parking", "Hot Water", "WiFi" }),
                CreatedAtUtc = DateTime.UtcNow,
                UpdatedAtUtc = DateTime.UtcNow
            };
            await db.Properties.AddAsync(p);

            await db.PropertyImages.AddRangeAsync(
                new PropertyImage { Id = Guid.NewGuid(), PropertyId = p.Id, ImageUrl = "https://images.unsplash.com/photo-1473448912268-2022ce9509d8?auto=format&fit=crop&w=1200&q=80", Caption = "Kadra mountain foothills and emerald backwaters", IsPrimary = true, DisplayOrder = 1 },
                new PropertyImage { Id = Guid.NewGuid(), PropertyId = p.Id, ImageUrl = "https://images.unsplash.com/photo-1448375240586-882707db888b?auto=format&fit=crop&w=1200&q=80", Caption = "Lush Western Ghats rainforest surrounding the lodge", IsPrimary = false, DisplayOrder = 2 },
                new PropertyImage { Id = Guid.NewGuid(), PropertyId = p.Id, ImageUrl = "https://images.unsplash.com/photo-1510798831971-661eb04b3739?auto=format&fit=crop&w=1200&q=80", Caption = "Cozy wooden nature cottage with forest deck", IsPrimary = false, DisplayOrder = 3 }
            );

            await db.AccommodationUnits.AddRangeAsync(
                new AccommodationUnit { Id = Guid.NewGuid(), PropertyId = p.Id, Name = "Ghat View Mountain Cottage", UnitType = "ExclusiveUnit", MaxGuests = 2, BedConfiguration = "1 Queen Bed", BaseNightlyRate = 3400.00m, TotalUnits = 5, AmenitiesJson = JsonSerializer.Serialize(new[] { "Forest View", "Balcony", "Attached Bath", "Breakfast Included" }), IsActive = true },
                new AccommodationUnit { Id = Guid.NewGuid(), PropertyId = p.Id, Name = "Rainforest Plantation Room", UnitType = "ExclusiveUnit", MaxGuests = 2, BedConfiguration = "1 Queen Bed", BaseNightlyRate = 2700.00m, TotalUnits = 4, AmenitiesJson = JsonSerializer.Serialize(new[] { "Garden View", "Fan", "Attached Bath", "Breakfast Included" }), IsActive = true }
            );
        }

        // 10. Baithkol Traditional Harbor & Fishermen Homestay
        if (!await db.Properties.AnyAsync(p => p.Slug == "baithkol-harbor-fishermen-homestay-karwar"))
        {
            var p = new Property
            {
                Id = Guid.NewGuid(),
                OrganizationId = org1.Id,
                DestinationId = destKarwar.Id,
                CategoryId = catHomestay?.Id ?? destKarwar.Id,
                Name = "Baithkol Traditional Harbor & Fishermen Homestay (Demonstration)",
                Slug = "baithkol-harbor-fishermen-homestay-karwar",
                Tagline = "Authentic Konkan coastal fishermen homestay with morning harbor tours, seafood cooking sessions, and harbor views.",
                Description = "Nestled at the base of the Karwar headland in the historic fishing hamlet of Baithkol, this genuine homestay connects travelers with the traditional seafaring heartbeat of coastal Karnataka. Guests experience morning fish market auctions with the host, cook traditional Karwar fish curries, and enjoy harbor breezes.",
                AddressLine = "Baithkol Harbor Road, Near Old Port, Karwar 581302",
                Latitude = 14.8010m,
                Longitude = 74.1290m,
                HouseRules = "Fresh non-veg fish cooking is central to the experience. Vegetarian meals available upon advance request. Family-friendly.",
                CancellationPolicy = "Free cancellation up to 24 hours prior to check-in.",
                IsInstantBookable = true,
                IsFeatured = false,
                IsPublished = true,
                Status = "Approved",
                AmenitiesJson = JsonSerializer.Serialize(new[] { "Homecooked Seafood Meals", "Harbor View", "Cooking Masterclass", "Hot Water", "Free Parking", "WiFi" }),
                CreatedAtUtc = DateTime.UtcNow,
                UpdatedAtUtc = DateTime.UtcNow
            };
            await db.Properties.AddAsync(p);

            await db.PropertyImages.AddRangeAsync(
                new PropertyImage { Id = Guid.NewGuid(), PropertyId = p.Id, ImageUrl = "https://images.unsplash.com/photo-1544552866-d3ed42536cfd?auto=format&fit=crop&w=1200&q=80", Caption = "Baithkol colorful fishing trawlers and harbor bay", IsPrimary = true, DisplayOrder = 1 },
                new PropertyImage { Id = Guid.NewGuid(), PropertyId = p.Id, ImageUrl = "https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=1200&q=80", Caption = "Coastal heritage home with open dining courtyard", IsPrimary = false, DisplayOrder = 2 },
                new PropertyImage { Id = Guid.NewGuid(), PropertyId = p.Id, ImageUrl = "https://images.unsplash.com/photo-1510798831971-661eb04b3739?auto=format&fit=crop&w=1200&q=80", Caption = "Harbor breeze bedroom with ocean views", IsPrimary = false, DisplayOrder = 3 }
            );

            await db.AccommodationUnits.AddRangeAsync(
                new AccommodationUnit { Id = Guid.NewGuid(), PropertyId = p.Id, Name = "Harbor Breeze Heritage Room", UnitType = "ExclusiveUnit", MaxGuests = 2, BedConfiguration = "1 Queen Bed", BaseNightlyRate = 2100.00m, TotalUnits = 4, AmenitiesJson = JsonSerializer.Serialize(new[] { "Harbor View", "Attached Bath", "Fan", "Breakfast Included" }), IsActive = true },
                new AccommodationUnit { Id = Guid.NewGuid(), PropertyId = p.Id, Name = "Port View Family Suite", UnitType = "ExclusiveUnit", MaxGuests = 4, BedConfiguration = "2 Queen Beds", BaseNightlyRate = 3200.00m, TotalUnits = 2, AmenitiesJson = JsonSerializer.Serialize(new[] { "Harbor View", "Attached Bath", "Verandah", "Breakfast Included" }), IsActive = true }
            );
        }

        var raftingProp = await db.Properties.Include(p => p.Images).FirstOrDefaultAsync(p => p.Slug == "kali-rapid-view-rafting-resort-dandeli");
        if (raftingProp != null)
        {
            var primaryImg = raftingProp.Images.FirstOrDefault(i => i.IsPrimary);
            if (primaryImg != null)
            {
                primaryImg.ImageUrl = "https://images.unsplash.com/photo-1530866495561-507c9faab2ed?auto=format&fit=crop&w=1200&q=80";
                primaryImg.Caption = "White water river rafting adventure on the Kali River rapids";
            }
        }

        // Update images for existing seeded properties
        var kurumgadProp = await db.Properties.Include(p => p.Images).FirstOrDefaultAsync(p => p.Slug == "kurumgad-island-ocean-villa-karwar");
        if (kurumgadProp != null)
        {
            var primaryImg = kurumgadProp.Images.FirstOrDefault(i => i.IsPrimary);
            if (primaryImg != null)
            {
                primaryImg.ImageUrl = "https://images.unsplash.com/photo-1437622368342-7a3d73a34c8f?auto=format&fit=crop&w=1200&q=80";
                primaryImg.Caption = "Majestic sea turtle gliding in crystal azure waters of Kurumgad Tortoise Island";
            }
        }

        var baithkolProp = await db.Properties.Include(p => p.Images).FirstOrDefaultAsync(p => p.Slug == "baithkol-harbor-fishermen-homestay-karwar");
        if (baithkolProp != null)
        {
            var primaryImg = baithkolProp.Images.FirstOrDefault(i => i.IsPrimary);
            if (primaryImg != null && primaryImg.ImageUrl.Contains("photo-1544552866-d3ed42536cfd"))
            {
                primaryImg.ImageUrl = "https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=1200&q=80";
                primaryImg.Caption = "Baithkol colorful fishing trawlers and harbor bay";
            }
        }

        await db.SaveChangesAsync();
    }

}
