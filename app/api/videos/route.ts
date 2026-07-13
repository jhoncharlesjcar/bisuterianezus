import { NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"
import { checkPayloadSize } from "@/lib/security-utils"

export const dynamic = 'force-dynamic'

// GET - Fetch published videos with linked products for the storefront
export async function GET(request: Request) {
    try {
        // A04: Limit request header/payload size to prevent DoS
        if (!checkPayloadSize(request, 10 * 1024)) {
            return NextResponse.json({ error: "Payload too large" }, { status: 413 })
        }

        const supabase = await createClient()

        // Fetch videos with status 'published' and publish_at in the past
        const { data: dbVideos, error } = await supabase
            .from("videos")
            .select(`
                *,
                video_products (
                    sort_order,
                    product:products (*)
                )
            `)
            .eq("status", "published")
            .lte("publish_at", new Date().toISOString())
            .order("publish_at", { ascending: false })

        if (error) {
            return NextResponse.json({ error: error.message }, { status: 500 })
        }

        // Sort linked products by sort_order ascending in JavaScript
        const formattedVideos = (dbVideos || []).map((video) => {
            const sortedProducts = (video.video_products || [])
                .sort((a: any, b: any) => a.sort_order - b.sort_order)
                .map((vp: any) => ({
                    sort_order: vp.sort_order,
                    ...vp.product
                }))

            return {
                id: video.id,
                title: video.title,
                source: video.source,
                video_url: video.video_url,
                external_id: video.external_id,
                thumbnail_url: video.thumbnail_url,
                status: video.status,
                publish_at: video.publish_at,
                created_at: video.created_at,
                products: sortedProducts
            }
        })

        return NextResponse.json({ videos: formattedVideos })
    } catch (error) {
        console.error("Error fetching public videos:", error)
        return NextResponse.json({ error: "Internal server error" }, { status: 500 })
    }
}
