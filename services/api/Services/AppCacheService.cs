using System;
using System.Collections.Concurrent;
using System.Threading;
using System.Threading.Tasks;
using Microsoft.Extensions.Caching.Memory;

namespace Aavora.Api.Services;

public interface IAppCacheService
{
    long CatalogVersion { get; }
    Task<T> GetOrCreateAsync<T>(string key, TimeSpan ttl, Func<Task<T>> factory);
    void InvalidateCatalog();
    (long Hits, long Misses, long Version) GetStats();
}

/// <summary>
/// Thread-safe IMemoryCache cache-aside service with per-key stampede locking
/// and instant O(1) version-based catalog invalidation.
/// </summary>
public class AppCacheService : IAppCacheService
{
    private readonly IMemoryCache _memoryCache;
    private readonly ConcurrentDictionary<string, SemaphoreSlim> _locks = new(StringComparer.Ordinal);
    private long _catalogVersion = 1;
    private long _hits;
    private long _misses;

    public AppCacheService(IMemoryCache memoryCache)
    {
        _memoryCache = memoryCache;
    }

    public long CatalogVersion => Interlocked.Read(ref _catalogVersion);

    public async Task<T> GetOrCreateAsync<T>(string key, TimeSpan ttl, Func<Task<T>> factory)
    {
        if (_memoryCache.TryGetValue(key, out T? cached) && cached != null)
        {
            Interlocked.Increment(ref _hits);
            return cached;
        }

        var keyLock = _locks.GetOrAdd(key, _ => new SemaphoreSlim(1, 1));
        await keyLock.WaitAsync();
        try
        {
            if (_memoryCache.TryGetValue(key, out cached) && cached != null)
            {
                Interlocked.Increment(ref _hits);
                return cached;
            }

            Interlocked.Increment(ref _misses);
            var fresh = await factory();

            var options = new MemoryCacheEntryOptions
            {
                AbsoluteExpirationRelativeToNow = ttl,
                Size = 1
            };
            _memoryCache.Set(key, fresh, options);
            return fresh;
        }
        finally
        {
            keyLock.Release();
        }
    }

    public void InvalidateCatalog()
    {
        Interlocked.Increment(ref _catalogVersion);
    }

    public (long Hits, long Misses, long Version) GetStats()
    {
        return (
            Interlocked.Read(ref _hits),
            Interlocked.Read(ref _misses),
            Interlocked.Read(ref _catalogVersion)
        );
    }
}
