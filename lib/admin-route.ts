import { NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"
import { requireAdmin } from "@/lib/admin-utils"
import type { AdminCapability } from "@/lib/admin-access"

/**
 * Guard for admin API routes: signed in, admin, and allowed in `areas` (any of them).
 * Returns the Supabase client and user, or a ready JSON error response.
 */
export async function requireAdminRoute(...areas: AdminCapability[]) {
    const supabase = await createClient()
    const auth = await requireAdmin(supabase)
    if (auth.error) {
        return { error: NextResponse.json({ error: auth.error.message }, { status: auth.error.status }) }
    }
    if (areas.length && !areas.some((a) => auth.access.capabilities.includes(a))) {
        return {
            error: NextResponse.json({ error: "Tu usuario no tiene permiso para esta sección del panel" }, { status: 403 }),
        }
    }
    return { supabase, user: auth.user, access: auth.access }
}
