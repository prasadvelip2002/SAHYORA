using System;
using System.Collections.Generic;
using System.Globalization;
using System.Linq;
using System.Net;
using System.Net.Http;
using System.Net.Sockets;
using System.Text;
using System.Text.Json;
using System.Text.RegularExpressions;
using System.Threading.Tasks;
using Microsoft.Extensions.Configuration;
using Aavora.Api.DTOs;

namespace Aavora.Api.Services;

public interface IPropertyImportService
{
    Task<ImportedPropertyDraftDto> ImportPreviewAsync(ImportPropertyPreviewRequest req);
}

public class PropertyImportService : IPropertyImportService
{
    private readonly IHttpClientFactory _httpClientFactory;

    private static readonly (string Keyword, string Label)[] AmenityCatalog =
    {
        ("wifi", "WiFi"),
        ("wi-fi", "WiFi"),
        ("parking", "Free Parking"),
        ("breakfast", "Breakfast Included"),
        ("pool", "Swimming Pool"),
        ("air conditioning", "Air Conditioning"),
        ("campfire", "Campfire"),
        ("bonfire", "Campfire"),
        ("restaurant", "Homecooked Meals"),
        ("dining", "Homecooked Meals"),
        ("hot water", "Hot Water"),
        ("river", "River Access"),
        ("beach", "Beach Access"),
        ("yoga", "Yoga & Wellness"),
        ("ayurveda", "Ayurvedic Treatments"),
        ("kayak", "Kayak Rental"),
        ("trek", "Guided Trek"),
        ("forest", "Forest View"),
        ("spa", "Spa"),
    };

    public PropertyImportService(IHttpClientFactory httpClientFactory)
    {
        _httpClientFactory = httpClientFactory;
    }

