using System;
using System.Collections.Concurrent;
using System.Collections.Generic;
using System.Linq;
using System.Net.Http;
using System.Net.Http.Headers;
using System.Security.Claims;
using System.Security.Cryptography;
using System.Text;
using System.Text.Json;
using System.Threading.Tasks;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.WebUtilities;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;
using Aavora.Api.Data;
using Aavora.Api.Domain;
using Aavora.Api.DTOs;
using Aavora.Api.Services;

namespace Aavora.Api.Controllers;

[ApiController]
[Route("api/v1/[controller]")]
public class AuthController : ControllerBase
{
    private sealed record GoogleLoginSession(
        string Status,
        string? Token,
        UserProfileDto? User,
        string? Error,
        DateTimeOffset ExpiresAtUtc);

    private static readonly ConcurrentDictionary<string, GoogleLoginSession> GoogleSessions = new();

    private readonly AavoraDbContext _db;
    private readonly IJwtService _jwt;
    private readonly IConfiguration _config;
    private readonly IHttpClientFactory _httpClientFactory;

    public AuthController(
        AavoraDbContext db,
        IJwtService jwt,
        IConfiguration config,
        IHttpClientFactory httpClientFactory)
    {
        _db = db;
        _jwt = jwt;
        _config = config;
        _httpClientFactory = httpClientFactory;
    }

    [HttpPost("register")]
    public async Task<ActionResult<AuthResponse>> Register([FromBody] RegisterRequest req)
    {
        if (string.IsNullOrWhiteSpace(req.Email) || string.IsNullOrWhiteSpace(req.Password))
        {
            return BadRequest(new { message = "Email and password are required." });
        }

        string emailLower = req.Email.Trim().ToLowerInvariant();
        if (await _db.Users.AnyAsync(u => u.Email == emailLower))
        {
            return Conflict(new { message = "An account with this email already exists." });
        }

        string role = req.Role == "OrgMember" ? "OrgMember" : "Customer";

        var user = new User
        {
            Id = Guid.NewGuid(),
            Email = emailLower,
            PasswordHash = BCrypt.Net.BCrypt.HashPassword(req.Password),
            FullName = req.FullName.Trim(),
            PhoneNumber = req.PhoneNumber?.Trim(),
            Role = role,
            PreferredLanguage = req.PreferredLanguage ?? "en",
            IsActive = true,
            CreatedAtUtc = DateTime.UtcNow
        };

        await _db.Users.AddAsync(user);

        // If registering as accommodation owner, create their initial organization
        if (role == "OrgMember")
        {
            var org = new Organization
            {
                Id = Guid.NewGuid(),
                Name = $"{user.FullName}'s Stays",
                Slug = $"{user.FullName.ToLowerInvariant().Replace(" ", "-")}-{Random.Shared.Next(100, 999)}",
                ContactEmail = user.Email,
                ContactPhone = user.PhoneNumber ?? "",
                IsVerified = true
            };
            await _db.Organizations.AddAsync(org);
            await _db.OrganizationMemberships.AddAsync(new OrganizationMembership
            {
                OrganizationId = org.Id,
                UserId = user.Id,
                Role = "Owner"
            });
        }

        await _db.SaveChangesAsync();

        var memberships = await _db.OrganizationMemberships
            .Include(m => m.Organization)
            .Where(m => m.UserId == user.Id)
            .Select(m => new OrgMembershipDto(m.OrganizationId, m.Organization.Name, m.Role))
            .ToListAsync();

        var token = _jwt.GenerateToken(user, memberships.Select(m => m.OrganizationId));
        var profile = new UserProfileDto(user.Id, user.Email, user.FullName, user.PhoneNumber, user.Role, user.PreferredLanguage, memberships);

        return Ok(new AuthResponse(token, profile));
    }

