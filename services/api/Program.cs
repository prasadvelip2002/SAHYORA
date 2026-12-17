using System.Net;
using System.Text;
using System.Threading.RateLimiting;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.AspNetCore.Diagnostics;
using Microsoft.AspNetCore.HttpOverrides;
using Microsoft.AspNetCore.RateLimiting;
using Microsoft.EntityFrameworkCore;
using Microsoft.IdentityModel.Tokens;
using Microsoft.OpenApi;
using Npgsql;
using Aavora.Api.Data;
using Aavora.Api.Services;

var builder = WebApplication.CreateBuilder(args);

ColumnCrypto.Configure(builder.Configuration);

// Configure dynamic listening port for Render / Cloud hosting environments
var port = Environment.GetEnvironmentVariable("PORT");
if (!string.IsNullOrWhiteSpace(port))
{
    builder.WebHost.UseUrls($"http://0.0.0.0:{port}");
}

// 1. Database Configuration (PostgreSQL - Supports Local & Neon Dual Mode)
var activeDb = builder.Configuration["ActiveDatabase"]
               ?? Environment.GetEnvironmentVariable("ACTIVE_DATABASE")
               ?? "Neon";

var envDbUrl = Environment.GetEnvironmentVariable("DATABASE_URL");
// If DATABASE_URL is empty, invalid, or has placeholder ep-cool-resonance, automatically fall back to NeonConnection
if (!string.IsNullOrWhiteSpace(envDbUrl) && envDbUrl.Contains("ep-cool-resonance"))
{
    Console.WriteLine("[AAVORA Database] Placeholder database detected, falling back to production NeonConnection.");
    envDbUrl = null;
}

var rawConnectionString = !string.IsNullOrWhiteSpace(envDbUrl)
    ? envDbUrl
    : (builder.Configuration.GetConnectionString("NeonConnection")
       ?? builder.Configuration.GetConnectionString("LocalConnection")
       ?? builder.Configuration.GetConnectionString("DefaultConnection"));

var connectionString = NormalizeConnectionString(rawConnectionString);

if (string.IsNullOrWhiteSpace(connectionString))
{
    connectionString = builder.Configuration.GetConnectionString("NeonConnection")
                       ?? builder.Configuration.GetConnectionString("DefaultConnection")
                       ?? "Host=localhost;Port=5432;Database=aavora_db;Username=postgres;Password=postgres;";
}

Console.WriteLine($"[AAVORA Database] Active database provider: {activeDb}");

builder.Services.AddDbContext<AavoraDbContext>(options =>
    options.UseNpgsql(connectionString));

// 2. Application Services
builder.Services.AddHttpClient();
builder.Services.AddMemoryCache(options => options.SizeLimit = 2048);
builder.Services.AddSingleton<IAppCacheService, AppCacheService>();
builder.Services.AddScoped<IJwtService, JwtService>();
builder.Services.AddScoped<INotificationService, NotificationService>();
builder.Services.AddScoped<IPaymentService, DevelopmentPaymentService>();
builder.Services.AddScoped<IRazorpayService, RazorpayService>();
builder.Services.AddScoped<IPropertyImportService, PropertyImportService>();
builder.Services.AddScoped<IIcalSyncService, IcalSyncService>();
builder.Services.AddHostedService<IcalBackgroundSyncService>();
builder.Services.AddScoped<IBookingEngine, BookingEngine>();

// 3. JWT Authentication
var jwtSecret = builder.Configuration["Jwt:Secret"] ?? "AavoraMasterSecretKeyForAccommodationBooking2026SecureLongString!";
builder.Services.AddAuthentication(options =>
{
    options.DefaultAuthenticateScheme = JwtBearerDefaults.AuthenticationScheme;
    options.DefaultChallengeScheme = JwtBearerDefaults.AuthenticationScheme;
})
.AddJwtBearer(options =>
{
    options.TokenValidationParameters = new TokenValidationParameters
    {
        ValidateIssuer = true,
        ValidateAudience = true,
        ValidateLifetime = true,
        ValidateIssuerSigningKey = true,
        ValidIssuer = builder.Configuration["Jwt:Issuer"] ?? "AavoraApi",
        ValidAudience = builder.Configuration["Jwt:Audience"] ?? "AavoraWeb",
        IssuerSigningKey = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(jwtSecret))
    };
});