    public async Task<ImportedPropertyDraftDto> ImportPreviewAsync(ImportPropertyPreviewRequest req)
    {
        var warnings = new List<string>();
        var images = new List<ImportedPhotoDraftDto>();
        var amenities = new HashSet<string>(StringComparer.OrdinalIgnoreCase);

        string? name = null;
        string? tagline = null;
        string? description = null;
        string? addressLine = null;
        decimal? latitude = null;
        decimal? longitude = null;
        string? contactPhone = null;
        string? officialWebsiteUrl = null;
        string? googlePlaceId = null;
        string? googleMapsUri = null;
        bool googleAttributionRequired = false;

        // 1. Extract free coordinates and resort title from a shared Maps link (zero API keys / zero paid calls)
        if (!string.IsNullOrWhiteSpace(req.GoogleMapsUrl))
        {
            string rawMaps = req.GoogleMapsUrl.Trim();
            if (rawMaps.StartsWith("http://", StringComparison.OrdinalIgnoreCase) ||
                rawMaps.StartsWith("https://", StringComparison.OrdinalIgnoreCase))
            {
                string resolvedUrl = await ResolveShortMapsUrlAsync(rawMaps);
                if (resolvedUrl.Contains("google.com/maps", StringComparison.OrdinalIgnoreCase) ||
                    resolvedUrl.Contains("goo.gl/maps", StringComparison.OrdinalIgnoreCase))
                {
                    googleMapsUri = resolvedUrl;
                }

                var parsedMaps = ExtractGoogleMapsHints(resolvedUrl);
                if (!string.IsNullOrWhiteSpace(parsedMaps.PlaceId))
                    googlePlaceId = parsedMaps.PlaceId;
                if (parsedMaps.Lat.HasValue && parsedMaps.Lng.HasValue)
                {
                    latitude = parsedMaps.Lat;
                    longitude = parsedMaps.Lng;
                }
                if (string.IsNullOrWhiteSpace(name) && !string.IsNullOrWhiteSpace(parsedMaps.PlaceName))
                {
                    name = parsedMaps.PlaceName;
                }
            }

            if (!latitude.HasValue || !longitude.HasValue)
            {
                warnings.Add("Coordinates could not be extracted automatically from that link; please enter Latitude and Longitude manually.");
            }
        }

        // 2. Fetch Official Resort Website Metadata (owner URL or websiteUri discovered via Places)
        string? targetWebsite = !string.IsNullOrWhiteSpace(req.WebsiteUrl)
            ? req.WebsiteUrl.Trim()
            : officialWebsiteUrl;

        if (!string.IsNullOrWhiteSpace(targetWebsite))
        {
            if (!targetWebsite.StartsWith("http://", StringComparison.OrdinalIgnoreCase) &&
                !targetWebsite.StartsWith("https://", StringComparison.OrdinalIgnoreCase))
            {
                targetWebsite = "https://" + targetWebsite;
            }

            officialWebsiteUrl ??= targetWebsite;

            var webMeta = await FetchWebsiteMetadataAsync(targetWebsite, warnings);
            if (webMeta != null)
            {
                officialWebsiteUrl = webMeta.CanonicalUrl ?? officialWebsiteUrl;
                name ??= webMeta.Title;
                tagline ??= webMeta.Tagline;
                if (string.IsNullOrWhiteSpace(description) && !string.IsNullOrWhiteSpace(webMeta.Description))
                {
                    description = webMeta.Description;
                }
                if (string.IsNullOrWhiteSpace(addressLine) && !string.IsNullOrWhiteSpace(webMeta.Address))
                {
                    addressLine = webMeta.Address;
                }
                if (!latitude.HasValue && webMeta.Lat.HasValue) latitude = webMeta.Lat;
                if (!longitude.HasValue && webMeta.Lng.HasValue) longitude = webMeta.Lng;
                if (string.IsNullOrWhiteSpace(contactPhone) && !string.IsNullOrWhiteSpace(webMeta.Phone))
                {
                    contactPhone = webMeta.Phone;
                }
                foreach (var a in webMeta.Amenities)
                {
                    amenities.Add(a);
                }
                foreach (var imgUrl in webMeta.ImageUrls)
                {
                    if (images.Count >= 12) break;
                    if (!images.Any(x => x.ImageUrl.Equals(imgUrl, StringComparison.OrdinalIgnoreCase)))
                    {
                        images.Add(new ImportedPhotoDraftDto(
                            imgUrl,
                            "Imported from Official Resort Website",
                            "OfficialWebsite",
                            null
                        ));
                    }
                }
            }
        }

        if (string.IsNullOrWhiteSpace(name) &&
            string.IsNullOrWhiteSpace(addressLine) &&
            !latitude.HasValue &&
            images.Count == 0)
        {
            warnings.Add("No structured resort details could be imported automatically from the supplied link. Please verify the URL or fill in the draft details manually.");
        }

        return new ImportedPropertyDraftDto(
            Name: name ?? string.Empty,
            Tagline: tagline ?? string.Empty,
            Description: description ?? string.Empty,
            AddressLine: addressLine ?? string.Empty,
            Latitude: latitude,
            Longitude: longitude,
            ContactPhone: contactPhone,
            OfficialWebsiteUrl: officialWebsiteUrl,
            GooglePlaceId: googlePlaceId,
            GoogleMapsUri: googleMapsUri,
            GoogleAttributionRequired: false,
            SourceAttributionText: !string.IsNullOrWhiteSpace(officialWebsiteUrl)
                ? "Imported with owner permission from Official Website"
                : null,
            Amenities: amenities.ToList(),
            Photos: images,
            Warnings: warnings
        );
    }

