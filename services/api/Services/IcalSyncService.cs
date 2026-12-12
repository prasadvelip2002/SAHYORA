using System;
using System.Collections.Generic;
using System.Globalization;
using System.Linq;
using System.Net.Http;
using System.Threading;
using System.Threading.Tasks;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Hosting;
using Microsoft.Extensions.Logging;
using Aavora.Api.Data;
using Aavora.Api.Domain;
using Aavora.Api.DTOs;

namespace Aavora.Api.Services;

public record ParsedIcalEvent(
    string Uid,
    DateOnly StartDate,
    DateOnly EndDate,
    string Summary,
    bool IsCancelled
);

public interface IIcalSyncService
{
    Task<IcalSyncResultDto> SyncFeedAsync(Guid feedId, CancellationToken ct = default);
    Task<int> SyncAllActiveFeedsAsync(CancellationToken ct = default);
}

public class IcalSyncService : IIcalSyncService
{
    private readonly AavoraDbContext _db;
    private readonly IHttpClientFactory _httpClientFactory;
    private readonly ILogger<IcalSyncService> _logger;

    public IcalSyncService(
        AavoraDbContext db,
        IHttpClientFactory httpClientFactory,
        ILogger<IcalSyncService> logger)
    {
        _db = db;
        _httpClientFactory = httpClientFactory;
        _logger = logger;
    }

    public async Task<int> SyncAllActiveFeedsAsync(CancellationToken ct = default)
    {
        var activeIds = await _db.ExternalCalendarFeeds
            .Where(f => f.IsActive)
            .Select(f => f.Id)
            .ToListAsync(ct);

        int count = 0;
        foreach (var id in activeIds)
        {
            if (ct.IsCancellationRequested) break;
            try
            {
                await SyncFeedAsync(id, ct);
                count++;
            }
            catch (Exception ex)
            {
                _logger.LogWarning(ex, "Scheduled iCal sync failed for feed {FeedId}", id);
            }
        }
        return count;
    }

