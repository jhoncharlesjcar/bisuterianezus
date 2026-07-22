import { NextResponse } from "next/server"
import { createPublicClient } from "@/lib/supabase/server"
import { serverCache, CACHE_KEYS, CACHE_TTL } from "@/lib/cache"

export const fetchCache = 'force-cache';

export async function GET() {
    try {
        // Check server-side cache first
        const cached = serverCache.get(CACHE_KEYS.CATEGORIES)
        if (cached) {
            return NextResponse.json({ categories: cached })
        }

        const supabase = createPublicClient()
        const { data: categories, error } = await supabase
            .from("categories")
            .select("id, name, slug, image_url")
            .in("slug", ["aretes", "collares", "pulseras", "carteras", "resplandor-estival", "elegancia-nocturna", "geometria-del-lujo", "coleccion-estelar", "edicion-limitada"])
            .order("name")

        if (error) {
            console.error("Categories fetch error:", error)
            return NextResponse.json({ categories: [] })
        }

        // Cache the result
        const result = categories || []
        serverCache.set(CACHE_KEYS.CATEGORIES, result, CACHE_TTL.CATEGORIES)

        return NextResponse.json({ categories: result })
    } catch (error) {
        console.error("Categories error:", error)
        return NextResponse.json({ error: "Internal server error" }, { status: 500 })
    }
}