    private async Task<string> ResolveShortMapsUrlAsync(string rawUrl)
    {
        if (!Uri.TryCreate(rawUrl, UriKind.Absolute, out var uri)) return rawUrl;
        if (!uri.Host.EndsWith("goo.gl", StringComparison.OrdinalIgnoreCase)) return rawUrl;

        if (!await IsPublicHttpUrlAsync(uri)) return rawUrl;

        try
        {
            using var handler = new HttpClientHandler { AllowAutoRedirect = false };
            using var client = new HttpClient(handler) { Timeout = TimeSpan.FromSeconds(6) };
            client.DefaultRequestHeaders.UserAgent.ParseAdd("KaravaliGo-OwnerImport/1.0");
            using var resp = await client.GetAsync(uri, HttpCompletionOption.ResponseHeadersRead);
            if ((int)resp.StatusCode >= 300 && (int)resp.StatusCode < 400 && resp.Headers.Location != null)
            {
                var target = resp.Headers.Location.IsAbsoluteUri
                    ? resp.Headers.Location
                    : new Uri(uri, resp.Headers.Location);
                return target.ToString();
            }
        }
        catch
        {
            // Keep original URL on redirect lookup failure
        }
        return rawUrl;
    }

    public static (string? PlaceId, string? PlaceName, decimal? Lat, decimal? Lng) ExtractGoogleMapsHints(string url)
    {
        string? placeId = null;
        string? placeName = null;
        decimal? lat = null;
        decimal? lng = null;

        var pidMatch = Regex.Match(url, @"[?&]place_id=([A-Za-z0-9_-]+)");
        if (pidMatch.Success) placeId = pidMatch.Groups[1].Value;

        var atMatch = Regex.Match(url, @"@(-?\d+(?:\.\d+)?),(-?\d+(?:\.\d+)?)");
        if (atMatch.Success &&
            decimal.TryParse(atMatch.Groups[1].Value, NumberStyles.Float, CultureInfo.InvariantCulture, out var la) &&
            decimal.TryParse(atMatch.Groups[2].Value, NumberStyles.Float, CultureInfo.InvariantCulture, out var ln))
        {
            lat = la;
            lng = ln;
        }
        else
        {
            var dataMatch = Regex.Match(url, @"!3d(-?\d+(?:\.\d+)?)!4d(-?\d+(?:\.\d+)?)");
            if (dataMatch.Success &&
                decimal.TryParse(dataMatch.Groups[1].Value, NumberStyles.Float, CultureInfo.InvariantCulture, out var dla) &&
                decimal.TryParse(dataMatch.Groups[2].Value, NumberStyles.Float, CultureInfo.InvariantCulture, out var dln))
            {
                lat = dla;
                lng = dln;
            }
            else
            {
                var qMatch = Regex.Match(url, @"[?&](?:q|query|ll)=(-?\d+(?:\.\d+)?),(-?\d+(?:\.\d+)?)");
                if (qMatch.Success &&
                    decimal.TryParse(qMatch.Groups[1].Value, NumberStyles.Float, CultureInfo.InvariantCulture, out var qla) &&
                    decimal.TryParse(qMatch.Groups[2].Value, NumberStyles.Float, CultureInfo.InvariantCulture, out var qln))
                {
                    lat = qla;
                    lng = qln;
                }
            }
        }

        var placeSegMatch = Regex.Match(url, @"/maps/place/([^/@?#]+)");
        if (placeSegMatch.Success)
        {
            placeName = Uri.UnescapeDataString(placeSegMatch.Groups[1].Value).Replace('+', ' ').Trim();
        }
        else if (!lat.HasValue)
        {
            var qNameMatch = Regex.Match(url, @"[?&](?:q|query)=([^&]+)");
            if (qNameMatch.Success)
            {
                placeName = Uri.UnescapeDataString(qNameMatch.Groups[1].Value).Replace('+', ' ').Trim();
            }
        }

        return (placeId, placeName, lat, lng);
    }

    private sealed class WebsiteMetadataResult
    {
        public string? CanonicalUrl { get; set; }
        public string? Title { get; set; }
        public string? Tagline { get; set; }
        public string? Description { get; set; }
        public string? Address { get; set; }
        public decimal? Lat { get; set; }
        public decimal? Lng { get; set; }
        public string? Phone { get; set; }
        public List<string> Amenities { get; } = new();
        public List<string> ImageUrls { get; } = new();
    }