builder.Services.AddAuthorization();

// 3b. API Rate Limiting (Auth / Payment / Global IP Limits)
builder.Services.AddRateLimiter(options =>
{
    options.RejectionStatusCode = StatusCodes.Status429TooManyRequests;
    options.OnRejected = async (context, cancellationToken) =>
    {
        context.HttpContext.Response.ContentType = "application/json";
        await context.HttpContext.Response.WriteAsJsonAsync(
            new { message = "Too many requests. Please slow down and try again shortly." },
            cancellationToken);
    };

    options.AddPolicy("auth", httpContext =>
    {
        var ip = httpContext.Connection.RemoteIpAddress?.ToString() ?? "unknown";
        return RateLimitPartition.GetFixedWindowLimiter(ip, _ => new FixedWindowRateLimiterOptions
        {
            PermitLimit = 15,
            Window = TimeSpan.FromMinutes(1),
            QueueLimit = 0,
            AutoReplenishment = true
        });
    });

    options.AddPolicy("payment", httpContext =>
    {
        var ip = httpContext.Connection.RemoteIpAddress?.ToString() ?? "unknown";
        return RateLimitPartition.GetFixedWindowLimiter(ip, _ => new FixedWindowRateLimiterOptions
        {
            PermitLimit = 25,
            Window = TimeSpan.FromMinutes(1),
            QueueLimit = 0,
            AutoReplenishment = true
        });
    });

    options.GlobalLimiter = PartitionedRateLimiter.Create<HttpContext, string>(httpContext =>
    {
        var ip = httpContext.Connection.RemoteIpAddress?.ToString() ?? "unknown";
        return RateLimitPartition.GetFixedWindowLimiter(ip, _ => new FixedWindowRateLimiterOptions
        {
            PermitLimit = 200,
            Window = TimeSpan.FromMinutes(1),
            QueueLimit = 2,
            AutoReplenishment = true
        });
    });
});

// 4. Controllers & JSON Options
builder.Services.AddControllers()
    .AddJsonOptions(options =>
    {
        options.JsonSerializerOptions.PropertyNamingPolicy = System.Text.Json.JsonNamingPolicy.CamelCase;
    });

// 5. CORS for Next.js Web Client (supports Localhost, Vercel preview & production domains)
builder.Services.AddCors(options =>
{
    options.AddPolicy("AavoraCorsPolicy", policy =>
    {
        policy.SetIsOriginAllowed(Program.IsAllowedCorsOrigin)
              .AllowAnyHeader()
              .AllowAnyMethod()
              .AllowCredentials();
    });
});

// 6. Swagger / OpenAPI Documentation
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen(c =>
{
    c.SwaggerDoc("v1", new OpenApiInfo
    {
        Title = "AAVORA Web API",
        Version = "v1",
        Description = "Accommodation discovery and booking platform API for AAVORA. Initially serving Joida, Karnataka."
    });

    c.AddSecurityDefinition("Bearer", new OpenApiSecurityScheme
    {
        Description = "JWT Authorization header using the Bearer scheme. Example: \"Bearer {token}\"",
        Name = "Authorization",
        In = ParameterLocation.Header,
        Type = SecuritySchemeType.ApiKey,
        Scheme = "Bearer"
    });

    c.AddSecurityRequirement(doc => new OpenApiSecurityRequirement
    {
        {
            new OpenApiSecuritySchemeReference("Bearer"),
            new List<string>()
        }
    });
});

var app = builder.Build();

