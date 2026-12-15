using System;
using System.Collections.Generic;
using System.IO;
using System.Linq;
using System.Security.Claims;
using System.Text;
using System.Threading.Tasks;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.RateLimiting;
using Aavora.Api.DTOs;
using Aavora.Api.Services;

namespace Aavora.Api.Controllers;

[ApiController]
[Route("api/v1/[controller]")]
public class PaymentsController : ControllerBase
{
    private readonly IRazorpayService _razorpayService;

    public PaymentsController(IRazorpayService razorpayService)
    {
        _razorpayService = razorpayService;
    }

    [AllowAnonymous]
    [HttpGet("razorpay/config")]
    public ActionResult GetRazorpayConfig()
    {
        return Ok(new
        {
            configured = _razorpayService.IsConfigured,
            keyId = _razorpayService.IsConfigured ? _razorpayService.KeyId : string.Empty
        });
    }

    [Authorize]
    [EnableRateLimiting("payment")]
    [HttpPost("razorpay/order")]
    public async Task<ActionResult> CreateOrder([FromBody] CreateRazorpayOrderRequest req)
    {
        var userIdStr = User.FindFirstValue(ClaimTypes.NameIdentifier) ?? User.FindFirstValue("sub");
        if (!Guid.TryParse(userIdStr, out var currentUserId)) return Unauthorized();

        try
        {
            if (req.BookingId.HasValue && req.BookingId.Value != Guid.Empty)
            {
                var order = await _razorpayService.CreateBookingOrderAsync(req.BookingId.Value, currentUserId);
                return Ok(new
                {
                    orderId = order.OrderId,
                    amount = order.AmountPaise,
                    currency = order.Currency,
                    keyId = order.KeyId,
                    receipt = order.Receipt,
                    bookingId = req.BookingId.Value
                });
            }

            if (!req.Amount.HasValue || req.Amount.Value <= 0)
            {
                return BadRequest(new { message = "A valid amount or bookingId is required." });
            }

            var notes = new Dictionary<string, string>
            {
                ["userId"] = currentUserId.ToString(),
                ["description"] = req.Description ?? "KaravaliGo Activity Booking"
            };

            var customOrder = await _razorpayService.CreateOrderAsync(
                req.Amount.Value,
                req.Currency ?? "INR",
                req.Receipt ?? $"ACT-{DateTimeOffset.UtcNow.ToUnixTimeSeconds()}",
                notes);

            return Ok(new
            {
                orderId = customOrder.OrderId,
                amount = customOrder.AmountPaise,
                currency = customOrder.Currency,
                keyId = customOrder.KeyId,
                receipt = customOrder.Receipt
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
        catch (ArgumentException ex)
        {
            return BadRequest(new { message = ex.Message });
        }
        catch (InvalidOperationException ex)
        {
            return BadRequest(new { message = ex.Message });
        }
    }

    [Authorize]
    [EnableRateLimiting("payment")]
    [HttpPost("razorpay/verify")]
    public async Task<ActionResult> VerifyPayment([FromBody] VerifyRazorpayPaymentRequest req)
    {
        var userIdStr = User.FindFirstValue(ClaimTypes.NameIdentifier) ?? User.FindFirstValue("sub");
        if (!Guid.TryParse(userIdStr, out var currentUserId)) return Unauthorized();

        try
        {
            if (req.BookingId.HasValue && req.BookingId.Value != Guid.Empty)
            {
                var booking = await _razorpayService.VerifyBookingPaymentAsync(
                    req.BookingId.Value,
                    currentUserId,
                    req.RazorpayOrderId,
                    req.RazorpayPaymentId,
                    req.RazorpaySignature,
                    req.PaymentMethod);

                return Ok(new
                {
                    verified = true,
                    orderId = req.RazorpayOrderId,
                    paymentId = req.RazorpayPaymentId,
                    bookingId = booking.Id,
                    bookingReference = booking.BookingReference,
                    status = booking.Status
                });
            }

            if (!_razorpayService.VerifySignature(
                    req.RazorpayOrderId,
                    req.RazorpayPaymentId,
                    req.RazorpaySignature))
            {
                return BadRequest(new { verified = false, message = "Invalid Razorpay payment signature." });
            }

            return Ok(new
            {
                verified = true,
                orderId = req.RazorpayOrderId,
                paymentId = req.RazorpayPaymentId
            });
        }
        catch (KeyNotFoundException ex)
        {
            return NotFound(new { message = ex.Message });
        }
        catch (UnauthorizedAccessException ex)
        {
            return BadRequest(new { verified = false, message = ex.Message });
        }
        catch (InvalidOperationException ex)
        {
            return BadRequest(new { verified = false, message = ex.Message });
        }
    }

    [AllowAnonymous]
    [EnableRateLimiting("payment")]
    [HttpPost("razorpay/webhook")]
    public async Task<ActionResult> HandleRazorpayWebhook()
    {
        using var reader = new StreamReader(Request.Body, Encoding.UTF8, detectEncodingFromByteOrderMarks: false);
        var rawBody = await reader.ReadToEndAsync();
        var signature = Request.Headers["X-Razorpay-Signature"].FirstOrDefault() ?? string.Empty;

        var outcome = await _razorpayService.ProcessWebhookAsync(rawBody, signature);
        if (!outcome.IsConfigured)
        {
            return StatusCode(503, new { received = false, message = outcome.Message });
        }

        if (!outcome.SignatureValid)
        {
            return Unauthorized(new { received = false, message = outcome.Message });
        }

        return Ok(new
        {
            received = true,
            processed = outcome.Processed,
            alreadyProcessed = outcome.AlreadyProcessed,
            eventName = outcome.EventName,
            message = outcome.Message
        });
    }
}
