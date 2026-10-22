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

[Authorize]
[ApiController]
[Route("api/v1/[controller]")]
public class EnquiriesController : ControllerBase
{
    private readonly AavoraDbContext _db;
    private readonly INotificationService _notifications;

    public EnquiriesController(AavoraDbContext db, INotificationService notifications)
    {
        _db = db;
        _notifications = notifications;
    }

    [HttpPost]
    public async Task<ActionResult<EnquiryResponseDto>> SubmitEnquiry([FromBody] CreateEnquiryRequest req)
    {
        var userIdStr = User.FindFirstValue(ClaimTypes.NameIdentifier) ?? User.FindFirstValue("sub");
        if (!Guid.TryParse(userIdStr, out var customerId)) return Unauthorized();

        var property = await _db.Properties
            .Include(p => p.Organization)
            .FirstOrDefaultAsync(p => p.Id == req.PropertyId);

        if (property == null || !property.IsPublished)
        {
            return NotFound(new { message = "Property not found." });
        }

        var enquiry = new Enquiry
        {
            Id = Guid.NewGuid(),
            CustomerId = customerId,
            PropertyId = property.Id,
            RequestedCheckIn = req.CheckIn,
            RequestedCheckOut = req.CheckOut,
            GuestsCount = req.Guests,
            InitialMessage = req.Message,
            Status = "Submitted",
            CreatedAtUtc = DateTime.UtcNow
        };

        var initialMsg = new EnquiryMessage
        {
            Id = Guid.NewGuid(),
            EnquiryId = enquiry.Id,
            SenderUserId = customerId,
            Message = req.Message,
            SentAtUtc = DateTime.UtcNow
        };

        await _db.Enquiries.AddAsync(enquiry);
        await _db.EnquiryMessages.AddAsync(initialMsg);
        await _db.SaveChangesAsync();

        // Notify property owner
        var ownerMembership = await _db.OrganizationMemberships
            .FirstOrDefaultAsync(m => m.OrganizationId == property.OrganizationId && m.Role == "Owner");

        if (ownerMembership != null)
        {
            await _notifications.CreateNotificationAsync(
                ownerMembership.UserId,
                "New Stay Enquiry",
                $"Enquiry received for {property.Name} ({req.CheckIn:MMM dd} - {req.CheckOut:MMM dd}, {req.Guests} guests).",
                "Enquiry",
                "/owner/enquiries"
            );
        }

        return await GetEnquiryById(enquiry.Id);
    }

    [HttpGet("my")]
    public async Task<ActionResult<List<EnquiryResponseDto>>> GetMyEnquiries()
    {
        var userIdStr = User.FindFirstValue(ClaimTypes.NameIdentifier) ?? User.FindFirstValue("sub");
        if (!Guid.TryParse(userIdStr, out var customerId)) return Unauthorized();

        var enquiries = await _db.Enquiries
            .Include(e => e.Property)
            .Include(e => e.Customer)
            .Include(e => e.Messages)
                .ThenInclude(m => m.SenderUser)
            .Where(e => e.CustomerId == customerId)
            .OrderByDescending(e => e.CreatedAtUtc)
            .ToListAsync();

        var dtos = enquiries.Select(MapToDto).ToList();
        return Ok(dtos);
    }

    [HttpGet("{id}")]
    public async Task<ActionResult<EnquiryResponseDto>> GetEnquiryById(Guid id)
    {
        var userIdStr = User.FindFirstValue(ClaimTypes.NameIdentifier) ?? User.FindFirstValue("sub");
        Guid.TryParse(userIdStr, out var currentUserId);

        var enquiry = await _db.Enquiries
            .Include(e => e.Property)
            .Include(e => e.Customer)
            .Include(e => e.Messages)
                .ThenInclude(m => m.SenderUser)
            .FirstOrDefaultAsync(e => e.Id == id);

        if (enquiry == null) return NotFound();

        bool isCustomer = enquiry.CustomerId == currentUserId;
        bool isHost = await _db.OrganizationMemberships.AnyAsync(m => m.OrganizationId == enquiry.Property.OrganizationId && m.UserId == currentUserId);

        if (!isCustomer && !isHost) return Forbid();

        return Ok(MapToDto(enquiry));
    }

    [HttpPost("{id}/messages")]
    public async Task<ActionResult<EnquiryResponseDto>> SendMessage(Guid id, [FromBody] SendEnquiryMessageRequest req)
    {
        var userIdStr = User.FindFirstValue(ClaimTypes.NameIdentifier) ?? User.FindFirstValue("sub");
        if (!Guid.TryParse(userIdStr, out var currentUserId)) return Unauthorized();

        var enquiry = await _db.Enquiries
            .Include(e => e.Property)
            .FirstOrDefaultAsync(e => e.Id == id);

        if (enquiry == null) return NotFound();

        bool isCustomer = enquiry.CustomerId == currentUserId;
        bool isHost = await _db.OrganizationMemberships.AnyAsync(m => m.OrganizationId == enquiry.Property.OrganizationId && m.UserId == currentUserId);

        if (!isCustomer && !isHost) return Forbid();

        var msg = new EnquiryMessage
        {
            Id = Guid.NewGuid(),
            EnquiryId = enquiry.Id,
            SenderUserId = currentUserId,
            Message = req.Message.Trim(),
            SentAtUtc = DateTime.UtcNow
        };

        if (isHost && enquiry.Status == "Submitted")
        {
            enquiry.Status = "Responded";
        }

        await _db.EnquiryMessages.AddAsync(msg);
        await _db.SaveChangesAsync();

        // Notify other party
        Guid recipientId = isCustomer
            ? (await _db.OrganizationMemberships.FirstOrDefaultAsync(m => m.OrganizationId == enquiry.Property.OrganizationId && m.Role == "Owner"))?.UserId ?? Guid.Empty
            : enquiry.CustomerId;

        if (recipientId != Guid.Empty)
        {
            await _notifications.CreateNotificationAsync(
                recipientId,
                "New Enquiry Message",
                $"New message regarding stay at {enquiry.Property.Name}.",
                "Enquiry",
                isCustomer ? "/owner/enquiries" : "/enquiries"
            );
        }

        return await GetEnquiryById(enquiry.Id);
    }

    private static EnquiryResponseDto MapToDto(Enquiry e)
    {
        return new EnquiryResponseDto(
            e.Id,
            e.PropertyId,
            e.Property.Name,
            e.Property.Slug,
            e.Customer.FullName,
            e.RequestedCheckIn,
            e.RequestedCheckOut,
            e.GuestsCount,
            e.Status,
            e.CreatedAtUtc,
            e.Messages.OrderBy(m => m.SentAtUtc).Select(m => new EnquiryMessageDto(
                m.Id,
                m.SenderUserId,
                m.SenderUser.FullName,
                m.SenderUser.Role,
                m.Message,
                m.SentAtUtc
            )).ToList()
        );
    }
}