    public async Task<IcalSyncResultDto> SyncFeedAsync(Guid feedId, CancellationToken ct = default)
    {
        var feed = await _db.ExternalCalendarFeeds
            .Include(f => f.AccommodationUnit)
                .ThenInclude(u => u.Property)
            .FirstOrDefaultAsync(f => f.Id == feedId, ct);

        if (feed == null)
        {
            throw new KeyNotFoundException("External calendar feed not found.");
        }

        var now = DateTime.UtcNow;

        if (!Uri.TryCreate(feed.FeedUrl.Trim(), UriKind.Absolute, out var feedUri) ||
            !await PropertyImportService.IsPublicHttpUrlAsync(feedUri))
        {
            feed.Status = "Error";
            feed.LastSyncError = "Invalid or non-public iCal URL. Only public http/https .ics links are supported.";
            feed.UpdatedAtUtc = now;
            await _db.SaveChangesAsync(ct);

            return new IcalSyncResultDto(feed.Id, feed.Status, feed.EventsSyncedCount, feed.LastConflictNote, feed.LastSyncError, now);
        }

        feed.Status = "Syncing";
        await _db.SaveChangesAsync(ct);

        string icsBody;
        try
        {
            var client = _httpClientFactory.CreateClient();
            client.Timeout = TimeSpan.FromSeconds(12);
            client.DefaultRequestHeaders.UserAgent.ParseAdd("KaravaliGo-iCalSync/1.0");

            using var resp = await client.GetAsync(feedUri, ct);
            if (!resp.IsSuccessStatusCode)
            {
                string reason = (int)resp.StatusCode == 404 || (int)resp.StatusCode == 410
                    ? $"HTTP {(int)resp.StatusCode}: Calendar feed URL has expired or was removed by provider."
                    : $"HTTP {(int)resp.StatusCode}: Could not fetch calendar feed.";
                feed.Status = "Error";
                feed.LastSyncError = reason;
                feed.UpdatedAtUtc = now;
                await _db.SaveChangesAsync(ct);

                return new IcalSyncResultDto(feed.Id, feed.Status, feed.EventsSyncedCount, feed.LastConflictNote, feed.LastSyncError, now);
            }

            icsBody = await resp.Content.ReadAsStringAsync(ct);
        }
        catch (Exception ex)
        {
            feed.Status = "Error";
            feed.LastSyncError = $"Network error fetching feed: {ex.Message}";
            feed.UpdatedAtUtc = now;
            await _db.SaveChangesAsync(ct);

            return new IcalSyncResultDto(feed.Id, feed.Status, feed.EventsSyncedCount, feed.LastConflictNote, feed.LastSyncError, now);
        }

        if (!IsValidIcalDocument(icsBody))
        {
            feed.Status = "Error";
            feed.LastSyncError = "Feed response is not a valid VCALENDAR (.ics) document. Check if the export link expired.";
            feed.UpdatedAtUtc = now;
            await _db.SaveChangesAsync(ct);

            return new IcalSyncResultDto(feed.Id, feed.Status, feed.EventsSyncedCount, feed.LastConflictNote, feed.LastSyncError, now);
        }

        var parsedEvents = ParseIcalEvents(icsBody)
            .Where(e => !e.IsCancelled && e.EndDate > e.StartDate)
            .ToList();

        // Deduplicate by UID (or Start-End range if UID missing)
        var dedupedEvents = parsedEvents
            .GroupBy(e => !string.IsNullOrWhiteSpace(e.Uid) ? e.Uid : $"{e.StartDate:yyyyMMdd}-{e.EndDate:yyyyMMdd}")
            .Select(g => g.First())
            .ToList();

        // Check confirmed / active internal bookings — NEVER overwrite or cancel them!
        var activeInternalBookings = await _db.BookingItems
            .Include(bi => bi.Booking)
            .Where(bi => bi.AccommodationUnitId == feed.AccommodationUnitId)
            .Where(bi => bi.Booking.Status == "Confirmed" ||
                         bi.Booking.Status == "CheckedIn" ||
                         (bi.Booking.Status == "PendingPayment" && bi.Booking.HoldExpiresAtUtc > now))
            .Select(bi => new
            {
                bi.Booking.BookingReference,
                bi.Booking.CheckInDate,
                bi.Booking.CheckOutDate,
                bi.Booking.Status
            })
            .ToListAsync(ct);

        var conflictMessages = new List<string>();
        var existingFeedBlocks = await _db.AvailabilityBlocks
            .Where(b => b.SourceFeedId == feed.Id)
            .ToListAsync(ct);

        var incomingUids = new HashSet<string>(StringComparer.Ordinal);
        int syncedCount = 0;

        foreach (var evt in dedupedEvents)
        {
            string uidKey = !string.IsNullOrWhiteSpace(evt.Uid)
                ? evt.Uid
                : $"{evt.StartDate:yyyyMMdd}-{evt.EndDate:yyyyMMdd}";
            incomingUids.Add(uidKey);

            // Detect overlap with existing confirmed/checked-in Karavali Go booking
            var conflictingBooking = activeInternalBookings.FirstOrDefault(b =>
                b.CheckInDate < evt.EndDate && b.CheckOutDate > evt.StartDate);

            if (conflictingBooking != null)
            {
                conflictMessages.Add(
                    $"{evt.StartDate:yyyy-MM-dd} to {evt.EndDate:yyyy-MM-dd} overlaps {conflictingBooking.Status} booking {conflictingBooking.BookingReference} (existing booking preserved).");
            }

            string blockReason = string.IsNullOrWhiteSpace(evt.Summary)
                ? $"{feed.ProviderName} Sync"
                : $"{feed.ProviderName}: {evt.Summary}";
            if (blockReason.Length > 180) blockReason = blockReason[..180];

            var existingBlock = existingFeedBlocks.FirstOrDefault(b => b.ExternalEventUid == uidKey);
            if (existingBlock != null)
            {
                existingBlock.StartDate = evt.StartDate;
                existingBlock.EndDate = evt.EndDate;
                existingBlock.Reason = blockReason;
            }
            else
            {
                // Avoid inserting duplicate overlapping iCal block from same feed
                bool duplicateRange = await _db.AvailabilityBlocks.AnyAsync(b =>
                    b.SourceFeedId == feed.Id &&
                    b.StartDate == evt.StartDate &&
                    b.EndDate == evt.EndDate, ct);

                if (!duplicateRange)
                {
                    await _db.AvailabilityBlocks.AddAsync(new AvailabilityBlock
                    {
                        Id = Guid.NewGuid(),
                        AccommodationUnitId = feed.AccommodationUnitId,
                        StartDate = evt.StartDate,
                        EndDate = evt.EndDate,
                        Reason = blockReason,
                        Source = "iCal",
                        SourceFeedId = feed.Id,
                        ExternalEventUid = uidKey,
                        CreatedAtUtc = now
                    }, ct);
                }
            }
            syncedCount++;
        }

        // Remove blocks from THIS feed only if removed/cancelled on external channel
        // (never removes Manual blocks or blocks from other feeds, and never removes Bookings!)
        var obsoleteBlocks = existingFeedBlocks
            .Where(b => b.ExternalEventUid == null || !incomingUids.Contains(b.ExternalEventUid))
            .ToList();

        if (obsoleteBlocks.Count > 0)
        {
            _db.AvailabilityBlocks.RemoveRange(obsoleteBlocks);
        }

        feed.Status = feed.IsActive ? "Connected" : "Paused";
        feed.LastSyncedAtUtc = now;
        feed.LastSyncError = null;
        feed.LastConflictNote = conflictMessages.Count > 0
            ? string.Join(" | ", conflictMessages.Take(3))
            : null;
        feed.EventsSyncedCount = syncedCount;
        feed.UpdatedAtUtc = now;

        await _db.SaveChangesAsync(ct);

        return new IcalSyncResultDto(
            feed.Id,
            feed.Status,
            feed.EventsSyncedCount,
            feed.LastConflictNote,
            null,
            now
        );
    }

