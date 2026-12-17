using System;
using System.Collections.Generic;

namespace Aavora.Api.DTOs;

// --- Auth DTOs ---
public record RegisterRequest(string Email, string Password, string FullName, string? PhoneNumber, string? Role, string? PreferredLanguage, string? OtpCode = null, string? FirebaseIdToken = null);
public record SendSignupOtpRequest(string Email, string FullName, string? PhoneNumber = null);
public record LoginRequest(string Email, string Password);
public record GoogleAuthRequest(string? IdToken, string? AccessToken, string? PreferredLanguage);
public record AuthResponse(string Token, UserProfileDto User);
public record UserProfileDto(Guid Id, string Email, string FullName, string? PhoneNumber, string Role, string PreferredLanguage, List<OrgMembershipDto> Memberships, bool MustChangePassword = false);
public record OrgMembershipDto(Guid OrganizationId, string OrganizationName, string Role);
public record UpdateProfileRequest(string FullName, string? PhoneNumber, string PreferredLanguage);

// --- Public Discovery DTOs ---
public record DestinationDto(Guid Id, string Name, string Slug, string District, string State, string Description, string ImageUrl, int PropertiesCount);
public record CreateDestinationRequest(string Name, string? Slug, string? District, string? State, string? Description, string? ImageUrl);
public record CategoryDto(Guid Id, string Name, string Slug, string Description, string IconName, int PropertiesCount);

public record PropertySummaryDto(
    Guid Id,
    string Name,
    string Slug,
    string? Tagline,
    string CategoryName,
    string CategorySlug,
    string DestinationName,
    string DestinationSlug,
    string AddressLine,
    string? PrimaryImageUrl,
    decimal StartingPrice,
    double AverageRating,
    int ReviewCount,
    bool IsInstantBookable,
    List<string> Amenities,
    string Status = "Approved",
    bool IsPublished = true,
    string? OfficialWebsiteUrl = null,
    decimal? Latitude = null,
    decimal? Longitude = null,
    string? ContactPhone = null,
    string? GooglePlaceId = null,
    string? GoogleMapsUri = null,
    bool GoogleAttributionRequired = false,
    List<string>? ImageUrls = null
);

public record PropertyActivityDto(
    Guid Id,
    string Title,
    string? Description,
    string Duration,
    decimal PricePerPerson,
    bool IsActive,
    List<string>? ImageUrls = null
);

public record UpsertPropertyActivityRequest(
    string Title,
    string? Description = null,
    string? Duration = "2 Hours",
    decimal PricePerPerson = 500m,
    bool IsActive = true,
    List<string>? ImageUrls = null
);

public record PropertyDetailDto(
    Guid Id,
    Guid OrganizationId,
    string OrganizationName,
    string Name,
    string Slug,
    string? Tagline,
    string Description,
    string AddressLine,
    decimal Latitude,
    decimal Longitude,
    string CheckInTime,
    string CheckOutTime,
    string HouseRules,
    string CancellationPolicy,
    bool IsInstantBookable,
    string CategoryName,
    string DestinationName,
    List<string> Amenities,
    List<PropertyImageDto> Images,
    List<AccommodationUnitDto> Units,
    List<ReviewDto> Reviews,
    double AverageRating,
    int ReviewCount,
    string? OfficialWebsiteUrl = null,
    string? ContactPhone = null,
    string? GooglePlaceId = null,
    string? GoogleMapsUri = null,
    bool GoogleAttributionRequired = false,
    List<string>? ImageUrls = null,
    List<PropertyActivityDto>? Activities = null
);

public record PropertyImageDto(Guid Id, string ImageUrl, string? Caption, bool IsPrimary);

public record AccommodationUnitDto(
    Guid Id,
    string Name,
    string UnitType,
    int MaxGuests,
    string BedConfiguration,
    decimal BaseNightlyRate,
    int TotalUnits,
    List<string> Amenities,
    bool IsActive
);

public record ReviewDto(
    Guid Id,
    string CustomerName,
    int Rating,
    string Comment,
    string? OwnerResponse,
    DateTime CreatedAtUtc
);

public record SearchPropertiesQuery(
    string? Destination,
    string? Category,
    DateOnly? CheckIn,
    DateOnly? CheckOut,
    int? Guests,
    decimal? MinPrice,
    decimal? MaxPrice,
    string? Amenities,
    bool? InstantOnly,
    string? SortBy, // "price_asc", "price_desc", "rating", "newest"
    int Page = 1,
    int PageSize = 12
);

// --- Booking DTOs ---
public record BookingActivitySelection(Guid ActivityId, int Quantity = 1);

public record BookedActivityDto(
    Guid Id,
    Guid? PropertyActivityId,
    string Title,
    string Duration,
    int GuestsCount,
    decimal PricePerPerson,
    decimal TotalPrice
);

public record QuoteRequest(
    Guid PropertyId,
    Guid UnitId,
    DateOnly CheckIn,
    DateOnly CheckOut,
    int Guests,
    List<BookingActivitySelection>? Activities = null
);

