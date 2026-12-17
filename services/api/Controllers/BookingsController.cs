using System;
using System.Collections.Generic;
using System.Linq;
using System.Security.Claims;
using System.Threading.Tasks;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Aavora.Api.Data;
using Aavora.Api.Domain;
using Aavora.Api.DTOs;
using Aavora.Api.Services;

namespace Aavora.Api.Controllers;

[ApiController]
[Route("api/v1/[controller]")]
public class BookingsController : ControllerBase
{
    private readonly AavoraDbContext _db;
    private readonly IBookingEngine _bookingEngine;
    private readonly IPaymentService _paymentService;
    private readonly IRazorpayService _razorpayService;

    public BookingsController(
        AavoraDbContext db,
        IBookingEngine bookingEngine,
        IPaymentService paymentService,
        IRazorpayService razorpayService)
    {
        _db = db;
        _bookingEngine = bookingEngine;
        _paymentService = paymentService;
        _razorpayService = razorpayService;
    }

    [HttpPost("quote")]
    public async Task<ActionResult<QuoteResponse>> CalculateQuote([FromBody] QuoteRequest req)
    {
        try
        {
            var quote = await _bookingEngine.CalculateQuoteAsync(req.PropertyId, req.UnitId, req.CheckIn, req.CheckOut, req.Guests, req.Activities);
            return Ok(quote);
        }
        catch (ArgumentException ex)
        {
            return BadRequest(new { message = ex.Message });
        }
        catch (KeyNotFoundException ex)
        {
            return NotFound(new { message = ex.Message });
        }
    }

    [Authorize]
    [HttpPost]
    public async Task<ActionResult<BookingResponseDto>> CreateBooking([FromBody] CreateBookingRequest req)
    {
        var userIdStr = User.FindFirstValue(ClaimTypes.NameIdentifier) ?? User.FindFirstValue("sub");
        if (!Guid.TryParse(userIdStr, out var customerId)) return Unauthorized();

        try
        {
            var booking = await _bookingEngine.CreateBookingAsync(req, customerId);

            return await GetBookingByReference(booking.BookingReference);
        }
        catch (ArgumentException ex)
        {
            return BadRequest(new { message = ex.Message });
        }
        catch (InvalidOperationException ex)
        {
            return Conflict(new { message = ex.Message });
        }
        catch (KeyNotFoundException ex)
        {
            return NotFound(new { message = ex.Message });
        }
    }

    [Authorize]
    [HttpPost("activity")]
    public async Task<ActionResult<BookingResponseDto>> CreateStandaloneActivityBooking([FromBody] CreateStandaloneActivityBookingRequest req)
    {
        var userIdStr = User.FindFirstValue(ClaimTypes.NameIdentifier) ?? User.FindFirstValue("sub");
        if (!Guid.TryParse(userIdStr, out var customerId)) return Unauthorized();

        try
        {
            var booking = await _bookingEngine.CreateActivityBookingAsync(req, customerId);
            return await GetBookingByReference(booking.BookingReference);
        }
        catch (ArgumentException ex)
        {
            return BadRequest(new { message = ex.Message });
        }
        catch (KeyNotFoundException ex)
        {
            return NotFound(new { message = ex.Message });
        }
    }

    [Authorize]
    [HttpGet("customer")]
    public async Task<ActionResult<List<BookingResponseDto>>> GetCustomerBookings()
    {
        var userIdStr = User.FindFirstValue(ClaimTypes.NameIdentifier) ?? User.FindFirstValue("sub");
        if (!Guid.TryParse(userIdStr, out var customerId)) return Unauthorized();

        var bookings = await _db.Bookings
            .Include(b => b.Property)
                .ThenInclude(p => p.Images)
            .Include(b => b.Property)
                .ThenInclude(p => p.Destination)
            .Include(b => b.Items)
                .ThenInclude(i => i.AccommodationUnit)
            .Include(b => b.Activities)
            .Include(b => b.Payment)
            .Where(b => b.CustomerId == customerId)
            .OrderByDescending(b => b.CreatedAtUtc)
            .ToListAsync();

        var dtos = bookings.Select(b => MapToResponseDto(b)).ToList();
        return Ok(dtos);
    }

    [Authorize]
    [HttpGet("{reference}")]
    public async Task<ActionResult<BookingResponseDto>> GetBookingByReference(string reference)
    {
        var userIdStr = User.FindFirstValue(ClaimTypes.NameIdentifier) ?? User.FindFirstValue("sub");
        Guid.TryParse(userIdStr, out var currentUserId);
        string userRole = User.FindFirstValue(ClaimTypes.Role) ?? "";

        var booking = await _db.Bookings
            .Include(b => b.Property)
                .ThenInclude(p => p.Images)
            .Include(b => b.Property)
                .ThenInclude(p => p.Destination)
            .Include(b => b.Items)
                .ThenInclude(i => i.AccommodationUnit)
            .Include(b => b.Activities)
            .Include(b => b.Payment)
            .FirstOrDefaultAsync(b => b.BookingReference == reference);

        if (booking == null)
        {
            return NotFound(new { message = "Booking not found." });
        }

        // Only the customer, owner of property, or platform admin can view booking details
        bool isCustomer = booking.CustomerId == currentUserId;
        bool isAdmin = userRole == "PlatformAdmin";
        bool isPropertyOwner = await _db.OrganizationMemberships.AnyAsync(m => m.OrganizationId == booking.Property.OrganizationId && m.UserId == currentUserId);

        if (!isCustomer && !isAdmin && !isPropertyOwner)
        {
            return Forbid();
        }

        return Ok(MapToResponseDto(booking, maskPlatformFee: isPropertyOwner && !isAdmin && !isCustomer));
    }