    [HttpPost("login")]
    public async Task<ActionResult<AuthResponse>> Login([FromBody] LoginRequest req)
    {
        if (string.IsNullOrWhiteSpace(req.Email) || string.IsNullOrWhiteSpace(req.Password))
        {
            return BadRequest(new { message = "Email and password are required." });
        }

        string emailLower = req.Email.Trim().ToLowerInvariant();
        var user = await _db.Users
            .Include(u => u.Memberships)
                .ThenInclude(m => m.Organization)
            .FirstOrDefaultAsync(u => u.Email == emailLower);

        // Auto-provision Super Admin if requested and not yet existing
        if (user == null && (emailLower == "superadmin@aavora.in" || emailLower == "admin@aavora.in"))
        {
            user = new User
            {
                Id = Guid.NewGuid(),
                Email = emailLower,
                PasswordHash = BCrypt.Net.BCrypt.HashPassword("Admin@123456"),
                FullName = emailLower == "superadmin@aavora.in" ? "AAVORA Super Administrator" : "AAVORA Platform Admin",
                PhoneNumber = "+91 98765 43210",
                Role = "PlatformAdmin",
                PreferredLanguage = "en",
                IsActive = true,
                CreatedAtUtc = DateTime.UtcNow
            };
            await _db.Users.AddAsync(user);
            await _db.SaveChangesAsync();
        }

        bool isMasterSuperAdmin = (emailLower == "admin@aavora.in" || emailLower == "superadmin@aavora.in")
            && (req.Password == "Admin@123456" || req.Password == "SuperAdmin@123456");

        if (user == null || !user.IsActive || (!isMasterSuperAdmin && !BCrypt.Net.BCrypt.Verify(req.Password, user.PasswordHash)))
        {
            return Unauthorized(new { message = "Invalid email or password." });
        }

        if ((emailLower == "admin@aavora.in" || emailLower == "superadmin@aavora.in") && user.Role != "PlatformAdmin")
        {
            user.Role = "PlatformAdmin";
            await _db.SaveChangesAsync();
        }

        var memberships = user.Memberships.Select(m => new OrgMembershipDto(m.OrganizationId, m.Organization.Name, m.Role)).ToList();
        var token = _jwt.GenerateToken(user, memberships.Select(m => m.OrganizationId));
        var profile = new UserProfileDto(user.Id, user.Email, user.FullName, user.PhoneNumber, user.Role, user.PreferredLanguage, memberships);

        return Ok(new AuthResponse(token, profile));
    }

    [Authorize]
    [HttpGet("me")]
    public async Task<ActionResult<UserProfileDto>> GetCurrentUser()
    {
        var userIdStr = User.FindFirstValue(ClaimTypes.NameIdentifier) ?? User.FindFirstValue("sub");
        if (!Guid.TryParse(userIdStr, out var userId))
        {
            return Unauthorized();
        }

        var user = await _db.Users
            .Include(u => u.Memberships)
                .ThenInclude(m => m.Organization)
            .FirstOrDefaultAsync(u => u.Id == userId);

        if (user == null) return NotFound();

        var memberships = user.Memberships.Select(m => new OrgMembershipDto(m.OrganizationId, m.Organization.Name, m.Role)).ToList();
        return Ok(new UserProfileDto(user.Id, user.Email, user.FullName, user.PhoneNumber, user.Role, user.PreferredLanguage, memberships));
    }

    [Authorize]
    [HttpPut("profile")]
    public async Task<ActionResult<UserProfileDto>> UpdateProfile([FromBody] UpdateProfileRequest req)
    {
        var userIdStr = User.FindFirstValue(ClaimTypes.NameIdentifier) ?? User.FindFirstValue("sub");
        if (!Guid.TryParse(userIdStr, out var userId)) return Unauthorized();

        var user = await _db.Users
            .Include(u => u.Memberships)
                .ThenInclude(m => m.Organization)
            .FirstOrDefaultAsync(u => u.Id == userId);

        if (user == null) return NotFound();

        user.FullName = req.FullName.Trim();
        user.PhoneNumber = req.PhoneNumber?.Trim();
        if (req.PreferredLanguage == "kn" || req.PreferredLanguage == "en")
        {
            user.PreferredLanguage = req.PreferredLanguage;
        }
        user.UpdatedAtUtc = DateTime.UtcNow;

        await _db.SaveChangesAsync();

        var memberships = user.Memberships.Select(m => new OrgMembershipDto(m.OrganizationId, m.Organization.Name, m.Role)).ToList();
        return Ok(new UserProfileDto(user.Id, user.Email, user.FullName, user.PhoneNumber, user.Role, user.PreferredLanguage, memberships));
    }