    private async Task<WebsiteMetadataResult?> FetchWebsiteMetadataAsync(string url, List<string> warnings)
    {
        if (!Uri.TryCreate(url, UriKind.Absolute, out var uri))
        {
            warnings.Add("Website URL is not valid.");
            return null;
        }

        if (!await IsPublicHttpUrlAsync(uri))
        {
            warnings.Add("Website URL blocked by security policy (only public http/https URLs are allowed).");
            return null;
        }

        try
        {
            var client = _httpClientFactory.CreateClient();
            client.Timeout = TimeSpan.FromSeconds(8);
            client.DefaultRequestHeaders.UserAgent.ParseAdd("KaravaliGo-OwnerImport/1.0 (+https://karavaligo.in)");

            using var resp = await client.GetAsync(uri);
            if (!resp.IsSuccessStatusCode)
            {
                warnings.Add($"Official website returned HTTP {(int)resp.StatusCode}.");
                return null;
            }

            var html = await resp.Content.ReadAsStringAsync();
            if (html.Length > 1_500_000) html = html[..1_500_000];

            var result = ParseWebsiteHtmlMetadata(html, uri);
            return result;
        }
        catch (Exception ex)
        {
            warnings.Add($"Could not read website metadata: {ex.Message}");
            return null;
        }
    }

    public static WebsiteMetadataResult ParseWebsiteHtmlMetadata(string html, Uri baseUri)
    {
        var result = new WebsiteMetadataResult { CanonicalUrl = baseUri.ToString() };

        // 1. Parse JSON-LD LodgingBusiness / Hotel / Resort schemas
        foreach (Match m in Regex.Matches(html, @"<script[^>]+type=[""']application/ld\+json[""'][^>]*>([\s\S]*?)</script>", RegexOptions.IgnoreCase))
        {
            try
            {
                using var doc = JsonDocument.Parse(m.Groups[1].Value.Trim());
                InspectJsonLdElement(doc.RootElement, result, baseUri);
            }
            catch
            {
                // Skip malformed JSON-LD block
            }
        }

        // 2. OpenGraph / Standard Meta Tags
        result.Title ??= ExtractMetaContent(html, "og:title") ?? ExtractTagText(html, "title");
        var metaDesc = ExtractMetaContent(html, "og:description") ?? ExtractMetaContent(html, "description");
        if (string.IsNullOrWhiteSpace(result.Description)) result.Description = metaDesc;
        else if (string.IsNullOrWhiteSpace(result.Tagline) && !string.IsNullOrWhiteSpace(metaDesc) && metaDesc.Length <= 180)
            result.Tagline = metaDesc;

        foreach (string metaName in new[] { "og:image", "twitter:image", "og:image:url" })
        {
            foreach (var imgVal in ExtractAllMetaContents(html, metaName))
            {
                AddNormalizedImage(imgVal, baseUri, result.ImageUrls);
            }
        }

        // Extract additional property gallery images from <img> tags (src / data-src)
        foreach (Match m in Regex.Matches(html, @"<img[^>]+(?:data-src|src)=[""']([^""']+)[""']", RegexOptions.IgnoreCase).Cast<Match>())
        {
            if (result.ImageUrls.Count >= 12) break;
            string src = m.Groups[1].Value.Trim();
            if (string.IsNullOrWhiteSpace(src) ||
                src.StartsWith("data:", StringComparison.OrdinalIgnoreCase) ||
                src.Contains("logo", StringComparison.OrdinalIgnoreCase) ||
                src.Contains("icon", StringComparison.OrdinalIgnoreCase) ||
                src.Contains("favicon", StringComparison.OrdinalIgnoreCase) ||
                src.Contains("avatar", StringComparison.OrdinalIgnoreCase) ||
                src.Contains("sprite", StringComparison.OrdinalIgnoreCase) ||
                src.Contains("pixel", StringComparison.OrdinalIgnoreCase) ||
                src.Contains("badge", StringComparison.OrdinalIgnoreCase) ||
                src.EndsWith(".svg", StringComparison.OrdinalIgnoreCase) ||
                src.EndsWith(".gif", StringComparison.OrdinalIgnoreCase))
            {
                continue;
            }
            AddNormalizedImage(src, baseUri, result.ImageUrls);
        }

        // Detect hospitality amenities from metadata text cleanly
        string textCorpus = $"{result.Title} {result.Description} {html[..Math.Min(html.Length, 40000)]}".ToLowerInvariant();
        foreach (var (keyword, label) in AmenityCatalog)
        {
            if (textCorpus.Contains(keyword, StringComparison.OrdinalIgnoreCase) &&
                !result.Amenities.Contains(label, StringComparer.OrdinalIgnoreCase))
            {
                result.Amenities.Add(label);
            }
        }

        return result;
    }

