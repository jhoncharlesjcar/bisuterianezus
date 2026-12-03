// lib/tiktok.ts
// TikTok Display API (Login Kit + video.list): connects the store's TikTok account once,
// keeps its tokens fresh and syncs its videos so the Studio can pick the ones shown in
// Nezus Reels. Server only: tokens live in public.tiktok_connection (no RLS policies).
//
// Docs: https://developers.tiktok.com/doc/login-kit-web
//       https://developers.tiktok.com/doc/display-api-get-started

import { createAdminClient } from "@/lib/supabase/admin"

export const TIKTOK_SCOPES = ["user.info.basic", "video.list"] as const
const AUTHORIZE_URL = "https://www.tiktok.com/v2/auth/authorize/"
const API = "https://open.tiktokapis.com/v2"
const VIDEO_FIELDS = [
    "id", "title", "video_description", "cover_image_url", "share_url", "embed_link",
    "duration", "create_time", "view_count", "like_count", "comment_count", "share_count",
].join(",")
/** Pages of 20: enough for the account's recent and most watched videos */
const MAX_PAGES = 5
/** Refresh a little before TikTok's 24 h expiry */
const REFRESH_MARGIN_MS = 10 * 60 * 1000

export type TikTokSort = "views" | "likes" | "recent"

export interface TikTokVideo {
    id: string
    title: string | null
    description: string | null
    cover_image_url: string | null
    share_url: string | null
    embed_link: string | null
    duration: number | null
    view_count: number
    like_count: number
    comment_count: number
    share_count: number
    created_on_tiktok: string | null
}

export interface TikTokConfig {
    clientKey: string
    clientSecret: string
    redirectUri: string
}

export class TikTokError extends Error {
    constructor(message: string, readonly code?: string) {
        super(message)
    }
}

/** null when the TikTok app keys are not set yet (the Studio explains what to do) */
export function getTikTokConfig(): TikTokConfig | null {
    const clientKey = process.env.TIKTOK_CLIENT_KEY
    const clientSecret = process.env.TIKTOK_CLIENT_SECRET
    const base = (process.env.NEXT_PUBLIC_BASE_URL || "").replace(/\/$/, "")
    if (!clientKey || !clientSecret || !base) return null
    return { clientKey, clientSecret, redirectUri: `${base}/api/admin/tiktok/callback` }
}

export function buildAuthorizeUrl(config: TikTokConfig, state: string): string {
    const params = new URLSearchParams({
        client_key: config.clientKey,
        scope: TIKTOK_SCOPES.join(","),
        response_type: "code",
        redirect_uri: config.redirectUri,
        state,
    })
    return `${AUTHORIZE_URL}?${params.toString()}`
}

/** Display API video → row for public.tiktok_videos */
export function mapApiVideo(v: Record<string, any>): TikTokVideo {
    const num = (x: unknown) => (Number.isFinite(Number(x)) ? Number(x) : 0)
    return {
        id: String(v.id),
        title: v.title || null,
        description: v.video_description || null,
        cover_image_url: v.cover_image_url || null,
        share_url: v.share_url || null,
        embed_link: v.embed_link || null,
        duration: v.duration != null ? num(v.duration) : null,
        view_count: num(v.view_count),
        like_count: num(v.like_count),
        comment_count: num(v.comment_count),
        share_count: num(v.share_count),
        created_on_tiktok: v.create_time ? new Date(num(v.create_time) * 1000).toISOString() : null,
    }
}

/** "Destacados": TikTok does not say which videos are pinned, so rank by the metric chosen */
export function rankVideos<T extends Pick<TikTokVideo, "view_count" | "like_count" | "created_on_tiktok">>(
    videos: T[],
    sort: TikTokSort = "views"
): T[] {
    const time = (v: T) => (v.created_on_tiktok ? Date.parse(v.created_on_tiktok) : 0)
    const key: Record<TikTokSort, (v: T) => number> = {
        views: (v) => v.view_count,
        likes: (v) => v.like_count,
        recent: time,
    }
    return [...videos].sort((a, b) => key[sort](b) - key[sort](a) || time(b) - time(a))
}