    public static bool IsValidIcalDocument(string content) =>
        !string.IsNullOrWhiteSpace(content) &&
        content.Contains("BEGIN:VCALENDAR", StringComparison.OrdinalIgnoreCase) &&
        content.Contains("END:VCALENDAR", StringComparison.OrdinalIgnoreCase);

    public static List<ParsedIcalEvent> ParseIcalEvents(string rawIcs)
    {
        var results = new List<ParsedIcalEvent>();
        if (!IsValidIcalDocument(rawIcs)) return results;

        // Unfold RFC 5545 folded lines (\r\n followed by space/tab, or \n followed by space/tab)
        string unfolded = rawIcs
            .Replace("\r\n ", "")
            .Replace("\r\n\t", "")
            .Replace("\n ", "")
            .Replace("\n\t", "");

        var lines = unfolded.Split(new[] { "\r\n", "\n" }, StringSplitOptions.RemoveEmptyEntries);

        bool inEvent = false;
        string uid = string.Empty;
        string summary = string.Empty;
        string status = string.Empty;
        DateOnly? dtStart = null;
        DateOnly? dtEnd = null;

        foreach (var rawLine in lines)
        {
            var line = rawLine.Trim();
            if (line.Equals("BEGIN:VEVENT", StringComparison.OrdinalIgnoreCase))
            {
                inEvent = true;
                uid = string.Empty;
                summary = string.Empty;
                status = string.Empty;
                dtStart = null;
                dtEnd = null;
                continue;
            }

            if (line.Equals("END:VEVENT", StringComparison.OrdinalIgnoreCase))
            {
                if (inEvent && dtStart.HasValue)
                {
                    var effectiveEnd = dtEnd.HasValue && dtEnd.Value > dtStart.Value
                        ? dtEnd.Value
                        : dtStart.Value.AddDays(1);

                    results.Add(new ParsedIcalEvent(
                        uid,
                        dtStart.Value,
                        effectiveEnd,
                        summary,
                        status.Equals("CANCELLED", StringComparison.OrdinalIgnoreCase)
                    ));
                }
                inEvent = false;
                continue;
            }

            if (!inEvent) continue;

            int colonIdx = line.IndexOf(':');
            if (colonIdx <= 0) continue;

            string keyPart = line[..colonIdx].ToUpperInvariant();
            string propName = keyPart.Split(';')[0];
            string valPart = line[(colonIdx + 1)..].Trim();

            switch (propName)
            {
                case "UID":
                    uid = valPart;
                    break;
                case "SUMMARY":
                    summary = valPart.Replace("\\,", ",").Replace("\\n", " ").Trim();
                    break;
                case "STATUS":
                    status = valPart;
                    break;
                case "DTSTART":
                    dtStart = ParseIcalDate(valPart);
                    break;
                case "DTEND":
                    dtEnd = ParseIcalDate(valPart);
                    break;
            }
        }

        return results;
    }

    private static DateOnly? ParseIcalDate(string raw)
    {
        if (string.IsNullOrWhiteSpace(raw)) return null;
        string digits = raw.Trim();
        if (digits.Length >= 8)
        {
            string datePart = digits[..8];
            if (DateOnly.TryParseExact(datePart, "yyyyMMdd", CultureInfo.InvariantCulture, DateTimeStyles.None, out var d))
            {
                return d;
            }
        }
        if (DateOnly.TryParse(digits, CultureInfo.InvariantCulture, out var parsed))
        {
            return parsed;
        }
        return null;
    }
}

public class IcalBackgroundSyncService : BackgroundService
{
    private static readonly TimeSpan SyncInterval = TimeSpan.FromMinutes(20);
    private readonly IServiceScopeFactory _scopeFactory;
    private readonly ILogger<IcalBackgroundSyncService> _logger;

    public IcalBackgroundSyncService(
        IServiceScopeFactory scopeFactory,
        ILogger<IcalBackgroundSyncService> logger)
    {
        _scopeFactory = scopeFactory;
        _logger = logger;
    }

    protected override async Task ExecuteAsync(CancellationToken stoppingToken)
    {
        // Short initial delay after startup before first background sweep
        await Task.Delay(TimeSpan.FromSeconds(30), stoppingToken);

        while (!stoppingToken.IsCancellationRequested)
        {
            try
            {
                using var scope = _scopeFactory.CreateScope();
                var syncService = scope.ServiceProvider.GetRequiredService<IIcalSyncService>();
                int synced = await syncService.SyncAllActiveFeedsAsync(stoppingToken);
                if (synced > 0)
                {
                    _logger.LogInformation("Karavali Go iCal background sync completed for {Count} active feeds.", synced);
                }
            }
            catch (OperationCanceledException)
            {
                break;
            }
            catch (Exception ex)
            {
                _logger.LogWarning(ex, "Error during background iCal availability sync.");
            }

            await Task.Delay(SyncInterval, stoppingToken);
        }
    }
}
