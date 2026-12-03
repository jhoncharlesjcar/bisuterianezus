import { NextResponse } from "next/server"
import { createAdminClient } from "@/lib/supabase/admin"
import { logAuditAction } from "@/lib/audit-utils"
import {
    TikTokError, disconnectTikTok, getTikTokConfig, missingTableHint, rankVideos, suggestedTitle,
    syncTikTokVideos, type TikTokSort,
} from "@/lib/tiktok"
import { requireAdminUser } from "./_auth"

export const dynamic = "force-dynamic"

const SORTS: TikTokSort[] = ["views", "likes", "recent"]

// GET - Connection status and the account's videos, ranked. Never returns tokens.
export async function GET(request: Request) {
    const auth = await requireAdminUser()
    if ("error" in auth) return auth.error

    const config = getTikTokConfig()
    const base = (process.env.NEXT_PUBLIC_BASE_URL || "").replace(/\/$/, "")
    const setup = {
        configured: Boolean(config),
        redirectUri: base ? `${base}/api/admin/tiktok/callback` : null,
    }
    if (!config) return NextResponse.json({ ...setup, connected: false, videos: [] })

    const db = createAdminClient()
    const { data: conn, error } = await db
        .from("tiktok_connection")
        .select("display_name, avatar_url, last_synced_at, last_sync_error, refresh_expires_at")
        .eq("id", true)
        .maybeSingle()
    if (error) {
        return NextResponse.json({ ...setup, connected: false, videos: [], error: missingTableHint(error) || error.message })
    }
    if (!conn) return NextResponse.json({ ...setup, connected: false, videos: [] })

    const sortParam = new URL(request.url).searchParams.get("sort") as TikTokSort
    const sort = SORTS.includes(sortParam) ? sortParam : "views"

    const [{ data: videos }, { data: inReels }] = await Promise.all([
        db.from("tiktok_videos").select("*").limit(200),
        db.from("videos").select("external_id").eq("source", "tiktok"),
    ])
    const shown = new Set((inReels || []).map((v) => v.external_id))

    return NextResponse.json({
        ...setup,
        connected: true,
        account: { name: conn.display_name, avatarUrl: conn.avatar_url },
        lastSyncedAt: conn.last_synced_at,
        lastSyncError: conn.last_sync_error,
        refreshExpiresAt: conn.refresh_expires_at,
        sort,
        videos: rankVideos(videos || [], sort).map((v) => ({
            ...v,
            suggested_title: suggestedTitle(v),
            in_reels: shown.has(v.id),
        })),
    })
}

// POST - Sync now
export async function POST() {
    const auth = await requireAdminUser()
    if ("error" in auth) return auth.error
    const config = getTikTokConfig()
    if (!config) return NextResponse.json({ error: "La app de TikTok no está configurada." }, { status: 500 })

    try {
        const { count } = await syncTikTokVideos(config)
        return NextResponse.json({ success: true, count })
    } catch (err) {
        const reconnect = err instanceof TikTokError && (err.code === "reconnect" || err.code === "not_connected")
        return NextResponse.json(
            { error: err instanceof Error ? err.message : "No se pudo sincronizar con TikTok.", reconnect },
            { status: reconnect ? 409 : 502 }
        )
    }
}

// DELETE - Disconnect the account (videos already in Nezus Reels stay)
export async function DELETE() {
    const auth = await requireAdminUser()
    if ("error" in auth) return auth.error
    await disconnectTikTok(getTikTokConfig())
    await logAuditAction({ action: "UPDATE", entity_type: "CONFIG", entity_id: "tiktok", details: "Cuenta de TikTok desconectada", user_id: auth.user.id })
    return NextResponse.json({ success: true })
}