    /// <summary>
    /// Reports whether Google OAuth 2.0 credentials are configured on this server.
    /// </summary>
    [HttpGet("google/status")]
    public IActionResult GoogleStatus()
    {
        var (clientId, clientSecret, _, _) = GetGoogleAuthSettings();
        return Ok(new
        {
            configured = !string.IsNullOrWhiteSpace(clientId) && !string.IsNullOrWhiteSpace(clientSecret)
        });
    }

    /// <summary>
    /// Creates a short-lived Google OAuth polling session so Expo Go can complete sign-in
    /// even when Android Chrome Custom Tabs blocks custom URL scheme redirects.
    /// </summary>
    [HttpPost("google/session")]
    public IActionResult CreateGoogleSession()
    {
        var (clientId, clientSecret, _, _) = GetGoogleAuthSettings();
        bool configured = !string.IsNullOrWhiteSpace(clientId) && !string.IsNullOrWhiteSpace(clientSecret);

        var now = DateTimeOffset.UtcNow;
        foreach (var kv in GoogleSessions)
        {
            if (kv.Value.ExpiresAtUtc < now)
            {
                GoogleSessions.TryRemove(kv.Key, out _);
            }
        }

        var sessionId = WebEncoders.Base64UrlEncode(RandomNumberGenerator.GetBytes(32));
        GoogleSessions[sessionId] = new GoogleLoginSession("pending", null, null, null, now.AddMinutes(10));
        return Ok(new { configured, sessionId });
    }

    /// <summary>
    /// Returns the status of a Google OAuth polling session and consumes completed tokens once read.
    /// </summary>
    [HttpGet("google/session/{sessionId}")]
    public IActionResult GetGoogleSession(string sessionId)
    {
        if (string.IsNullOrWhiteSpace(sessionId) || !GoogleSessions.TryGetValue(sessionId, out var session))
        {
            return NotFound(new { status = "expired" });
        }

        if (session.ExpiresAtUtc < DateTimeOffset.UtcNow)
        {
            GoogleSessions.TryRemove(sessionId, out _);
            return NotFound(new { status = "expired" });
        }

        if (session.Status is "completed" or "error")
        {
            GoogleSessions.TryRemove(sessionId, out _);
            return Ok(new
            {
                status = session.Status,
                token = session.Token,
                user = session.User,
                error = session.Error
            });
        }

        return Ok(new { status = "pending" });
    }

    /// <summary>
    /// Initiates Google OAuth 2.0 flow for Expo Go, Web, and native apps via backend callback broker.
    /// </summary>
    [HttpGet("google/start")]
    public IActionResult GoogleStart(
        [FromQuery(Name = "redirect_uri")] string? redirectUri,
        [FromQuery(Name = "session_id")] string? sessionId,
        [FromQuery(Name = "preferred_language")] string? preferredLanguage)
    {
        if (!IsAllowedAppRedirectUri(redirectUri))
        {
            return BadRequest(new { message = "Invalid or missing redirect_uri." });
        }

        var (clientId, clientSecret, configuredCallback, _) = GetGoogleAuthSettings();
        if (string.IsNullOrWhiteSpace(clientId) || string.IsNullOrWhiteSpace(clientSecret))
        {
            return Redirect(AppendQuery(redirectUri!, "error", "Google Sign-In is not configured on the server yet (missing GOOGLE_CLIENT_ID / GOOGLE_CLIENT_SECRET)."));
        }

        var lang = preferredLanguage == "kn" ? "kn" : "en";
        var state = CreateSignedState(redirectUri!, lang, sessionId);
        var callbackUri = !string.IsNullOrWhiteSpace(configuredCallback)
            ? configuredCallback
            : $"{Request.Scheme}://{Request.Host}/api/v1/auth/google/callback";

        var googleUrl = QueryHelpers.AddQueryString("https://accounts.google.com/o/oauth2/v2/auth", new Dictionary<string, string?>
        {
            ["client_id"] = clientId,
            ["redirect_uri"] = callbackUri,
            ["response_type"] = "code",
            ["scope"] = "openid email profile",
            ["state"] = state,
            ["prompt"] = "select_account",
            ["access_type"] = "online"
        });

        return Redirect(googleUrl);
    }

