import { NextResponse, type NextRequest } from "next/server"
import { timingSafeEqual } from "crypto"
import { connectWithCode, getTikTokConfig, syncTikTokVideos } from "@/lib/tiktok"
import { logAuditAction } from "@/lib/audit-utils"
import { OAUTH_STATE_COOKIE, requireAdminUser } from "../_auth"

export const dynamic = "force-dynamic"

function backToStudio(request: NextRequest, params: Record<string, string>) {
    const url = new URL("/admin/studio", request.url)
    url.searchParams.set("module", "video-commerce")
    for (const [k, v] of Object.entries(params)) url.searchParams.set(k, v)
    const res = NextResponse.redirect(url)
    res.cookies.set(OAUTH_STATE_COOKIE, "", { path: "/api/admin/tiktok", maxAge: 0 })
    return res
}

function sameState(a: string | undefined, b: string | null): boolean {
    if (!a || !b || a.length !== b.length) return false
    return timingSafeEqual(Buffer.from(a), Buffer.from(b))
}

// GET - TikTok returns here after the account owner accepts (or cancels)
export async function GET(request: NextRequest) {
    const auth = await requireAdminUser()
    if ("error" in auth) return backToStudio(request, { tiktok_error: "Inicia sesión como administrador y vuelve a conectar." })

    const config = getTikTokConfig()
    if (!config) return backToStudio(request, { tiktok_error: "Faltan las claves de la app de TikTok." })

    const { searchParams } = new URL(request.url)
    if (searchParams.get("error")) {
        return backToStudio(request, { tiktok_error: searchParams.get("error_description") || "Se canceló la conexión con TikTok." })
    }
    if (!sameState(request.cookies.get(OAUTH_STATE_COOKIE)?.value, searchParams.get("state"))) {
        return backToStudio(request, { tiktok_error: "La conexión expiró o no es válida. Vuelve a intentarlo." })
    }
    const code = searchParams.get("code")
    if (!code) return backToStudio(request, { tiktok_error: "TikTok no devolvió el código de autorización." })

    try {
        await connectWithCode(config, code, auth.user.id)
        await logAuditAction({ action: "UPDATE", entity_type: "CONFIG", entity_id: "tiktok", details: "Cuenta de TikTok conectada", user_id: auth.user.id })
    } catch (err) {
        return backToStudio(request, { tiktok_error: err instanceof Error ? err.message : "No se pudo conectar TikTok." })
    }

    // First sync right away so the list is ready; a failure here is shown in the Studio
    await syncTikTokVideos(config).catch(() => null)
    return backToStudio(request, { tiktok: "connected" })
}
