import { NextResponse } from "next/server"
import { createPublicClient } from "@/lib/supabase/server"
import { serverCache, CACHE_KEYS, CACHE_TTL } from "@/lib/cache"
import { fallbackCategories, categoryImages } from "@/lib/constants"
import { checkRateLimit, getClientIp } from "@/lib/rate-limit"

export const fetchCache = 'force-cache';

export async function GET(request: Request) {
    try {
        const ip = getClientIp(request)
        const rateLimit = await checkRateLimit(`categories:${ip}`, { maxRequests: 60, windowSeconds: 60 })
        if (!rateLimit.success) {
            return NextResponse.json({ categories: fallbackCategories })
        }
        // Check server-side cache first
        const cached = serverCache.get(CACHE_KEYS.CATEGORIES)
        if (cached && Array.isArray(cached) && cached.length > 0) {
            const cachedMerged = [
                ...cached.map((c: any) => ({ ...c, image_url: categoryImages[c.slug] || c.image_url })),
                ...fallbackCategories.filter(f => !cached.some((c: { slug?: string }) => (c.slug || "").toLowerCase() === (f.slug || "").toLowerCase()))
            ]
            return NextResponse.json({ categories: cachedMerged })
        }

        const supabase = createPublicClient()
        const { data: categories, error } = await supabase
            .from("categories")
            .select("id, name, slug, image_url")
            .in("slug", ["aretes", "collares", "pulseras", "carteras", "resplandor-estival", "elegancia-nocturna", "geometria-del-lujo", "coleccion-estelar", "edicion-limitada"])
            .order("name")

        const dbCategories = (categories || []).filter(Boolean).map(c => ({
            ...c,
            image_url: categoryImages[c.slug] || c.image_url
        }))
        const mergedCategories = [
            ...dbCategories,
            ...fallbackCategories.filter(f => Boolean(f) && !dbCategories.some((c: { slug?: string }) => c && (c.slug || "").toLowerCase() === (f.slug || "").toLowerCase()))
        ]

        // Cache the result
        serverCache.set(CACHE_KEYS.CATEGORIES, mergedCategories, CACHE_TTL.CATEGORIES)

        return NextResponse.json({ categories: mergedCategories })
    } catch (error) {
        console.error("Categories error:", error)
        return NextResponse.json({ categories: fallbackCategories })
    }
}

