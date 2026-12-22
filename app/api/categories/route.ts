import { NextResponse } from "next/server"
import { fallbackCategories } from "@/lib/constants"
import { getShopCategories } from "@/lib/catalog-server"
import { checkRateLimit, getClientIp } from "@/lib/rate-limit"

// The IP limit needs request headers. Cache successful responses at the edge only.
export const dynamic = "force-dynamic"

export async function GET(request: Request) {
    try {
        const ip = getClientIp(request)
        const rateLimit = await checkRateLimit(`categories:${ip}`, { maxRequests: 60, windowSeconds: 60 })
        if (!rateLimit.success) {
            return NextResponse.json({ categories: fallbackCategories })
        }
        const categories = await getShopCategories()
        return NextResponse.json(
            { categories },
            { headers: { "Cache-Control": "public, s-maxage=300, stale-while-revalidate=600" } }
        )
    } catch (error) {
        console.error("Categories error:", error)
        return NextResponse.json({ categories: fallbackCategories })
    }
}