/** Title for the store card: the TikTok title, or the first line of the description */
export function suggestedTitle(v: Pick<TikTokVideo, "title" | "description">): string {
    const raw = (v.title || v.description || "").split("\n")[0]
    const clean = raw.replace(/#[\p{L}\p{N}_]+/gu, "").replace(/\s+/g, " ").trim()
    return (clean || "Video de TikTok").slice(0, 150)
}

// ── HTTP ────────────────────────────────────────────────────────────────────

interface TokenResponse {
    access_token: string
    refresh_token: string
    open_id: string
    scope: string
    expires_in: number
    refresh_expires_in: number
}

async function tokenRequest(config: TikTokConfig, body: Record<string, string>): Promise<TokenResponse> {
    const res = await fetch(`${API}/oauth/token/`, {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded", "Cache-Control": "no-cache" },
        body: new URLSearchParams({ client_key: config.clientKey, client_secret: config.clientSecret, ...body }),
        cache: "no-store",
    })
    const data = await res.json().catch(() => ({}))
    if (!res.ok || data.error || !data.access_token) {
        throw new TikTokError(data.error_description || data.error || `TikTok respondió ${res.status}`, data.error)
    }
    return data as TokenResponse
}

async function apiRequest<T>(path: string, accessToken: string, init: RequestInit = {}): Promise<T> {
    const res = await fetch(`${API}${path}`, {
        ...init,
        headers: { Authorization: `Bearer ${accessToken}`, "Content-Type": "application/json", ...(init.headers || {}) },
        cache: "no-store",
    })
    const body = await res.json().catch(() => ({}))
    const code = body?.error?.code
    if (!res.ok || (code && code !== "ok")) {
        throw new TikTokError(body?.error?.message || `TikTok respondió ${res.status}`, code)
    }
    return body.data as T
}

function expiryFrom(seconds: number): string {
    return new Date(Date.now() + seconds * 1000).toISOString()
}

// ── Connection ──────────────────────────────────────────────────────────────

/** Exchanges the OAuth code, reads the account name and stores the tokens */
export async function connectWithCode(config: TikTokConfig, code: string, userId: string) {
    const token = await tokenRequest(config, {
        code,
        grant_type: "authorization_code",
        redirect_uri: config.redirectUri,
    })

    const missing = TIKTOK_SCOPES.filter((s) => !token.scope?.split(",").includes(s))
    if (missing.length > 0) {
        throw new TikTokError(`Falta autorizar: ${missing.join(", ")}. Vuelve a conectar y acepta todos los permisos.`)
    }

    let display_name: string | null = null
    let avatar_url: string | null = null
    try {
        const info = await apiRequest<{ user: { display_name?: string; avatar_url?: string } }>(
            "/user/info/?fields=open_id,display_name,avatar_url",
            token.access_token
        )
        display_name = info.user?.display_name || null
        avatar_url = info.user?.avatar_url || null
    } catch {
        // The name is only for display; the connection still works without it
    }

    const db = createAdminClient()
    const { error } = await db.from("tiktok_connection").upsert({
        id: true,
        open_id: token.open_id,
        display_name,
        avatar_url,
        access_token: token.access_token,
        refresh_token: token.refresh_token,
        scope: token.scope,
        expires_at: expiryFrom(token.expires_in),
        refresh_expires_at: expiryFrom(token.refresh_expires_in),
        connected_by: userId,
        last_sync_error: null,
        updated_at: new Date().toISOString(),
    })
    if (error) throw new TikTokError(missingTableHint(error) || error.message)
}

export function missingTableHint(error: { code?: string; message?: string } | null): string | null {
    if (error?.code === "42P01" || error?.code === "PGRST205" || /tiktok_(connection|videos)/.test(error?.message || "")) {
        return "Falta actualizar la base de datos: ejecuta la migración 20261207_tiktok_sync.sql en Supabase."
    }
    return null
}

/** Access token valid for the next minutes, refreshing it (and the stored row) when needed */
async function getAccessToken(config: TikTokConfig): Promise<string> {
    const db = createAdminClient()
    const { data: conn, error } = await db.from("tiktok_connection").select("*").eq("id", true).maybeSingle()
    if (error) throw new TikTokError(missingTableHint(error) || error.message)
    if (!conn) throw new TikTokError("La cuenta de TikTok no está conectada.", "not_connected")

    if (Date.parse(conn.expires_at) - Date.now() > REFRESH_MARGIN_MS) return conn.access_token

    if (Date.parse(conn.refresh_expires_at) <= Date.now()) {
        throw new TikTokError("La autorización de TikTok caducó. Vuelve a conectar la cuenta.", "reconnect")
    }

    const token = await tokenRequest(config, { grant_type: "refresh_token", refresh_token: conn.refresh_token })
    await db.from("tiktok_connection").update({
        access_token: token.access_token,
        refresh_token: token.refresh_token,
        scope: token.scope,
        expires_at: expiryFrom(token.expires_in),
        refresh_expires_at: expiryFrom(token.refresh_expires_in),
        updated_at: new Date().toISOString(),
    }).eq("id", true)
    return token.access_token
}

/**
 * Downloads the account's videos into public.tiktok_videos, drops the ones deleted on
 * TikTok and refreshes the covers of the videos already shown in Nezus Reels (TikTok's
 * cover links expire). Errors are stored on the connection so the Studio can show them.
 */
export async function syncTikTokVideos(config: TikTokConfig): Promise<{ count: number }> {
    const db = createAdminClient()
    const startedAt = new Date().toISOString()
    try {
        const accessToken = await getAccessToken(config)

        const videos: TikTokVideo[] = []
        let cursor: number | undefined
        for (let page = 0; page < MAX_PAGES; page++) {
            const data = await apiRequest<{ videos?: Record<string, any>[]; cursor?: number; has_more?: boolean }>(
                `/video/list/?fields=${VIDEO_FIELDS}`,
                accessToken,
                { method: "POST", body: JSON.stringify(cursor ? { max_count: 20, cursor } : { max_count: 20 }) }
            )
            videos.push(...(data.videos || []).map(mapApiVideo))
            if (!data.has_more || !data.cursor) break
            cursor = data.cursor
        }

        if (videos.length > 0) {
            const { error } = await db
                .from("tiktok_videos")
                .upsert(videos.map((v) => ({ ...v, synced_at: startedAt })))
            if (error) throw new TikTokError(missingTableHint(error) || error.message)
        }
        // Only prune after a complete listing: a partial one would hide older videos
        if (videos.length < MAX_PAGES * 20) {
            await db.from("tiktok_videos").delete().lt("synced_at", startedAt)
        }

        // Fresh covers for the videos already in Nezus Reels
        await Promise.all(
            videos
                .filter((v) => v.cover_image_url)
                .map((v) =>
                    db.from("videos")
                        .update({ thumbnail_url: v.cover_image_url })
                        .eq("source", "tiktok")
                        .eq("external_id", v.id)
                )
        )

        await db.from("tiktok_connection")
            .update({ last_synced_at: new Date().toISOString(), last_sync_error: null })
            .eq("id", true)
        return { count: videos.length }
    } catch (err) {
        const message = err instanceof Error ? err.message : String(err)
        await db.from("tiktok_connection").update({ last_sync_error: message.slice(0, 500) }).eq("id", true)
        throw err
    }
}

/** Revokes the tokens on TikTok (best effort) and forgets the account and its videos */
export async function disconnectTikTok(config: TikTokConfig | null) {
    const db = createAdminClient()
    const { data: conn } = await db.from("tiktok_connection").select("access_token").eq("id", true).maybeSingle()
    if (conn && config) {
        await fetch(`${API}/oauth/revoke/`, {
            method: "POST",
            headers: { "Content-Type": "application/x-www-form-urlencoded" },
            body: new URLSearchParams({ client_key: config.clientKey, client_secret: config.clientSecret, token: conn.access_token }),
            cache: "no-store",
        }).catch(() => null)
    }
    await db.from("tiktok_connection").delete().eq("id", true)
    await db.from("tiktok_videos").delete().neq("id", "")
}
