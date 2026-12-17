using Microsoft.EntityFrameworkCore;
using Aavora.Api.Domain;
using Aavora.Api.Services;

namespace Aavora.Api.Data;

public class AavoraDbContext : DbContext
{
    public AavoraDbContext(DbContextOptions<AavoraDbContext> options) : base(options)
    {
    }

    public DbSet<User> Users => Set<User>();
    public DbSet<Organization> Organizations => Set<Organization>();
    public DbSet<OrganizationMembership> OrganizationMemberships => Set<OrganizationMembership>();
    public DbSet<Destination> Destinations => Set<Destination>();
    public DbSet<AccommodationCategory> Categories => Set<AccommodationCategory>();
    public DbSet<Property> Properties => Set<Property>();
    public DbSet<PropertyImage> PropertyImages => Set<PropertyImage>();
    public DbSet<AccommodationUnit> AccommodationUnits => Set<AccommodationUnit>();
    public DbSet<DailyRate> DailyRates => Set<DailyRate>();
    public DbSet<AvailabilityBlock> AvailabilityBlocks => Set<AvailabilityBlock>();
    public DbSet<ExternalCalendarFeed> ExternalCalendarFeeds => Set<ExternalCalendarFeed>();
    public DbSet<Booking> Bookings => Set<Booking>();
    public DbSet<BookingItem> BookingItems => Set<BookingItem>();
    public DbSet<Enquiry> Enquiries => Set<Enquiry>();
    public DbSet<EnquiryMessage> EnquiryMessages => Set<EnquiryMessage>();
    public DbSet<Payment> Payments => Set<Payment>();
    public DbSet<Review> Reviews => Set<Review>();
    public DbSet<SavedProperty> SavedProperties => Set<SavedProperty>();
    public DbSet<Notification> Notifications => Set<Notification>();
    public DbSet<AuditLog> AuditLogs => Set<AuditLog>();
    public DbSet<UploadedMedia> UploadedMedia => Set<UploadedMedia>();
    public DbSet<PropertyActivity> PropertyActivities => Set<PropertyActivity>();
    public DbSet<BookingActivityItem> BookingActivities => Set<BookingActivityItem>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        base.OnModelCreating(modelBuilder);

        // User
        modelBuilder.Entity<User>(entity =>
        {
            entity.HasIndex(u => u.Email).IsUnique();
            entity.Property(u => u.PhoneNumber).HasConversion(ColumnCrypto.NullableStringConverter);
        });

        // Organization
        modelBuilder.Entity<Organization>(entity =>
        {
            entity.HasIndex(o => o.Slug).IsUnique();
            entity.Property(o => o.ContactEmail).HasConversion(ColumnCrypto.RequiredStringConverter);
            entity.Property(o => o.ContactPhone).HasConversion(ColumnCrypto.RequiredStringConverter);
            entity.Property(o => o.TaxId).HasConversion(ColumnCrypto.NullableStringConverter);
        });

        // OrganizationMembership
        modelBuilder.Entity<OrganizationMembership>(entity =>
        {
            entity.HasIndex(m => new { m.OrganizationId, m.UserId }).IsUnique();
            entity.HasOne(m => m.Organization)
                  .WithMany(o => o.Memberships)
                  .HasForeignKey(m => m.OrganizationId)
                  .OnDelete(DeleteBehavior.Cascade);
            entity.HasOne(m => m.User)
                  .WithMany(u => u.Memberships)
                  .HasForeignKey(m => m.UserId)
                  .OnDelete(DeleteBehavior.Cascade);
        });

        // Destination
        modelBuilder.Entity<Destination>(entity =>
        {
            entity.HasIndex(d => d.Slug).IsUnique();
            entity.Property(d => d.Latitude).HasPrecision(9, 6);
            entity.Property(d => d.Longitude).HasPrecision(9, 6);
        });

        // AccommodationCategory
        modelBuilder.Entity<AccommodationCategory>(entity =>
        {
            entity.HasIndex(c => c.Slug).IsUnique();
        });

