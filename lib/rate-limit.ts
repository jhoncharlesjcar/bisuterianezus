import { Redis } from "@upstash/redis"
import { Ratelimit } from "@upstash/ratelimit"

interface RateLimitEntry {
    count: number
    resetTime: number
}

const rateLimitMap = new Map<string, RateLimitEntry>()

// Cleanup stale entries every 5 minutes
if (typeof global !== 'undefined') {
    const intervalKey = '_rateLimitInterval';
    if (!(global as any)[intervalKey]) {
        (global as any)[intervalKey] = setInterval(() => {
            const now = Date.now()
            for (const [key, entry] of rateLimitMap.entries()) {
                if (now > entry.resetTime) {
                    rateLimitMap.delete(key)
                }
            }
        }, 5 * 60 * 1000);
    }
}

interface RateLimitOptions {
    /** Maximum number of requests allowed in the window */
    maxRequests: number
    /** Window duration in seconds */
    windowSeconds: number
}

interface RateLimitResult {
    success: boolean
    remaining: number
    resetIn: number
}

// Lazy initialization of Upstash Redis clients
let redisClient: Redis | null = null
let upstashRatelimits = new Map<string, Ratelimit>()

function getUpstashRatelimit(options: RateLimitOptions): Ratelimit | null {
    const isUpstashConfigured = 
        process.env.UPSTASH_REDIS_REST_URL && 
        process.env.UPSTASH_REDIS_REST_TOKEN

    if (!isUpstashConfigured) return null

    try {
        if (!redisClient) {
            redisClient = new Redis({
                url: process.env.UPSTASH_REDIS_REST_URL!,
                token: process.env.UPSTASH_REDIS_REST_TOKEN!,
            })
        }

        const cacheKey = `${options.maxRequests}:${options.windowSeconds}`
        let ratelimit = upstashRatelimits.get(cacheKey)

        if (!ratelimit) {
            ratelimit = new Ratelimit({
                redis: redisClient,
                limiter: Ratelimit.slidingWindow(options.maxRequests, `${options.windowSeconds} s`),
                analytics: true,
                prefix: "@upstash/ratelimit/nezus",
            })
            upstashRatelimits.set(cacheKey, ratelimit)
        }

        return ratelimit
    } catch (err) {
        console.error("Failed to initialize Upstash Redis Ratelimit client:", err)
        return null
    }
}

/**
 * Check rate limit for a given identifier (IP or user ID).
 * Uses Upstash Redis if configured; falls back to in-memory Map.
 */
export async function checkRateLimit(
    identifier: string,
    options: RateLimitOptions = { maxRequests: 10, windowSeconds: 60 }
): Promise<RateLimitResult> {
    const ratelimit = getUpstashRatelimit(options)

    if (ratelimit) {
        try {
            const { success, limit, remaining, reset } = await ratelimit.limit(identifier)
            return {
                success,
                remaining,
                resetIn: Math.ceil((reset - Date.now()) / 1000),
            }
        } catch (err) {
            console.error("Upstash Rate Limiting failed, falling back to memory:", err)
        }
    }

    const now = Date.now()
    const windowMs = options.windowSeconds * 1000
    const key = `${identifier}`

    const entry = rateLimitMap.get(key)

    if (!entry || now > entry.resetTime) {
        // New window
        rateLimitMap.set(key, {
            count: 1,
            resetTime: now + windowMs,
        })
        return {
            success: true,
            remaining: options.maxRequests - 1,
            resetIn: options.windowSeconds,
        }
    }

    if (entry.count >= options.maxRequests) {
        return {
            success: false,
            remaining: 0,
            resetIn: Math.ceil((entry.resetTime - now) / 1000),
        }
    }

    entry.count++
    return {
        success: true,
        remaining: options.maxRequests - entry.count,
        resetIn: Math.ceil((entry.resetTime - now) / 1000),
    }
}

/**
 * Get client IP from request headers.
 */
export function getClientIp(request: Request): string {
    // x-real-ip is typically set by the reverse proxy (e.g. Nginx, Vercel) and cannot be spoofed by the client
    const realIp = request.headers.get("x-real-ip")
    if (realIp) return realIp

    // If using x-forwarded-for, the safest is to take the first IP, but it can be spoofed 
    // if the proxy doesn't overwrite it. 
    const forwarded = request.headers.get("x-forwarded-for")
    if (forwarded) {
        return forwarded.split(",")[0].trim()
    }
    
    return "unknown"
}