public record QuoteResponse(
    decimal BasePricePerNight,
    int TotalNights,
    decimal Subtotal,
    decimal TaxAmount, // GST
    decimal FeesAmount,
    decimal TotalPayable,
    string Currency,
    bool IsAvailable,
    decimal ActivitiesTotal = 0m
);

public record CreateBookingRequest(
    Guid PropertyId,
    Guid UnitId,
    DateOnly CheckIn,
    DateOnly CheckOut,
    int Guests,
    string PrimaryGuestName,
    string PrimaryGuestEmail,
    string PrimaryGuestPhone,
    string? SpecialRequests,
    List<BookingActivitySelection>? Activities = null
);

public record CreateStandaloneActivityBookingRequest(
    string ActivityId,
    string ActivityTitle,
    string DestinationSlug,
    Guid? PropertyId,
    DateOnly PreferredDate,
    int Guests,
    decimal PricePerPerson,
    string? Duration,
    string PrimaryGuestName,
    string PrimaryGuestEmail,
    string PrimaryGuestPhone,
    string? SpecialRequests = null
);

public record BookingResponseDto(
    Guid Id,
    string BookingReference,
    Guid PropertyId,
    string PropertyName,
    string PropertySlug,
    string? PrimaryImageUrl,
    string UnitName,
    DateOnly CheckInDate,
    DateOnly CheckOutDate,
    int TotalNights,
    int TotalGuests,
    string PrimaryGuestName,
    string PrimaryGuestEmail,
    string PrimaryGuestPhone,
    string? SpecialRequests,
    decimal BaseAmount,
    decimal TaxesAmount,
    decimal TotalAmount,
    string Currency,
    string Status,
    string BookingType,
    DateTime CreatedAtUtc,
    PaymentDto? Payment,
    decimal? PropertyLatitude = null,
    decimal? PropertyLongitude = null,
    string? PropertyAddress = null,
    string? PropertyWebsiteUrl = null,
    string? PropertyGoogleMapsUri = null,
    List<BookedActivityDto>? Activities = null
);

public record PaymentDto(
    string PaymentReference,
    string Provider,
    decimal Amount,
    string Currency,
    string Status,
    DateTime CreatedAtUtc
);

public record ProcessPaymentRequest(
    string PaymentMethod, // "Card", "UPI", "NetBanking"
    string? GatewayPaymentId
);

public record CreateRazorpayOrderRequest(
    Guid? BookingId,
    decimal? Amount,
    string? Currency,
    string? Receipt,
    string? Description
);

public record VerifyRazorpayPaymentRequest(
    Guid? BookingId,
    string RazorpayOrderId,
    string RazorpayPaymentId,
    string RazorpaySignature,
    string? PaymentMethod
);

public record CancelBookingRequest(string Reason);

// --- Enquiry DTOs ---
public record CreateEnquiryRequest(
    Guid PropertyId,
    DateOnly CheckIn,
    DateOnly CheckOut,
    int Guests,
    string Message
);

public record EnquiryResponseDto(
    Guid Id,
    Guid PropertyId,
    string PropertyName,
    string PropertySlug,
    string CustomerName,
    DateOnly RequestedCheckIn,
    DateOnly RequestedCheckOut,
    int GuestsCount,
    string Status,
    DateTime CreatedAtUtc,
    List<EnquiryMessageDto> Messages
);

public record EnquiryMessageDto(
    Guid Id,
    Guid SenderUserId,
    string SenderName,
    string SenderRole,
    string Message,
    DateTime SentAtUtc
);

public record SendEnquiryMessageRequest(string Message);
public record UpdateEnquiryStatusRequest(string Status); // "Accepted", "Declined", "Closed"

// --- Owner DTOs ---
public record OwnerDashboardStatsDto(
    int TotalProperties,
    int TotalUnits,
    int ArrivalsToday,
    int DeparturesToday,
    int PendingEnquiries,
    int UpcomingBookings,
    decimal TotalRevenue,
    double CurrentMonthOccupancyRate
);

public record UpsertPropertyRequest(
    Guid? DestinationId,
    Guid? CategoryId,
    string Name,
    string? Tagline,
    string Description,
    string AddressLine,
    decimal Latitude,
    decimal Longitude,
    string CheckInTime,
    string CheckOutTime,
    string HouseRules,
    string CancellationPolicy,
    bool IsInstantBookable,
    List<string> Amenities,
    List<string> ImageUrls,
    string? OfficialWebsiteUrl = null,
    string? ContactPhone = null,
    string? GooglePlaceId = null,
    string? GoogleMapsUri = null,
    bool GoogleAttributionRequired = false,
    bool PublishImmediately = true,
    string? UnitName = null,
    decimal? NightlyRate = null,
    List<UpsertPropertyActivityRequest>? Activities = null
);

public record ImportPropertyPreviewRequest(
    string? GoogleMapsUrl,
    string? WebsiteUrl,
    bool OwnerAuthorized = false
);

public record ImportedPhotoDraftDto(
    string ImageUrl,
    string? Caption,
    string Source,
    string? Attribution
);

