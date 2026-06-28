/**
 * Simple in-memory TTL cache for client-side and server-side use.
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

// Singleton instances — one for client, one for server
// In Next.js, server modules persist across requests in the same process

/** Client-side cache (persists across React re-renders within the same SPA session) */
export const clientCache = new TTLCache()

/** Server-side cache (persists across requests in the same Next.js process) */
export const serverCache = new TTLCache()

// ============================================
// Cache Keys & TTLs (centralized for easy tuning)
// ============================================

export const CACHE_KEYS = {
  CATEGORIES: "categories",
  SITE_CONFIG: "site_config",
  FEATURED_PRODUCTS: "featured_products",
  ADMIN_ROLE: (userId: string) => `admin_role:${userId}`,
  ADMIN_STATS: "admin_stats",
} as const

export const CACHE_TTL = {
  /** Categories almost never change — 5 minutes */
  CATEGORIES: 5 * 60,
  /** Site config (single row) — 10 minutes */
  SITE_CONFIG: 10 * 60,
  /** Featured products — 3 minutes */
  FEATURED_PRODUCTS: 3 * 60,
  /** Admin role per user — 5 minutes */
  ADMIN_ROLE: 5 * 60,
  /** Admin dashboard stats — 2 minutes */
  ADMIN_STATS: 2 * 60,
} as const