// Auto-migrate & Seed Database on Startup
using (var scope = app.Services.CreateScope())
{
    var db = scope.ServiceProvider.GetRequiredService<AavoraDbContext>();
    var logger = scope.ServiceProvider.GetRequiredService<ILogger<Program>>();
    try
    {
        logger.LogInformation("Ensuring AAVORA database schema is created...");
        await db.Database.EnsureCreatedAsync();
        await EnsureKaravaliGoSchemaAsync(db);
    }
    catch (Exception ex)
    {
        logger.LogWarning("EnsureCreatedAsync note: {Msg}", ex.Message);
    }

    try
    {
        logger.LogInformation("Database verified. Seeding or updating demonstration records...");
        await DbSeeder.SeedAsync(db);
        await EnsureDefaultResortActivitiesAsync(db);
        logger.LogInformation("Database seeding complete.");
    }
    catch (Exception ex)
    {
        logger.LogError(ex, "An error occurred while initializing or seeding the database.");
    }

    try
    {
        if (!ColumnCrypto.HasDedicatedKey)
        {
            logger.LogWarning("[Security] DATA_ENCRYPTION_KEY is not set; using transition key id {KeyId}. Set DATA_ENCRYPTION_KEY in Render environment variables for isolated secret management.", ColumnCrypto.ActiveKeyId);
        }
        await ColumnCrypto.BackfillPlaintextPiiAsync(db, logger);
    }
    catch (Exception ex)
    {
        logger.LogWarning("Column encryption backfill note: {Msg}", ex.Message);
    }
}

// HTTP Pipeline
var forwardedHeaderOptions = new ForwardedHeadersOptions
{
    ForwardedHeaders = ForwardedHeaders.XForwardedFor | ForwardedHeaders.XForwardedProto | ForwardedHeaders.XForwardedHost
};
forwardedHeaderOptions.KnownIPNetworks.Clear();
forwardedHeaderOptions.KnownProxies.Clear();
app.UseForwardedHeaders(forwardedHeaderOptions);

app.UseExceptionHandler(errApp =>
{
    errApp.Run(async context =>
    {
        var origin = context.Request.Headers.Origin.FirstOrDefault();
        if (Program.IsAllowedCorsOrigin(origin))
        {
            context.Response.Headers.AccessControlAllowOrigin = origin;
            context.Response.Headers.AccessControlAllowCredentials = "true";
            context.Response.Headers.Vary = "Origin";
        }
        var feature = context.Features.Get<IExceptionHandlerFeature>();
        var ex = feature?.Error;
        var msg = ex?.InnerException?.Message ?? ex?.Message ?? "An unexpected server error occurred.";
        context.Response.StatusCode = StatusCodes.Status500InternalServerError;
        context.Response.ContentType = "application/json";
        await context.Response.WriteAsJsonAsync(new { message = msg });
    });
});

var enableSwagger = app.Environment.IsDevelopment() ||
    string.Equals(Environment.GetEnvironmentVariable("ENABLE_SWAGGER"), "true", StringComparison.OrdinalIgnoreCase);

if (enableSwagger)
{
    app.UseSwagger();
    app.UseSwaggerUI(c =>
    {
        c.SwaggerEndpoint("/swagger/v1/swagger.json", "AAVORA API v1");
        c.RoutePrefix = "swagger";
    });
}

// Security Headers
app.Use(async (context, next) =>
{
    context.Response.Headers["X-Content-Type-Options"] = "nosniff";
    context.Response.Headers["Referrer-Policy"] = "strict-origin-when-cross-origin";
    context.Response.Headers["Permissions-Policy"] = "camera=(), microphone=()";
    if (!context.Request.Path.StartsWithSegments("/swagger"))
    {
        context.Response.Headers["X-Frame-Options"] = "DENY";
    }
    await next();
});

app.UseCors("AavoraCorsPolicy");
app.UseRateLimiter();

app.UseAuthentication();
app.UseAuthorization();

app.MapControllers();

// Health Checks
var healthResult = () => Results.Ok(new
{
    status = "Healthy",
    timestamp = DateTime.UtcNow,
    service = "AAVORA API",
    destination = "Joida, Uttara Kannada, Karnataka",
    version = "1.0.0"
});

app.MapGet("/", () => enableSwagger ? Results.Redirect("/swagger") : healthResult());
app.MapGet("/health", healthResult);
app.MapGet("/api/v1/health", healthResult);

app.Run();