    [Authorize]
    [HttpPost("{id}/pay")]
    public async Task<ActionResult<BookingResponseDto>> ProcessPayment(Guid id, [FromBody] ProcessPaymentRequest req)
    {
        var userIdStr = User.FindFirstValue(ClaimTypes.NameIdentifier) ?? User.FindFirstValue("sub");
        if (!Guid.TryParse(userIdStr, out var currentUserId)) return Unauthorized();

        var booking = await _db.Bookings.FindAsync(id);
        if (booking == null) return NotFound();

        if (booking.CustomerId != currentUserId) return Forbid();

        await _paymentService.ProcessDevelopmentPaymentAsync(id, req.PaymentMethod);

        return await GetBookingByReference(booking.BookingReference);
    }

    [Authorize]
    [HttpPost("{id}/razorpay-order")]
    public async Task<ActionResult> CreateRazorpayOrder(Guid id)
    {
        var userIdStr = User.FindFirstValue(ClaimTypes.NameIdentifier) ?? User.FindFirstValue("sub");
        if (!Guid.TryParse(userIdStr, out var currentUserId)) return Unauthorized();

        try
        {
            var order = await _razorpayService.CreateBookingOrderAsync(id, currentUserId);
            return Ok(new
            {
                orderId = order.OrderId,
                amount = order.AmountPaise,
                currency = order.Currency,
                keyId = order.KeyId,
                receipt = order.Receipt,
                bookingId = id
            });
        }
        catch (KeyNotFoundException ex)
        {
            return NotFound(new { message = ex.Message });
        }
        catch (UnauthorizedAccessException)
        {
            return Forbid();
        }
        catch (InvalidOperationException ex)
        {
            return BadRequest(new { message = ex.Message });
        }
    }

    [Authorize]
    [HttpPost("{id}/razorpay-verify")]
    public async Task<ActionResult<BookingResponseDto>> VerifyRazorpayPayment(
        Guid id,
        [FromBody] VerifyRazorpayPaymentRequest req)
    {
        var userIdStr = User.FindFirstValue(ClaimTypes.NameIdentifier) ?? User.FindFirstValue("sub");
        if (!Guid.TryParse(userIdStr, out var currentUserId)) return Unauthorized();

        try
        {
            var booking = await _razorpayService.VerifyBookingPaymentAsync(
                id,
                currentUserId,
                req.RazorpayOrderId,
                req.RazorpayPaymentId,
                req.RazorpaySignature,
                req.PaymentMethod);

            return await GetBookingByReference(booking.BookingReference);
        }
        catch (KeyNotFoundException ex)
        {
            return NotFound(new { message = ex.Message });
        }
        catch (UnauthorizedAccessException ex)
        {
            return BadRequest(new { message = ex.Message });
        }
        catch (InvalidOperationException ex)
        {
            return BadRequest(new { message = ex.Message });
        }
    }

    [Authorize]
    [HttpPost("{id}/cancel")]
    public async Task<ActionResult> CancelBooking(Guid id, [FromBody] CancelBookingRequest req)
    {
        var userIdStr = User.FindFirstValue(ClaimTypes.NameIdentifier) ?? User.FindFirstValue("sub");
        if (!Guid.TryParse(userIdStr, out var currentUserId)) return Unauthorized();
        string userRole = User.FindFirstValue(ClaimTypes.Role) ?? "";

        try
        {
            bool isOwnerOrAdmin = userRole == "PlatformAdmin";
            await _bookingEngine.CancelBookingAsync(id, currentUserId, req.Reason, isOwnerOrAdmin);
            return Ok(new { message = "Booking cancelled successfully." });
        }
        catch (InvalidOperationException ex)
        {
            return BadRequest(new { message = ex.Message });
        }
        catch (UnauthorizedAccessException)
        {
            return Forbid();
        }
    }

    private static BookingResponseDto MapToResponseDto(Booking b, bool maskPlatformFee = false)
    {
        var primaryImg = b.Property.Images.FirstOrDefault(i => i.IsPrimary)?.ImageUrl ?? b.Property.Images.FirstOrDefault()?.ImageUrl;
        var firstUnit = b.Items.FirstOrDefault()?.AccommodationUnit;
        decimal visibleTotal = maskPlatformFee ? (b.BaseAmount + b.TaxesAmount) : b.TotalAmount;

        PaymentDto? paymentDto = null;
        if (b.Payment != null)
        {
            paymentDto = new PaymentDto(
                b.Payment.PaymentReference,
                b.Payment.Provider,
                maskPlatformFee ? visibleTotal : b.Payment.Amount,
                b.Payment.Currency,
                b.Payment.Status,
                b.Payment.CreatedAtUtc
            );
        }

        var bookedActivities = b.Activities
            .Select(a => new BookedActivityDto(
                a.Id,
                a.PropertyActivityId,
                a.Title,
                a.Duration,
                a.GuestsCount,
                a.PricePerPerson,
                a.TotalPrice))
            .ToList();

        return new BookingResponseDto(
            b.Id,
            b.BookingReference,
            b.PropertyId,
            b.Property.Name,
            b.Property.Slug,
            primaryImg,
            firstUnit?.Name ?? (b.BookingReference.StartsWith("SAH-ACT-", StringComparison.OrdinalIgnoreCase)
                ? $"{b.Property.Destination?.Name ?? "Karavali"} · Guided Activity"
                : "Accommodation Unit"),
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
            visibleTotal,
            b.Currency,
            b.Status,
            b.BookingType,
            b.CreatedAtUtc,
            paymentDto,
            b.Property.Latitude,
            b.Property.Longitude,
            b.Property.AddressLine,
            b.Property.OfficialWebsiteUrl,
            b.Property.GoogleMapsUri,
            bookedActivities
        );
    }
}