    private static void InspectJsonLdElement(JsonElement el, WebsiteMetadataResult result, Uri baseUri)
    {
        if (el.ValueKind == JsonValueKind.Array)
        {
            foreach (var item in el.EnumerateArray())
                InspectJsonLdElement(item, result, baseUri);
            return;
        }
        if (el.ValueKind != JsonValueKind.Object) return;

        if (el.TryGetProperty("@graph", out var graph))
        {
            InspectJsonLdElement(graph, result, baseUri);
        }

        string? typeVal = el.TryGetProperty("@type", out var t) ? t.ToString() : null;
        bool isLodging = typeVal != null && (
            typeVal.Contains("Hotel", StringComparison.OrdinalIgnoreCase) ||
            typeVal.Contains("Lodging", StringComparison.OrdinalIgnoreCase) ||
            typeVal.Contains("Resort", StringComparison.OrdinalIgnoreCase) ||
            typeVal.Contains("Campground", StringComparison.OrdinalIgnoreCase) ||
            typeVal.Contains("BedAndBreakfast", StringComparison.OrdinalIgnoreCase) ||
            typeVal.Contains("LocalBusiness", StringComparison.OrdinalIgnoreCase));

        if (!isLodging) return;

        if (el.TryGetProperty("name", out var n) && n.ValueKind == JsonValueKind.String)
            result.Title ??= WebUtility.HtmlDecode(n.GetString());

        if (el.TryGetProperty("description", out var d) && d.ValueKind == JsonValueKind.String)
            result.Description ??= WebUtility.HtmlDecode(d.GetString());

        if (el.TryGetProperty("telephone", out var tel) && tel.ValueKind == JsonValueKind.String)
            result.Phone ??= tel.GetString();

        if (el.TryGetProperty("address", out var addr))
        {
            if (addr.ValueKind == JsonValueKind.String)
            {
                result.Address ??= addr.GetString();
            }
            else if (addr.ValueKind == JsonValueKind.Object)
            {
                var parts = new[] { "streetAddress", "addressLocality", "addressRegion", "postalCode" }
                    .Select(k => addr.TryGetProperty(k, out var p) && p.ValueKind == JsonValueKind.String ? p.GetString() : null)
                    .Where(v => !string.IsNullOrWhiteSpace(v));
                string joined = string.Join(", ", parts);
                if (!string.IsNullOrWhiteSpace(joined)) result.Address ??= joined;
            }
        }

        if (el.TryGetProperty("geo", out var geo) && geo.ValueKind == JsonValueKind.Object)
        {
            if (geo.TryGetProperty("latitude", out var la) &&
                decimal.TryParse(la.ToString(), NumberStyles.Float, CultureInfo.InvariantCulture, out var dLat))
                result.Lat ??= dLat;
            if (geo.TryGetProperty("longitude", out var ln) &&
                decimal.TryParse(ln.ToString(), NumberStyles.Float, CultureInfo.InvariantCulture, out var dLng))
                result.Lng ??= dLng;
        }

        if (el.TryGetProperty("image", out var imgs))
        {
            if (imgs.ValueKind == JsonValueKind.String)
                AddNormalizedImage(imgs.GetString(), baseUri, result.ImageUrls);
            else if (imgs.ValueKind == JsonValueKind.Array)
            {
                foreach (var imgEl in imgs.EnumerateArray())
                {
                    if (imgEl.ValueKind == JsonValueKind.String)
                        AddNormalizedImage(imgEl.GetString(), baseUri, result.ImageUrls);
                    else if (imgEl.ValueKind == JsonValueKind.Object && imgEl.TryGetProperty("url", out var u))
                        AddNormalizedImage(u.GetString(), baseUri, result.ImageUrls);
                }
            }
        }
    }