// Make Program public for xUnit WebApplicationFactory in integration tests
public partial class Program
{
    public static bool IsAllowedCorsOrigin(string? origin)
    {
        if (string.IsNullOrWhiteSpace(origin)) return false;
        try
        {
            var uri = new Uri(origin);
            return uri.Host == "localhost" ||
                   uri.Host == "127.0.0.1" ||
                   uri.Host.EndsWith(".vercel.app", StringComparison.OrdinalIgnoreCase) ||
                   uri.Host.EndsWith("aavora.in", StringComparison.OrdinalIgnoreCase);
        }
        catch
        {
            return false;
        }
    }
    public static async Task EnsureKaravaliGoSchemaAsync(AavoraDbContext db)
    {
        var statements = new[]
        {
            @"ALTER TABLE ""Users"" ADD COLUMN IF NOT EXISTS ""MustChangePassword"" boolean NOT NULL DEFAULT false;",
            @"ALTER TABLE ""Properties"" ADD COLUMN IF NOT EXISTS ""OfficialWebsiteUrl"" text NULL;",
            @"ALTER TABLE ""Properties"" ADD COLUMN IF NOT EXISTS ""ContactPhone"" text NULL;",
            @"ALTER TABLE ""Properties"" ADD COLUMN IF NOT EXISTS ""GooglePlaceId"" text NULL;",
            @"ALTER TABLE ""Properties"" ADD COLUMN IF NOT EXISTS ""GoogleMapsUri"" text NULL;",
            @"ALTER TABLE ""Properties"" ADD COLUMN IF NOT EXISTS ""GoogleAttributionRequired"" boolean NOT NULL DEFAULT false;",
            @"ALTER TABLE ""Properties"" ADD COLUMN IF NOT EXISTS ""LastMetadataSyncUtc"" timestamp with time zone NULL;",
            @"ALTER TABLE ""AvailabilityBlocks"" ADD COLUMN IF NOT EXISTS ""Source"" text NOT NULL DEFAULT 'Manual';",
            @"ALTER TABLE ""AvailabilityBlocks"" ADD COLUMN IF NOT EXISTS ""SourceFeedId"" uuid NULL;",
            @"ALTER TABLE ""AvailabilityBlocks"" ADD COLUMN IF NOT EXISTS ""ExternalEventUid"" text NULL;",
            @"ALTER TABLE ""AvailabilityBlocks"" ADD COLUMN IF NOT EXISTS ""CreatedAtUtc"" timestamp with time zone NOT NULL DEFAULT now();",
            @"CREATE TABLE IF NOT EXISTS ""ExternalCalendarFeeds"" (
                ""Id"" uuid PRIMARY KEY,
                ""AccommodationUnitId"" uuid NOT NULL REFERENCES ""AccommodationUnits""(""Id"") ON DELETE CASCADE,
                ""ProviderName"" text NOT NULL,
                ""FeedUrl"" text NOT NULL,
                ""IsActive"" boolean NOT NULL DEFAULT true,
                ""Status"" text NOT NULL DEFAULT 'Connected',
                ""LastSyncedAtUtc"" timestamp with time zone NULL,
                ""LastSyncError"" text NULL,
                ""LastConflictNote"" text NULL,
                ""EventsSyncedCount"" integer NOT NULL DEFAULT 0,
                ""CreatedAtUtc"" timestamp with time zone NOT NULL DEFAULT now(),
                ""UpdatedAtUtc"" timestamp with time zone NULL
            );",
            @"CREATE INDEX IF NOT EXISTS ""IX_AvailabilityBlocks_SourceFeedId_ExternalEventUid"" ON ""AvailabilityBlocks"" (""SourceFeedId"", ""ExternalEventUid"");",
            @"CREATE TABLE IF NOT EXISTS ""UploadedMedia"" (
                ""Id"" uuid PRIMARY KEY,
                ""UploadedByUserId"" uuid NULL,
                ""FileName"" text NOT NULL DEFAULT '',
                ""ContentType"" text NOT NULL DEFAULT 'image/jpeg',
                ""Data"" bytea NOT NULL,
                ""CreatedAtUtc"" timestamp with time zone NOT NULL DEFAULT now()
            );",
            @"CREATE TABLE IF NOT EXISTS ""PropertyActivities"" (
                ""Id"" uuid PRIMARY KEY,
                ""PropertyId"" uuid NOT NULL REFERENCES ""Properties""(""Id"") ON DELETE CASCADE,
                ""Title"" text NOT NULL,
                ""Description"" text NULL,
                ""Duration"" text NOT NULL DEFAULT '2 Hours',
                ""PricePerPerson"" numeric(18,2) NOT NULL DEFAULT 0,
                ""IsActive"" boolean NOT NULL DEFAULT true,
                ""DisplayOrder"" integer NOT NULL DEFAULT 0,
                ""CreatedAtUtc"" timestamp with time zone NOT NULL DEFAULT now()
            );",
            @"ALTER TABLE ""PropertyActivities"" ADD COLUMN IF NOT EXISTS ""ImageUrlsJson"" text NOT NULL DEFAULT '[]';",
            @"CREATE INDEX IF NOT EXISTS ""IX_PropertyActivities_PropertyId"" ON ""PropertyActivities"" (""PropertyId"");",
            @"CREATE TABLE IF NOT EXISTS ""BookingActivities"" (
                ""Id"" uuid PRIMARY KEY,
                ""BookingId"" uuid NOT NULL REFERENCES ""Bookings""(""Id"") ON DELETE CASCADE,
                ""PropertyActivityId"" uuid NULL,
                ""Title"" text NOT NULL,
                ""Duration"" text NOT NULL DEFAULT '',
                ""GuestsCount"" integer NOT NULL DEFAULT 1,
                ""PricePerPerson"" numeric(18,2) NOT NULL DEFAULT 0,
                ""TotalPrice"" numeric(18,2) NOT NULL DEFAULT 0
            );",
            @"CREATE INDEX IF NOT EXISTS ""IX_BookingActivities_BookingId"" ON ""BookingActivities"" (""BookingId"");"
        };

        foreach (var sql in statements)
        {
            await db.Database.ExecuteSqlRawAsync(sql);
        }
    }

    public static async Task EnsureDefaultResortActivitiesAsync(AavoraDbContext db)
    {
        if (await db.PropertyActivities.AnyAsync()) return;

        var properties = await db.Properties
            .Include(p => p.Destination)
            .ToListAsync();
        if (properties.Count == 0) return;

        var items = new List<Aavora.Api.Domain.PropertyActivity>();
        foreach (var p in properties)
        {
            var destSlug = (p.Destination?.Slug ?? "").ToLowerInvariant();
            (string Title, string Desc, string Duration, decimal Price)[] presets = destSlug switch
            {
                "dandeli" => new[]
                {
                    ("Kali River White-Water Rafting Session", "Guided rapids session with certified safety gear & river transfers.", "2.5 Hours", 1250m),
                    ("Guided Kayaking & Coracle Ride", "Calm backwater paddling along the Kali riverfront at sunrise or dusk.", "1.5 Hours", 650m),
                    ("Hornbill Trail & Campfire Dinner", "Guided morning birdwatching walk plus evening bonfire hospitality.", "2 Hours", 750m),
                },
                "joida" => new[]
                {
                    ("Guided Rainforest & Spice Walk", "Morning naturalist trek through misty Western Ghats canopy trails.", "2 Hours", 600m),
                    ("River Dip & Bamboo Craft Session", "Private riverbank access with local artisan storytelling and refreshments.", "1.5 Hours", 550m),
                    ("Malnad Evening Campfire & Stargazing", "Acoustic bonfire gathering with herbal kadha and local snacks.", "2 Hours", 700m),
                },
                "gokarna" => new[]
                {
                    ("Sunset Coastal Cliff Trek", "Guided golden-hour walk connecting hidden coves and scenic headlands.", "2.5 Hours", 800m),
                    ("Arabian Sea Kayaking", "Gentle morning coastal paddling with instructor and life vests.", "1.5 Hours", 950m),
                    ("Beachside Bonfire & Acoustic Evening", "Curated coastal evening with local snacks and lantern lighting.", "2 Hours", 750m),
                },
                "karwar" => new[]
                {
                    ("Kali Estuary Mangrove Boat Safari", "Calm backwater cruise spotting coastal birds and estuary islands.", "2 Hours", 900m),
                    ("Snorkeling & Island Hopping Pass", "Guided clear-water coral cove excursion with safety equipment.", "3 Hours", 1400m),
                    ("Coastal Heritage Sunset Walk", "Curated evening trail along Karwar bay and Tagore beachfront.", "1.5 Hours", 600m),
                },
                _ => new[]
                {
                    ("Guided Estate & Nature Walk", "Morning guided walk around the sanctuary grounds and viewpoints.", "1.5 Hours", 600m),
                    ("Evening Campfire & Local Refreshments", "Curated evening bonfire experience with local Malnad treats.", "2 Hours", 750m),
                }
            };

            for (int i = 0; i < presets.Length; i++)
            {
                items.Add(new Aavora.Api.Domain.PropertyActivity
                {
                    Id = Guid.NewGuid(),
                    PropertyId = p.Id,
                    Title = presets[i].Title,
                    Description = presets[i].Desc,
                    Duration = presets[i].Duration,
                    PricePerPerson = presets[i].Price,
                    IsActive = true,
                    DisplayOrder = i + 1,
                    CreatedAtUtc = DateTime.UtcNow
                });
            }
        }

        await db.PropertyActivities.AddRangeAsync(items);
        await db.SaveChangesAsync();
    }

    public static string NormalizeConnectionString(string? rawConn)
    {
        if (string.IsNullOrWhiteSpace(rawConn)) return "";
        rawConn = rawConn.Trim();
        try
        {
            string kvConn = rawConn;
            if (rawConn.StartsWith("postgres://", StringComparison.OrdinalIgnoreCase) ||
                rawConn.StartsWith("postgresql://", StringComparison.OrdinalIgnoreCase))
            {
                var uri = new Uri(rawConn);
                var userInfo = uri.UserInfo.Split(':');
                var user = userInfo.Length > 0 ? Uri.UnescapeDataString(userInfo[0]) : "";
                var pass = userInfo.Length > 1 ? Uri.UnescapeDataString(userInfo[1]) : "";
                var db = uri.AbsolutePath.TrimStart('/');
                if (string.IsNullOrWhiteSpace(db)) db = "neondb";
                var port = uri.Port > 0 ? uri.Port : 5432;
                kvConn = $"Host={uri.Host};Port={port};Database={db};Username={user};Password={pass};";
            }

            var csb = new NpgsqlConnectionStringBuilder(kvConn);
            var host = (csb.Host ?? "").Trim();
            bool isLocal = string.Equals(host, "localhost", StringComparison.OrdinalIgnoreCase)
                           || host == "127.0.0.1"
                           || host == "::1";

            if (!isLocal && !string.IsNullOrWhiteSpace(host))
            {
                if ((host == "13.251.213.89" &&
                     rawConn.Contains("ep-crimson-breeze-azxjwkvc", StringComparison.OrdinalIgnoreCase)) ||
                    string.Equals(host, "ep-crimson-breeze-azxjwkvc-pooler.ap-southeast-1.aws.neon.tech", StringComparison.OrdinalIgnoreCase) ||
                    string.Equals(host, "ep-crimson-breeze-azxjwkvc.ap-southeast-1.aws.neon.tech", StringComparison.OrdinalIgnoreCase))
                {
                    csb.Host = "ep-crimson-breeze-azxjwkvc-pooler.c-3.ap-southeast-1.aws.neon.tech";
                    csb.Remove("Options");
                    host = csb.Host;
                }

                bool isRawIp = IPAddress.TryParse(host, out _);
                csb.SslMode = isRawIp ? SslMode.VerifyCA : SslMode.VerifyFull;
#pragma warning disable CS0618
                csb.TrustServerCertificate = false;
#pragma warning restore CS0618
            }

            return csb.ConnectionString;
        }
        catch
        {
            return rawConn;
        }
    }
}