public record ImportedPropertyDraftDto(
    string Name,
    string Tagline,
    string Description,
    string AddressLine,
    decimal? Latitude,
    decimal? Longitude,
    string? ContactPhone,
    string? OfficialWebsiteUrl,
    string? GooglePlaceId,
    string? GoogleMapsUri,
    bool GoogleAttributionRequired,
    string? SourceAttributionText,
    List<string> Amenities,
    List<ImportedPhotoDraftDto> Photos,
    List<string> Warnings
);

public record UpsertUnitRequest(
    string Name,
    string UnitType,
    int MaxGuests,
    string BedConfiguration,
    decimal BaseNightlyRate,
    int TotalUnits,
    List<string> Amenities
);

// --- Admin DTOs ---
public record AdminDashboardStatsDto(
    int TotalUsers,
    int TotalOrganizations,
    int TotalProperties,
    int PendingModerationProperties,
    int TotalBookings,
    decimal PlatformGrossBookingValue,
    int TotalReviews,
    decimal PlatformFeeRevenue = 0m,
    decimal ResortOwnerPayouts = 0m
);

public record ModerationRequest(string Status, string? Reason); // "Approved", "Suspended", "UnderReview"

// --- Owner Calendar & Rates DTOs ---
public record CalendarBlockRequest(Guid AccommodationUnitId, DateOnly StartDate, DateOnly EndDate, string Reason);
public record RateOverrideRequest(Guid AccommodationUnitId, DateOnly StartDate, DateOnly EndDate, decimal Price, bool IsClosed);
public record CalendarDayDto(DateOnly Date, decimal Price, bool IsBlocked, string? BlockReason, bool HasBooking, string? BookingGuestName);
public record UnitCalendarDto(Guid UnitId, string UnitName, decimal BaseRate, List<CalendarDayDto> Days);
public record PropertyCalendarDto(Guid PropertyId, string PropertyName, List<UnitCalendarDto> Units);

// --- External iCal Sync DTOs ---
public record ConnectIcalFeedRequest(
    Guid AccommodationUnitId,
    string ProviderName,
    string FeedUrl
);

public record IcalFeedDto(
    Guid Id,
    Guid AccommodationUnitId,
    string UnitName,
    string PropertyName,
    string ProviderName,
    string FeedUrl,
    bool IsActive,
    string Status,
    DateTime? LastSyncedAtUtc,
    string? LastSyncError,
    string? LastConflictNote,
    int EventsSyncedCount,
    DateTime CreatedAtUtc
);

public record IcalSyncResultDto(
    Guid FeedId,
    string Status,
    int EventsSyncedCount,
    string? ConflictNote,
    string? ErrorMessage,
    DateTime SyncedAtUtc
);

// --- Owner Analytics & Reports DTOs ---
public record OwnerReportDto(
    decimal TotalRevenue,
    int TotalBookings,
    int TotalNightsSold,
    decimal AverageDailyRate,
    double OccupancyPercentage,
    decimal RevenuePerAvailableRoom,
    int TotalEnquiries,
    double EnquiryConversionRate,
    int CancelledBookings,
    List<PropertyPerformanceDto> PropertyBreakdown,
    List<MonthlyRevenueDto> MonthlyTrend
);
public record PropertyPerformanceDto(Guid PropertyId, string PropertyName, decimal Revenue, int Bookings, double OccupancyRate);
public record MonthlyRevenueDto(string Month, decimal Revenue, int Bookings);

// --- Owner Team & Org DTOs ---
public record TeamMemberDto(Guid MembershipId, Guid UserId, string FullName, string Email, string? PhoneNumber, string Role, DateTime JoinedAtUtc);
public record OrganizationTeamDto(Guid OrganizationId, string OrganizationName, string? TaxId, string ContactEmail, string ContactPhone, List<TeamMemberDto> Members);
public record InviteTeamMemberRequest(string Email, string Role);

// --- Admin Management DTOs ---
public record AdminUserDto(Guid Id, string Email, string FullName, string? PhoneNumber, string Role, string PreferredLanguage, DateTime CreatedAtUtc, int BookingsCount);
public record AdminOrganizationDto(
    Guid Id,
    string Name,
    string Slug,
    string ContactEmail,
    string ContactPhone,
    string? TaxId,
    bool IsVerified,
    int PropertiesCount,
    int MembersCount,
    DateTime CreatedAtUtc,
    Guid? PrimaryOwnerUserId = null,
    string? PrimaryOwnerEmail = null
);
public record AdminBookingDto(
    Guid Id,
    string BookingReference,
    string PropertyName,
    string OrganizationName,
    string GuestName,
    string GuestEmail,
    DateOnly CheckInDate,
    DateOnly CheckOutDate,
    decimal TotalAmount,
    string Status,
    string? PaymentStatus,
    DateTime CreatedAtUtc,
    decimal BaseAmount = 0m,
    decimal TaxesAmount = 0m,
    decimal FeesAmount = 0m,
    decimal OwnerPayoutAmount = 0m
);
public record AdminReviewDto(Guid Id, string PropertyName, string CustomerName, int Rating, string Comment, string Status, DateTime CreatedAtUtc);
