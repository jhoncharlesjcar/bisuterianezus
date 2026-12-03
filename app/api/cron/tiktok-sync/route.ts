import { NextResponse } from "next/server"
import { createAdminClient } from "@/lib/supabase/admin"
import { getTikTokConfig, syncTikTokVideos } from "@/lib/tiktok"

export const dynamic = "force-dynamic"

// Daily: new videos and fresh metrics and covers (TikTok's cover links expire)
export async function GET(request: Request) {
    const cronSecret = process.env.CRON_SECRET
    if (!cronSecret) return NextResponse.json({ error: "Cron no configurado" }, { status: 500 })
    if (request.headers.get("Authorization") !== `Bearer ${cronSecret}`) {
        return NextResponse.json({ error: "No autorizado" }, { status: 401 })
    }

    const config = getTikTokConfig()
    if (!config) return NextResponse.json({ skipped: "La app de TikTok no está configurada." })

    const { data: conn } = await createAdminClient().from("tiktok_connection").select("open_id").eq("id", true).maybeSingle()
    if (!conn) return NextResponse.json({ skipped: "No hay cuenta de TikTok conectada." })

    try {
        const { count } = await syncTikTokVideos(config)
        return NextResponse.json({ success: true, count })
    } catch (err) {
        return NextResponse.json({ success: false, error: err instanceof Error ? err.message : String(err) }, { status: 502 })
    }
}
