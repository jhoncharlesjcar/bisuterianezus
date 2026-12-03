import { NextResponse } from "next/server"
import { randomBytes } from "crypto"
import { buildAuthorizeUrl, getTikTokConfig } from "@/lib/tiktok"
import { OAUTH_STATE_COOKIE, requireAdminUser } from "../_auth"

export const dynamic = "force-dynamic"

// GET - Sends the admin to TikTok to authorize the store's account
export async function GET() {
    const auth = await requireAdminUser()
    if ("error" in auth) return auth.error

    const config = getTikTokConfig()
    if (!config) {
        return NextResponse.json({ error: "Faltan TIKTOK_CLIENT_KEY, TIKTOK_CLIENT_SECRET o NEXT_PUBLIC_BASE_URL." }, { status: 500 })
    }

    // Random state, checked on the way back, so nobody can attach their own account
    const state = randomBytes(24).toString("hex")
    const res = NextResponse.redirect(buildAuthorizeUrl(config, state))
    res.cookies.set(OAUTH_STATE_COOKIE, state, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        path: "/api/admin/tiktok",
        maxAge: 600,
    })
    return res
}
