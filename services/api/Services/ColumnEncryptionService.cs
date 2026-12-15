using System;
using System.Collections.Concurrent;
using System.Linq;
using System.Security.Cryptography;
using System.Text;
using System.Threading.Tasks;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Storage.ValueConversion;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.Logging;
using Aavora.Api.Data;

namespace Aavora.Api.Services;

/// <summary>
/// Application-layer AES-256-GCM column encryption for sensitive PII database columns.
/// Supports key versioning, key rotation via DATA_ENCRYPTION_KEYS, and backward-compatible
/// transparent reading of legacy unencrypted plaintext values.
/// </summary>
public static class ColumnCrypto
{
    private const string Prefix = "enc:";
    private const int NonceSize = 12;
    private const int TagSize = 16;

    private static readonly object InitLock = new();
    private static readonly ConcurrentDictionary<string, byte[]> KeyRing = new(StringComparer.Ordinal);
    private static string _activeKeyId = "k0";
    private static byte[] _activeKey = DeriveKeyBytes("AavoraMasterSecretKeyForAccommodationBooking2026SecureLongString!");
    private static bool _configuredFromDedicatedSecret;

    public static bool HasDedicatedKey => _configuredFromDedicatedSecret;
    public static string ActiveKeyId => _activeKeyId;

    public static void Configure(IConfiguration configuration)
    {
        lock (InitLock)
        {
            KeyRing.Clear();

            var jwtFallback = configuration["Jwt:Secret"]
                ?? Environment.GetEnvironmentVariable("JWT_SECRET")
                ?? "AavoraMasterSecretKeyForAccommodationBooking2026SecureLongString!";
            var k0Bytes = DeriveKeyBytes($"karavaligo-col-enc-v0:{jwtFallback}");
            KeyRing["k0"] = k0Bytes;

            // Optional key ring for rotation: "k1:<secret>,k2:<secret>"
            var ringRaw = configuration["DataEncryption:Keys"]
                ?? Environment.GetEnvironmentVariable("DATA_ENCRYPTION_KEYS");
            if (!string.IsNullOrWhiteSpace(ringRaw))
            {
                foreach (var entry in ringRaw.Split(',', StringSplitOptions.RemoveEmptyEntries | StringSplitOptions.TrimEntries))
                {
                    var idx = entry.IndexOf(':');
                    if (idx > 0 && idx < entry.Length - 1)
                    {
                        var kid = entry[..idx].Trim();
                        var ksec = entry[(idx + 1)..].Trim();
                        if (!string.IsNullOrWhiteSpace(kid) && !string.IsNullOrWhiteSpace(ksec))
                        {
                            KeyRing[kid] = DeriveKeyBytes(ksec);
                        }
                    }
                }
            }

            var dedicatedKey = (configuration["DataEncryption:Key"]
                ?? Environment.GetEnvironmentVariable("DATA_ENCRYPTION_KEY")
                ?? string.Empty).Trim();

            var keyId = (configuration["DataEncryption:KeyId"]
                ?? Environment.GetEnvironmentVariable("DATA_ENCRYPTION_KEY_ID")
                ?? "v1").Trim();

            if (!string.IsNullOrWhiteSpace(dedicatedKey))
            {
                var bytes = DeriveKeyBytes(dedicatedKey);
                KeyRing[keyId] = bytes;
                _activeKeyId = keyId;
                _activeKey = bytes;
                _configuredFromDedicatedSecret = true;
            }
            else
            {
                _activeKeyId = "k0";
                _activeKey = k0Bytes;
                _configuredFromDedicatedSecret = false;
            }
        }
    }

    private static byte[] DeriveKeyBytes(string rawSecret)
    {
        try
        {
            var decoded = Convert.FromBase64String(rawSecret.Trim());
            if (decoded.Length == 32)
            {
                return decoded;
            }
        }
        catch
        {
            // Treat as passphrase and hash to 256-bit key
        }
        return SHA256.HashData(Encoding.UTF8.GetBytes(rawSecret.Trim()));
    }

    public static string EncryptRequired(string? plaintext)
    {
        if (string.IsNullOrEmpty(plaintext)) return plaintext ?? string.Empty;
        return EncryptNullable(plaintext) ?? string.Empty;
    }

    public static string? EncryptNullable(string? plaintext)
    {
        if (plaintext == null) return null;
        if (plaintext.Length == 0) return string.Empty;
        if (plaintext.StartsWith(Prefix, StringComparison.Ordinal)) return plaintext;

        byte[] key;
        string keyId;
        lock (InitLock)
        {
            key = _activeKey;
            keyId = _activeKeyId;
        }

        var plainBytes = Encoding.UTF8.GetBytes(plaintext);
        var combined = new byte[NonceSize + TagSize + plainBytes.Length];
        var nonceSpan = combined.AsSpan(0, NonceSize);
        var tagSpan = combined.AsSpan(NonceSize, TagSize);
        var cipherSpan = combined.AsSpan(NonceSize + TagSize, plainBytes.Length);

        RandomNumberGenerator.Fill(nonceSpan);
        using var aes = new AesGcm(key, TagSize);
        aes.Encrypt(nonceSpan, plainBytes, cipherSpan, tagSpan);

        return $"{Prefix}{keyId}:{Convert.ToBase64String(combined)}";
    }

    public static string DecryptRequired(string? stored)
    {
        if (string.IsNullOrEmpty(stored)) return stored ?? string.Empty;
        return DecryptNullable(stored) ?? string.Empty;
    }

