/**
 * Simple in-memory TTL cache for the browser.
 * Avoids redundant Supabase calls for data that changes infrequently.
 */

interface CacheEntry<T> {
  data: T
  expiresAt: number
}

class TTLCache {
  private store = new Map<string, CacheEntry<any>>()

  /**
   * Get a cached value, or null if expired/missing.
   */
  get<T>(key: string): T | null {
    const entry = this.store.get(key)
    if (!entry) return null
    if (Date.now() > entry.expiresAt) {
      this.store.delete(key)
      return null
    }
    return entry.data as T
  }

  /**
   * Set a value with a TTL in seconds.
   */
  set<T>(key: string, data: T, ttlSeconds: number): void {
    this.store.set(key, {
      data,
      expiresAt: Date.now() + ttlSeconds * 1000,
    })
  }

  /**
   * Invalidate a specific key.
   */
  invalidate(key: string): void {
    this.store.delete(key)
  }

  /**
   * Invalidate all keys matching a prefix.
   */
  invalidatePrefix(prefix: string): void {
    for (const key of this.store.keys()) {
      if (key.startsWith(prefix)) {
        this.store.delete(key)
      }
    }
  }

  /**
   * Clear the entire cache.
   */
  clear(): void {
    this.store.clear()
  }
}

/**
 * Browser-only cache (persists across re-renders within one tab). There is deliberately no
 * server-side instance: on Vercel each server instance would keep its own copy that the
 * others cannot clear. Server data that needs caching uses unstable_cache with a tag
 * (lib/cache-tags.ts), which every instance shares.
 */
export const clientCache = new TTLCache()

// ============================================
// Cache Keys & TTLs (centralized for easy tuning)
// ============================================

export const CACHE_KEYS = {
  SITE_CONFIG: "site_config",
} as const

export const CACHE_TTL = {
  /** Site config (single row) — 10 minutes */
  SITE_CONFIG: 10 * 60,
} as const