        // Property
        modelBuilder.Entity<Property>(entity =>
        {
            entity.HasIndex(p => p.Slug).IsUnique();
            entity.HasIndex(p => new { p.DestinationId, p.CategoryId, p.Status, p.IsPublished });
            entity.Property(p => p.Latitude).HasPrecision(9, 6);
            entity.Property(p => p.Longitude).HasPrecision(9, 6);

            entity.HasOne(p => p.Organization)
                  .WithMany(o => o.Properties)
                  .HasForeignKey(p => p.OrganizationId)
                  .OnDelete(DeleteBehavior.Restrict);

            entity.HasOne(p => p.Destination)
                  .WithMany(d => d.Properties)
                  .HasForeignKey(p => p.DestinationId)
                  .OnDelete(DeleteBehavior.Restrict);

            entity.HasOne(p => p.Category)
                  .WithMany(c => c.Properties)
                  .HasForeignKey(p => p.CategoryId)
                  .OnDelete(DeleteBehavior.Restrict);
        });

        // PropertyImage
        modelBuilder.Entity<PropertyImage>(entity =>
        {
            entity.HasOne(i => i.Property)
                  .WithMany(p => p.Images)
                  .HasForeignKey(i => i.PropertyId)
                  .OnDelete(DeleteBehavior.Cascade);
        });

        // AccommodationUnit
        modelBuilder.Entity<AccommodationUnit>(entity =>
        {
            entity.Property(u => u.BaseNightlyRate).HasPrecision(18, 2);
            entity.HasOne(u => u.Property)
                  .WithMany(p => p.Units)
                  .HasForeignKey(u => u.PropertyId)
                  .OnDelete(DeleteBehavior.Cascade);
        });

        // DailyRate
        modelBuilder.Entity<DailyRate>(entity =>
        {
            entity.Property(r => r.Price).HasPrecision(18, 2);
            entity.HasIndex(r => new { r.AccommodationUnitId, r.Date }).IsUnique();
            entity.HasOne(r => r.AccommodationUnit)
                  .WithMany(u => u.DailyRates)
                  .HasForeignKey(r => r.AccommodationUnitId)
                  .OnDelete(DeleteBehavior.Cascade);
        });

        // AvailabilityBlock
        modelBuilder.Entity<AvailabilityBlock>(entity =>
        {
            entity.HasIndex(b => new { b.SourceFeedId, b.ExternalEventUid });
            entity.HasOne(b => b.AccommodationUnit)
                  .WithMany(u => u.AvailabilityBlocks)
                  .HasForeignKey(b => b.AccommodationUnitId)
                  .OnDelete(DeleteBehavior.Cascade);
        });

        // ExternalCalendarFeed
        modelBuilder.Entity<ExternalCalendarFeed>(entity =>
        {
            entity.HasOne(f => f.AccommodationUnit)
                  .WithMany(u => u.ExternalCalendarFeeds)
                  .HasForeignKey(f => f.AccommodationUnitId)
                  .OnDelete(DeleteBehavior.Cascade);
        });

        // Booking
        modelBuilder.Entity<Booking>(entity =>
        {
            entity.HasIndex(b => b.BookingReference).IsUnique();
            entity.HasIndex(b => new { b.PropertyId, b.Status });
            entity.HasIndex(b => new { b.CustomerId, b.Status });
            entity.HasIndex(b => new { b.CheckInDate, b.CheckOutDate });

            entity.Property(b => b.BaseAmount).HasPrecision(18, 2);
            entity.Property(b => b.TaxesAmount).HasPrecision(18, 2);
            entity.Property(b => b.PrimaryGuestEmail).HasConversion(ColumnCrypto.RequiredStringConverter);
            entity.Property(b => b.PrimaryGuestPhone).HasConversion(ColumnCrypto.RequiredStringConverter);
            entity.Property(b => b.SpecialRequests).HasConversion(ColumnCrypto.NullableStringConverter);
            entity.Property(b => b.FeesAmount).HasPrecision(18, 2);
            entity.Property(b => b.TotalAmount).HasPrecision(18, 2);

            entity.HasOne(b => b.Customer)
                  .WithMany(u => u.Bookings)
                  .HasForeignKey(b => b.CustomerId)
                  .OnDelete(DeleteBehavior.Restrict);

            entity.HasOne(b => b.Property)
                  .WithMany(p => p.Bookings)
                  .HasForeignKey(b => b.PropertyId)
                  .OnDelete(DeleteBehavior.Restrict);
        });

        // BookingItem
        modelBuilder.Entity<BookingItem>(entity =>
        {
            entity.Property(i => i.RatePerNight).HasPrecision(18, 2);
            entity.HasOne(i => i.Booking)
                  .WithMany(b => b.Items)
                  .HasForeignKey(i => i.BookingId)
                  .OnDelete(DeleteBehavior.Cascade);

            entity.HasOne(i => i.AccommodationUnit)
                  .WithMany(u => u.BookingItems)
                  .HasForeignKey(i => i.AccommodationUnitId)
                  .OnDelete(DeleteBehavior.Restrict);
        });