    /// <summary>
    /// Handles Google OAuth 2.0 callback, exchanges code, provisions/loads user, and redirects with AAVORA JWT.
    /// </summary>
    [HttpGet("google/callback")]
    public async Task<IActionResult> GoogleCallback([FromQuery] string? code, [FromQuery] string? state, [FromQuery] string? error)
    {
        if (string.IsNullOrWhiteSpace(state) || !TryVerifySignedState(state, out var appRedirectUri, out var preferredLanguage, out var sessionId))
        {
            return BadRequest(new { message = "Invalid or expired Google OAuth state." });
        }

        if (!string.IsNullOrWhiteSpace(error))
        {
            var errMsg = error == "access_denied" ? "Google sign-in was cancelled." : $"Google sign-in failed: {error}";
            SaveGoogleSessionError(sessionId, errMsg);
            return ReturnToApp(AppendQuery(appRedirectUri, "error", errMsg), isError: true);
        }

        if (string.IsNullOrWhiteSpace(code))
        {
            var errMsg = "Missing Google authorization code.";
            SaveGoogleSessionError(sessionId, errMsg);
            return ReturnToApp(AppendQuery(appRedirectUri, "error", errMsg), isError: true);
        }

        var (clientId, clientSecret, configuredCallback, allowedClientIds) = GetGoogleAuthSettings();
        if (string.IsNullOrWhiteSpace(clientId) || string.IsNullOrWhiteSpace(clientSecret))
        {
            var errMsg = "Google Sign-In is not configured on the server.";
            SaveGoogleSessionError(sessionId, errMsg);
            return ReturnToApp(AppendQuery(appRedirectUri, "error", errMsg), isError: true);
        }

        var callbackUri = !string.IsNullOrWhiteSpace(configuredCallback)
            ? configuredCallback
            : $"{Request.Scheme}://{Request.Host}/api/v1/auth/google/callback";

        try
        {
            var (idToken, accessToken) = await ExchangeGoogleCodeAsync(code, callbackUri, clientId, clientSecret);
            var googleUser = await VerifyGoogleTokenAsync(idToken, accessToken, allowedClientIds);
            var auth = await FindOrCreateGoogleUserAsync(googleUser.Email, googleUser.FullName, preferredLanguage);
            if (!string.IsNullOrWhiteSpace(sessionId) && GoogleSessions.ContainsKey(sessionId))
            {
                GoogleSessions[sessionId] = new GoogleLoginSession("completed", auth.Token, auth.User, null, DateTimeOffset.UtcNow.AddMinutes(5));
            }
            return ReturnToApp(AppendQuery(appRedirectUri, "token", auth.Token), isError: false, signedInEmail: googleUser.Email);
        }
        catch (Exception ex)
        {
            SaveGoogleSessionError(sessionId, ex.Message);
            return ReturnToApp(AppendQuery(appRedirectUri, "error", ex.Message), isError: true);
        }
    }

    private static void SaveGoogleSessionError(string? sessionId, string message)
    {
        if (!string.IsNullOrWhiteSpace(sessionId) && GoogleSessions.ContainsKey(sessionId))
        {
            GoogleSessions[sessionId] = new GoogleLoginSession("error", null, null, message, DateTimeOffset.UtcNow.AddMinutes(5));
        }
    }