    public static string? DecryptNullable(string? stored)
    {
        if (stored == null) return null;
        if (stored.Length == 0) return string.Empty;
        if (!stored.StartsWith(Prefix, StringComparison.Ordinal))
        {
            // Backward compatibility: legacy unencrypted row
            return stored;
        }

        var rest = stored.AsSpan(Prefix.Length);
        var sep = rest.IndexOf(':');
        if (sep <= 0 || sep >= rest.Length - 1)
        {
            return stored;
        }

        var keyId = rest[..sep].ToString();
        var b64 = rest[(sep + 1)..].ToString();

        byte[]? key;
        lock (InitLock)
        {
            if (!KeyRing.TryGetValue(keyId, out key))
            {
                key = _activeKey;
            }
        }

        try
        {
            var combined = Convert.FromBase64String(b64);
            if (combined.Length < NonceSize + TagSize)
            {
                return stored;
            }

            var nonceSpan = combined.AsSpan(0, NonceSize);
            var tagSpan = combined.AsSpan(NonceSize, TagSize);
            var cipherSpan = combined.AsSpan(NonceSize + TagSize);
            var plainBytes = new byte[cipherSpan.Length];

            using var aes = new AesGcm(key, TagSize);
            aes.Decrypt(nonceSpan, cipherSpan, tagSpan, plainBytes);
            return Encoding.UTF8.GetString(plainBytes);
        }
        catch
        {
            // If key mismatch or malformed payload, never crash application read path
            return stored;
        }
    }

    public static readonly ValueConverter<string, string> RequiredStringConverter =
        new(v => EncryptRequired(v), v => DecryptRequired(v));

    public static readonly ValueConverter<string?, string?> NullableStringConverter =
        new(v => EncryptNullable(v), v => DecryptNullable(v));

    /// <summary>
    /// Safely encrypts legacy unencrypted PII rows at startup without modifying already-encrypted rows.
    /// </summary>
    public static async Task BackfillPlaintextPiiAsync(AavoraDbContext db, ILogger logger)
    {
        int migrated = 0;

        var legacyUserIds = await db.Database.SqlQueryRaw<Guid>(
            @"SELECT ""Id"" AS ""Value"" FROM ""Users"" WHERE ""PhoneNumber"" IS NOT NULL AND ""PhoneNumber"" <> '' AND ""PhoneNumber"" NOT LIKE 'enc:%'"
        ).ToListAsync();

        if (legacyUserIds.Count > 0)
        {
            var users = await db.Users.Where(u => legacyUserIds.Contains(u.Id)).ToListAsync();
            foreach (var u in users)
            {
                db.Entry(u).Property(x => x.PhoneNumber).IsModified = true;
            }
            migrated += users.Count;
        }

        var legacyBookingIds = await db.Database.SqlQueryRaw<Guid>(
            @"SELECT ""Id"" AS ""Value"" FROM ""Bookings"" WHERE (""PrimaryGuestPhone"" <> '' AND ""PrimaryGuestPhone"" NOT LIKE 'enc:%') OR (""PrimaryGuestEmail"" <> '' AND ""PrimaryGuestEmail"" NOT LIKE 'enc:%') OR (""SpecialRequests"" IS NOT NULL AND ""SpecialRequests"" <> '' AND ""SpecialRequests"" NOT LIKE 'enc:%')"
        ).ToListAsync();

        if (legacyBookingIds.Count > 0)
        {
            var bookings = await db.Bookings.Where(b => legacyBookingIds.Contains(b.Id)).ToListAsync();
            foreach (var b in bookings)
            {
                db.Entry(b).Property(x => x.PrimaryGuestPhone).IsModified = true;
                db.Entry(b).Property(x => x.PrimaryGuestEmail).IsModified = true;
                if (!string.IsNullOrEmpty(b.SpecialRequests))
                    db.Entry(b).Property(x => x.SpecialRequests).IsModified = true;
            }
            migrated += bookings.Count;
        }

        var legacyOrgIds = await db.Database.SqlQueryRaw<Guid>(
            @"SELECT ""Id"" AS ""Value"" FROM ""Organizations"" WHERE (""ContactPhone"" <> '' AND ""ContactPhone"" NOT LIKE 'enc:%') OR (""ContactEmail"" <> '' AND ""ContactEmail"" NOT LIKE 'enc:%') OR (""TaxId"" IS NOT NULL AND ""TaxId"" <> '' AND ""TaxId"" NOT LIKE 'enc:%')"
        ).ToListAsync();

        if (legacyOrgIds.Count > 0)
        {
            var orgs = await db.Organizations.Where(o => legacyOrgIds.Contains(o.Id)).ToListAsync();
            foreach (var o in orgs)
            {
                db.Entry(o).Property(x => x.ContactPhone).IsModified = true;
                db.Entry(o).Property(x => x.ContactEmail).IsModified = true;
                if (!string.IsNullOrEmpty(o.TaxId))
                    db.Entry(o).Property(x => x.TaxId).IsModified = true;
            }
            migrated += orgs.Count;
        }

        if (migrated > 0)
        {
            await db.SaveChangesAsync();
            logger.LogInformation("[Security] Encrypted {Count} legacy plaintext PII record(s) at rest using AES-256-GCM ({KeyId}).", migrated, ActiveKeyId);
        }
    }
}
