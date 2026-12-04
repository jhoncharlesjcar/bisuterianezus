import { NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"
import { getCurrentUser, hasAdminArea } from "@/lib/admin-utils"

export const OAUTH_STATE_COOKIE = "tiktok_oauth_state"

export async function requireAdminUser() {
    const supabase = await createClient()
    const user = await getCurrentUser(supabase)
    if (!user) return { error: NextResponse.json({ error: "No autorizado" }, { status: 401 }) }
    const isAdmin = await hasAdminArea(supabase, "content")
    if (!isAdmin) return { error: NextResponse.json({ error: "Acceso denegado" }, { status: 403 }) }
    return { supabase, user }
}