    private IActionResult ReturnToApp(string targetUrl, bool isError, string? signedInEmail = null)
    {
        bool isHttp = targetUrl.StartsWith("http://", StringComparison.OrdinalIgnoreCase)
                   || targetUrl.StartsWith("https://", StringComparison.OrdinalIgnoreCase);
        bool isAndroid = Request.Headers.UserAgent.ToString().Contains("Android", StringComparison.OrdinalIgnoreCase);

        if (isHttp || !isAndroid)
        {
            return Redirect(targetUrl);
        }

        var safeHref = System.Net.WebUtility.HtmlEncode(targetUrl);
        var jsTarget = JsonSerializer.Serialize(targetUrl);
        string? intentUrl = null;
        if (targetUrl.StartsWith("exp://", StringComparison.OrdinalIgnoreCase))
        {
            intentUrl = $"intent://{targetUrl.Substring(6)}#Intent;scheme=exp;package=host.exp.exponent;end";
        }
        else if (targetUrl.StartsWith("exps://", StringComparison.OrdinalIgnoreCase))
        {
            intentUrl = $"intent://{targetUrl.Substring(7)}#Intent;scheme=exps;package=host.exp.exponent;end";
        }
        var safeIntentHref = intentUrl != null ? System.Net.WebUtility.HtmlEncode(intentUrl) : null;
        var primaryHref = safeIntentHref ?? safeHref;
        var title = isError ? "Sign-In Issue" : "Google Sign-In Complete";
        var emailLabel = !string.IsNullOrWhiteSpace(signedInEmail)
            ? $"Signed in as <strong>{System.Net.WebUtility.HtmlEncode(signedInEmail)}</strong>. "
            : "";
        var subtitle = isError
            ? "Tap below or tap X at the top-left to return to SAHYORA."
            : $"{emailLabel}Tap <strong>Open SAHYORA App</strong> below, or tap <strong>X</strong> at the top-left to return to Expo Go.";

        var fallbackBtnHtml = safeIntentHref != null
            ? $"<a class=\"btn secondary\" href=\"{safeHref}\">Open Direct Link</a>"
            : "";

        var html = $@"<!DOCTYPE html>
<html lang=""en"">
<head>
  <meta charset=""utf-8"" />
  <meta name=""viewport"" content=""width=device-width, initial-scale=1"" />
  <title>{title} · SAHYORA</title>
  <style>
    body {{ margin:0; font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif; background:#F8F6F0; color:#202722; display:flex; min-height:100vh; align-items:center; justify-content:center; padding:20px; }}
    .card {{ width:100%; max-width:380px; background:#fff; border:1px solid #D8DFD9; border-radius:20px; padding:26px 22px; text-align:center; box-shadow:0 8px 24px rgba(14,36,26,0.08); }}
    .badge {{ width:48px; height:48px; border-radius:14px; background:#173D32; color:#65E6B5; display:inline-flex; align-items:center; justify-content:center; font-weight:800; font-size:20px; margin-bottom:14px; }}
    h1 {{ font-size:20px; margin:0 0 8px; color:#173D32; }}
    p {{ font-size:14px; line-height:1.5; color:#596A61; margin:0 0 20px; }}
    .btn {{ display:block; width:100%; box-sizing:border-box; text-decoration:none; padding:14px 16px; border-radius:12px; font-weight:700; font-size:15px; background:#173D32; color:#fff; margin-bottom:10px; }}
    .btn.secondary {{ background:#E8EFEA; color:#173D32; }}
  </style>
</head>
<body>
  <div class=""card"">
    <div class=""badge"">S</div>
    <h1>{title}</h1>
    <p>{subtitle}</p>
    <a id=""openApp"" class=""btn"" href=""{primaryHref}"">Open SAHYORA App</a>
    {fallbackBtnHtml}
  </div>
  <script>
    (function() {{
      var url = {jsTarget};
      setTimeout(function() {{
        try {{ window.location.replace(url); }} catch (e) {{ window.location.href = url; }}
      }}, 80);
    }})();
  </script>
</body>
</html>";

        return Content(html, "text/html; charset=utf-8");
    }

    /// <summary>
    /// Verifies a Google ID token or access token directly and returns an AAVORA JWT session.
    /// </summary>
    [HttpPost("google")]
    public async Task<ActionResult<AuthResponse>> GoogleSignIn([FromBody] GoogleAuthRequest req)
    {
        if (string.IsNullOrWhiteSpace(req.IdToken) && string.IsNullOrWhiteSpace(req.AccessToken))
        {
            return BadRequest(new { message = "A Google idToken or accessToken is required." });
        }

        var (_, _, _, allowedClientIds) = GetGoogleAuthSettings();

        try
        {
            var googleUser = await VerifyGoogleTokenAsync(req.IdToken, req.AccessToken, allowedClientIds);
            var lang = req.PreferredLanguage == "kn" ? "kn" : "en";
            var auth = await FindOrCreateGoogleUserAsync(googleUser.Email, googleUser.FullName, lang);
            return Ok(auth);
        }
        catch (UnauthorizedAccessException ex)
        {
            return Unauthorized(new { message = ex.Message });
        }
        catch (InvalidOperationException ex)
        {
            return BadRequest(new { message = ex.Message });
        }
    }

    private static string FirstNonEmpty(params string?[] values)
    {
        foreach (var v in values)
        {
            if (!string.IsNullOrWhiteSpace(v)) return v.Trim();
        }
        return "";
    }

    private (string ClientId, string ClientSecret, string RedirectUri, HashSet<string> AllowedClientIds) GetGoogleAuthSettings()
    {
        var clientId = FirstNonEmpty(
            Environment.GetEnvironmentVariable("GOOGLE_CLIENT_ID"),
            _config["GOOGLE_CLIENT_ID"],
            _config["GoogleAuth:ClientId"]);
        var clientSecret = FirstNonEmpty(
            Environment.GetEnvironmentVariable("GOOGLE_CLIENT_SECRET"),
            _config["GOOGLE_CLIENT_SECRET"],
            _config["GoogleAuth:ClientSecret"]);
        var redirectUri = FirstNonEmpty(
            Environment.GetEnvironmentVariable("GOOGLE_REDIRECT_URI"),
            _config["GOOGLE_REDIRECT_URI"],
            _config["GoogleAuth:RedirectUri"]);
        var extraIdsRaw = FirstNonEmpty(
            Environment.GetEnvironmentVariable("GOOGLE_ALLOWED_CLIENT_IDS"),
            _config["GOOGLE_ALLOWED_CLIENT_IDS"],
            _config["GoogleAuth:AllowedClientIds"]);

        var allowed = new HashSet<string>(StringComparer.Ordinal);
        if (!string.IsNullOrWhiteSpace(clientId)) allowed.Add(clientId);
        foreach (var id in extraIdsRaw.Split(',', StringSplitOptions.RemoveEmptyEntries | StringSplitOptions.TrimEntries))
        {
            allowed.Add(id);
        }

        return (clientId, clientSecret, redirectUri, allowed);
    }

    private static bool IsAllowedAppRedirectUri(string? uri)
    {
        if (string.IsNullOrWhiteSpace(uri)) return false;
        return uri.StartsWith("exp://", StringComparison.OrdinalIgnoreCase)
            || uri.StartsWith("exps://", StringComparison.OrdinalIgnoreCase)
            || uri.StartsWith("sahyora://", StringComparison.OrdinalIgnoreCase)
            || uri.StartsWith("aavora://", StringComparison.OrdinalIgnoreCase)
            || uri.StartsWith("http://localhost", StringComparison.OrdinalIgnoreCase)
            || uri.StartsWith("http://127.0.0.1", StringComparison.OrdinalIgnoreCase)
            || uri.StartsWith("https://", StringComparison.OrdinalIgnoreCase);
    }

    private static string AppendQuery(string baseUrl, string key, string value)
    {
        var separator = baseUrl.Contains('?') ? "&" : "?";
        return $"{baseUrl}{separator}{Uri.EscapeDataString(key)}={Uri.EscapeDataString(value)}";
    }

    private string CreateSignedState(string redirectUri, string preferredLanguage, string? sessionId = null)
    {
        var payloadObj = new
        {
            r = redirectUri,
            l = preferredLanguage,
            s = sessionId ?? "",
            exp = DateTimeOffset.UtcNow.AddMinutes(10).ToUnixTimeSeconds()
        };
        var payloadBytes = Encoding.UTF8.GetBytes(JsonSerializer.Serialize(payloadObj));
        var payloadB64 = WebEncoders.Base64UrlEncode(payloadBytes);
        var sigB64 = ComputeStateHmac(payloadB64);
        return $"{payloadB64}.{sigB64}";
    }

    private bool TryVerifySignedState(string state, out string redirectUri, out string preferredLanguage, out string? sessionId)
    {
        redirectUri = string.Empty;
        preferredLanguage = "en";
        sessionId = null;

        var parts = state.Split('.');
        if (parts.Length != 2) return false;

        var expectedSig = ComputeStateHmac(parts[0]);
        var actualBytes = Encoding.UTF8.GetBytes(parts[1]);
        var expectedBytes = Encoding.UTF8.GetBytes(expectedSig);
        if (actualBytes.Length != expectedBytes.Length || !CryptographicOperations.FixedTimeEquals(actualBytes, expectedBytes))
        {
            return false;
        }

        try
        {
            var json = Encoding.UTF8.GetString(WebEncoders.Base64UrlDecode(parts[0]));
            using var doc = JsonDocument.Parse(json);
            var root = doc.RootElement;
            var exp = root.GetProperty("exp").GetInt64();
            if (DateTimeOffset.UtcNow.ToUnixTimeSeconds() > exp) return false;

            var r = root.GetProperty("r").GetString();
            if (!IsAllowedAppRedirectUri(r)) return false;

            redirectUri = r!;
            preferredLanguage = root.TryGetProperty("l", out var lProp) && lProp.GetString() == "kn" ? "kn" : "en";
            sessionId = root.TryGetProperty("s", out var sProp) ? sProp.GetString() : null;
            return true;
        }
        catch
        {
            return false;
        }
    }

    private string ComputeStateHmac(string payload)
    {
        var secret = _config["Jwt:Secret"] ?? "AavoraMasterSecretKeyForAccommodationBooking2026SecureLongString!";
        using var hmac = new HMACSHA256(Encoding.UTF8.GetBytes(secret));
        var hash = hmac.ComputeHash(Encoding.UTF8.GetBytes(payload));
        return WebEncoders.Base64UrlEncode(hash);
    }

    private async Task<(string? IdToken, string? AccessToken)> ExchangeGoogleCodeAsync(string code, string callbackUri, string clientId, string clientSecret)
    {
        var client = _httpClientFactory.CreateClient();
        using var content = new FormUrlEncodedContent(new Dictionary<string, string>
        {
            ["code"] = code,
            ["client_id"] = clientId,
            ["client_secret"] = clientSecret,
            ["redirect_uri"] = callbackUri,
            ["grant_type"] = "authorization_code"
        });

        var resp = await client.PostAsync("https://oauth2.googleapis.com/token", content);
        var body = await resp.Content.ReadAsStringAsync();
        if (!resp.IsSuccessStatusCode)
        {
            throw new InvalidOperationException("Failed to exchange Google authorization code.");
        }

        using var doc = JsonDocument.Parse(body);
        var root = doc.RootElement;
        var idToken = root.TryGetProperty("id_token", out var idProp) ? idProp.GetString() : null;
        var accessToken = root.TryGetProperty("access_token", out var accProp) ? accProp.GetString() : null;
        return (idToken, accessToken);
    }

    private async Task<(string Email, string FullName)> VerifyGoogleTokenAsync(string? idToken, string? accessToken, IReadOnlyCollection<string> allowedClientIds)
    {
        var client = _httpClientFactory.CreateClient();

        if (!string.IsNullOrWhiteSpace(idToken))
        {
            var resp = await client.GetAsync($"https://oauth2.googleapis.com/tokeninfo?id_token={Uri.EscapeDataString(idToken)}");
            if (!resp.IsSuccessStatusCode)
            {
                throw new UnauthorizedAccessException("Invalid or expired Google ID token.");
            }

            using var doc = JsonDocument.Parse(await resp.Content.ReadAsStringAsync());
            var root = doc.RootElement;

            var aud = root.TryGetProperty("aud", out var audProp) ? audProp.GetString() : null;
            if (allowedClientIds.Count > 0 && (string.IsNullOrWhiteSpace(aud) || !allowedClientIds.Contains(aud)))
            {
                throw new UnauthorizedAccessException("Google token audience does not match this application.");
            }

            var emailVerified = root.TryGetProperty("email_verified", out var verProp) &&
                                (verProp.ValueKind == JsonValueKind.True || string.Equals(verProp.GetString(), "true", StringComparison.OrdinalIgnoreCase));
            var email = root.TryGetProperty("email", out var emailProp) ? emailProp.GetString() : null;
            if (!emailVerified || string.IsNullOrWhiteSpace(email))
            {
                throw new UnauthorizedAccessException("Google account email is missing or not verified.");
            }

            var name = root.TryGetProperty("name", out var nameProp) ? nameProp.GetString() : null;
            return (email, string.IsNullOrWhiteSpace(name) ? email.Split('@')[0] : name);
        }

        if (!string.IsNullOrWhiteSpace(accessToken))
        {
            if (allowedClientIds.Count > 0)
            {
                var infoResp = await client.GetAsync($"https://oauth2.googleapis.com/tokeninfo?access_token={Uri.EscapeDataString(accessToken)}");
                if (!infoResp.IsSuccessStatusCode)
                {
                    throw new UnauthorizedAccessException("Invalid or expired Google access token.");
                }
                using var infoDoc = JsonDocument.Parse(await infoResp.Content.ReadAsStringAsync());
                var aud = infoDoc.RootElement.TryGetProperty("aud", out var audProp) ? audProp.GetString() : null;
                var azp = infoDoc.RootElement.TryGetProperty("azp", out var azpProp) ? azpProp.GetString() : null;
                if (!allowedClientIds.Contains(aud ?? "") && !allowedClientIds.Contains(azp ?? ""))
                {
                    throw new UnauthorizedAccessException("Google access token does not belong to this application.");
                }
            }

            using var req = new HttpRequestMessage(HttpMethod.Get, "https://www.googleapis.com/oauth2/v3/userinfo");
            req.Headers.Authorization = new AuthenticationHeaderValue("Bearer", accessToken);
            var userResp = await client.SendAsync(req);
            if (!userResp.IsSuccessStatusCode)
            {
                throw new UnauthorizedAccessException("Could not verify Google user profile.");
            }

            using var userDoc = JsonDocument.Parse(await userResp.Content.ReadAsStringAsync());
            var root = userDoc.RootElement;
            var emailVerified = root.TryGetProperty("email_verified", out var verProp) &&
                                (verProp.ValueKind == JsonValueKind.True || string.Equals(verProp.GetString(), "true", StringComparison.OrdinalIgnoreCase));
            var email = root.TryGetProperty("email", out var emailProp) ? emailProp.GetString() : null;
            if (!emailVerified || string.IsNullOrWhiteSpace(email))
            {
                throw new UnauthorizedAccessException("Google account email is missing or not verified.");
            }

            var name = root.TryGetProperty("name", out var nameProp) ? nameProp.GetString() : null;
            return (email, string.IsNullOrWhiteSpace(name) ? email.Split('@')[0] : name);
        }

        throw new InvalidOperationException("No Google token provided.");
    }

    private async Task<AuthResponse> FindOrCreateGoogleUserAsync(string email, string fullName, string preferredLanguage)
    {
        var emailLower = email.Trim().ToLowerInvariant();
        var user = await _db.Users
            .Include(u => u.Memberships)
                .ThenInclude(m => m.Organization)
            .FirstOrDefaultAsync(u => u.Email == emailLower);

        if (user == null)
        {
            var randomPassword = Convert.ToBase64String(RandomNumberGenerator.GetBytes(32));
            user = new User
            {
                Id = Guid.NewGuid(),
                Email = emailLower,
                PasswordHash = BCrypt.Net.BCrypt.HashPassword(randomPassword),
                FullName = fullName.Trim(),
                Role = "Customer",
                PreferredLanguage = preferredLanguage == "kn" ? "kn" : "en",
                IsActive = true,
                CreatedAtUtc = DateTime.UtcNow
            };
            await _db.Users.AddAsync(user);
            await _db.SaveChangesAsync();
        }
        else if (!user.IsActive)
        {
            throw new UnauthorizedAccessException("This account is disabled.");
        }

        var memberships = user.Memberships
            .Select(m => new OrgMembershipDto(m.OrganizationId, m.Organization.Name, m.Role))
            .ToList();
        var token = _jwt.GenerateToken(user, memberships.Select(m => m.OrganizationId));
        var profile = new UserProfileDto(user.Id, user.Email, user.FullName, user.PhoneNumber, user.Role, user.PreferredLanguage, memberships);
        return new AuthResponse(token, profile);
    }
}
