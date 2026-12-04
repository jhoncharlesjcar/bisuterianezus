import { NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"
import { createAdminClient } from "@/lib/supabase/admin"
import { requireAdmin } from "@/lib/admin-utils"

// GET - Últimos registros de auditoría con el nombre del administrador que actuó
export async function GET(request: Request) {
    try {
        const supabase = await createClient()
        const { error: authError } = await requireAdmin(supabase, "audit")
        if (authError) {
            return NextResponse.json({ error: authError.message }, { status: authError.status })
        }

        const { searchParams } = new URL(request.url)
        const limit = Math.min(Math.max(Number(searchParams.get("limit")) || 100, 1), 500)

        const adminClient = createAdminClient()
        const { data: logs, error } = await adminClient
            .from("site_audit_logs")
            .select("id, action, entity_type, entity_id, details, user_id, created_at")
            .order("created_at", { ascending: false })
            .limit(limit)

        if (error) {
            return NextResponse.json({ error: error.message }, { status: 500 })
        }

        const userIds = [...new Set((logs || []).map((l) => l.user_id).filter(Boolean))]
        const { data: profiles } = userIds.length
            ? await adminClient.from("profiles").select("id, full_name, email").in("id", userIds)
            : { data: [] as { id: string; full_name: string | null; email: string | null }[] }

        const names = new Map((profiles || []).map((p) => [p.id, p.full_name || p.email || "Administrador"]))

        return NextResponse.json({
            logs: (logs || []).map((l) => ({ ...l, user_name: l.user_id ? names.get(l.user_id) ?? "Administrador" : "Sistema" })),
        })
    } catch (error) {
        console.error("Error fetching audit logs:", error)
        return NextResponse.json({ error: "Error interno" }, { status: 500 })
    }
}
