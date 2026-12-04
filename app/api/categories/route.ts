import { NextResponse } from "next/server"
import { fallbackCategories } from "@/lib/constants"
import { getShopCategories } from "@/lib/catalog-server"
import { checkRateLimit, getClientIp } from "@/lib/rate-limit"

// Categories and collections shown in the menus: the four base pages plus anything
// created in the panel that has visible products. Cached at the edge for 5 minutes.
export const revalidate = 300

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