        // PropertyActivity
        modelBuilder.Entity<PropertyActivity>(entity =>
        {
            entity.Property(a => a.PricePerPerson).HasPrecision(18, 2);
            entity.HasOne(a => a.Property)
                  .WithMany(p => p.Activities)
                  .HasForeignKey(a => a.PropertyId)
                  .OnDelete(DeleteBehavior.Cascade);
        });

        // BookingActivityItem
        modelBuilder.Entity<BookingActivityItem>(entity =>
        {
            entity.ToTable("BookingActivities");
            entity.Property(a => a.PricePerPerson).HasPrecision(18, 2);
            entity.Property(a => a.TotalPrice).HasPrecision(18, 2);
            entity.HasOne(a => a.Booking)
                  .WithMany(b => b.Activities)
                  .HasForeignKey(a => a.BookingId)
                  .OnDelete(DeleteBehavior.Cascade);
        });

        // Enquiry
        modelBuilder.Entity<Enquiry>(entity =>
        {
            entity.HasOne(e => e.Customer)
                  .WithMany(u => u.Enquiries)
                  .HasForeignKey(e => e.CustomerId)
                  .OnDelete(DeleteBehavior.Restrict);

            entity.HasOne(e => e.Property)
                  .WithMany(p => p.Enquiries)
                  .HasForeignKey(e => e.PropertyId)
                  .OnDelete(DeleteBehavior.Cascade);
        });

        // EnquiryMessage
        modelBuilder.Entity<EnquiryMessage>(entity =>
        {
            entity.HasOne(m => m.Enquiry)
                  .WithMany(e => e.Messages)
                  .HasForeignKey(m => m.EnquiryId)
                  .OnDelete(DeleteBehavior.Cascade);

            entity.HasOne(m => m.SenderUser)
                  .WithMany()
                  .HasForeignKey(m => m.SenderUserId)
                  .OnDelete(DeleteBehavior.Restrict);
        });

        // Payment
        modelBuilder.Entity<Payment>(entity =>
        {
            entity.Property(p => p.Amount).HasPrecision(18, 2);
            entity.HasIndex(p => p.PaymentReference).IsUnique();
            entity.HasOne(p => p.Booking)
                  .WithOne(b => b.Payment)
                  .HasForeignKey<Payment>(p => p.BookingId)
                  .OnDelete(DeleteBehavior.Cascade);
        });

        // Review
        modelBuilder.Entity<Review>(entity =>
        {
            entity.HasIndex(r => r.BookingId).IsUnique(); // One review per completed booking
            entity.HasOne(r => r.Customer)
                  .WithMany(u => u.Reviews)
                  .HasForeignKey(r => r.CustomerId)
                  .OnDelete(DeleteBehavior.Restrict);

            entity.HasOne(r => r.Property)
                  .WithMany(p => p.Reviews)
                  .HasForeignKey(r => r.PropertyId)
                  .OnDelete(DeleteBehavior.Cascade);
        });

        // SavedProperty
        modelBuilder.Entity<SavedProperty>(entity =>
        {
            entity.HasIndex(s => new { s.CustomerId, s.PropertyId }).IsUnique();
            entity.HasOne(s => s.Customer)
                  .WithMany(u => u.SavedProperties)
                  .HasForeignKey(s => s.CustomerId)
                  .OnDelete(DeleteBehavior.Cascade);

            entity.HasOne(s => s.Property)
                  .WithMany(p => p.SavedByUsers)
                  .HasForeignKey(s => s.PropertyId)
                  .OnDelete(DeleteBehavior.Cascade);
        });

        modelBuilder.Entity<UploadedMedia>(entity =>
        {
            entity.ToTable("UploadedMedia");
            entity.HasKey(m => m.Id);
        });

        // Notification
        modelBuilder.Entity<Notification>(entity =>
        {
            entity.HasIndex(n => new { n.UserId, n.IsRead });
            entity.HasOne(n => n.User)
                  .WithMany(u => u.Notifications)
                  .HasForeignKey(n => n.UserId)
                  .OnDelete(DeleteBehavior.Cascade);
        });
    }
}