    private static void AddNormalizedImage(string? raw, Uri baseUri, List<string> target)
    {
        if (string.IsNullOrWhiteSpace(raw) || target.Count >= 12) return;
        if (!Uri.TryCreate(baseUri, raw.Trim(), out var resolved)) return;
        if (resolved.Scheme != Uri.UriSchemeHttp && resolved.Scheme != Uri.UriSchemeHttps) return;
        string s = resolved.ToString();
        if (!target.Contains(s, StringComparer.OrdinalIgnoreCase))
            target.Add(s);
    }

    private static string? ExtractMetaContent(string html, string key) =>
        ExtractAllMetaContents(html, key).FirstOrDefault();

    private static IEnumerable<string> ExtractAllMetaContents(string html, string key)
    {
        var list = new List<string>();
        string escaped = Regex.Escape(key);
        var p1 = $@"<meta[^>]+(?:property|name)=[""']{escaped}[""'][^>]+content=[""']([^""']+)[""']";
        var p2 = $@"<meta[^>]+content=[""']([^""']+)[""'][^>]+(?:property|name)=[""']{escaped}[""']";
        foreach (Match m in Regex.Matches(html, p1, RegexOptions.IgnoreCase).Concat(Regex.Matches(html, p2, RegexOptions.IgnoreCase)))
        {
            var val = WebUtility.HtmlDecode(m.Groups[1].Value).Trim();
            if (!string.IsNullOrWhiteSpace(val)) list.Add(val);
        }
        return list;
    }

    private static string? ExtractTagText(string html, string tagName)
    {
        var m = Regex.Match(html, $@"<{tagName}[^>]*>([\s\S]*?)</{tagName}>", RegexOptions.IgnoreCase);
        if (!m.Success) return null;
        return WebUtility.HtmlDecode(Regex.Replace(m.Groups[1].Value, "<.*?>", "")).Trim();
    }

    public static async Task<bool> IsPublicHttpUrlAsync(Uri uri)
    {
        if (uri.Scheme != Uri.UriSchemeHttp && uri.Scheme != Uri.UriSchemeHttps) return false;
        if (uri.Host.Equals("localhost", StringComparison.OrdinalIgnoreCase) ||
            uri.Host.EndsWith(".local", StringComparison.OrdinalIgnoreCase) ||
            uri.Host.EndsWith(".internal", StringComparison.OrdinalIgnoreCase))
        {
            return false;
        }

        try
        {
            var ips = await Dns.GetHostAddressesAsync(uri.Host);
            if (ips.Length == 0) return false;
            foreach (var ip in ips)
            {
                if (IsPrivateOrReservedIp(ip)) return false;
            }
            return true;
        }
        catch
        {
            return false;
        }
    }

    private static bool IsPrivateOrReservedIp(IPAddress ip)
    {
        if (IPAddress.IsLoopback(ip)) return true;
        if (ip.AddressFamily == AddressFamily.InterNetwork)
        {
            var b = ip.GetAddressBytes();
            if (b[0] == 10) return true;
            if (b[0] == 127) return true;
            if (b[0] == 169 && b[1] == 254) return true;
            if (b[0] == 172 && b[1] >= 16 && b[1] <= 31) return true;
            if (b[0] == 192 && b[1] == 168) return true;
            if (b[0] == 0) return true;
        }
        else if (ip.IsIPv6LinkLocal || ip.IsIPv6SiteLocal || ip.IsIPv6Multicast)
        {
            return true;
        }
        return false;
    }
}
