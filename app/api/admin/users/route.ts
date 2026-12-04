import { NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"
import { createAdminClient } from "@/lib/supabase/admin"
import { requireAdmin } from "@/lib/admin-utils"
import { can } from "@/lib/admin-access"
import { applyTeamChange } from "@/lib/team-server"

// admin_roles is the only source of truth for panel access (profiles.role is deprecated).
// The response keeps `role: "admin" | "customer"` so the UI can render a simple switch.

// GET - Listar todos los usuarios
export async function GET() {
    try {
        const supabase = await createClient()
        const { access, error: authError } = await requireAdmin(supabase)
        if (authError) {
            return NextResponse.json({ error: authError.message }, { status: authError.status })
        }
        if (!can(access, "customers") && !can(access, "team")) {
            return NextResponse.json({ error: "Tu usuario no tiene permiso para esta sección del panel" }, { status: 403 })
        }

        // auth.users es la lista completa; profiles puede faltar para cuentas antiguas
        const adminClient = createAdminClient()
        const [{ data: authData, error }, { data: profiles }, { data: roles }] = await Promise.all([
            adminClient.auth.admin.listUsers({ perPage: 1000 }),
            adminClient.from("profiles").select("*"),
            adminClient.from("admin_roles").select("user_id, role"),
        ])

        if (error) {
            return NextResponse.json({ error: error.message }, { status: 500 })
        }

        const roleById = new Map((roles || []).map((r) => [r.user_id, r.role as string]))
        const profileById = new Map((profiles || []).map((p) => [p.id, p]))
        const users = authData.users
            .map((u) => {
                const profile = profileById.get(u.id) ?? {}
                return {
                    ...profile,
                    id: u.id,
                    email: profile.email || u.email,
                    full_name: profile.full_name || (u.user_metadata?.full_name as string | undefined) || null,
                    phone: profile.phone || u.phone || null,
                    created_at: profile.created_at || u.created_at,
                    role: roleById.has(u.id) ? "admin" : "customer",
                    admin_role: roleById.get(u.id) ?? null,
                }
            })
            .sort((a, b) => b.created_at.localeCompare(a.created_at))

        return NextResponse.json({ users, canManageTeam: can(access, "team") })
    } catch (error) {
        console.error("Error fetching users:", error)
        return NextResponse.json({ error: "Error interno" }, { status: 500 })
    }
}

// PUT - Conceder o revocar acceso de administrador (solo quien gestiona el equipo)
export async function PUT(request: Request) {
    try {
        const supabase = await createClient()
        const { user, access, error: authError } = await requireAdmin(supabase, "team")
        if (authError || !user || !access) {
            return NextResponse.json({ error: authError?.message }, { status: authError?.status ?? 401 })
        }

        const { id, role } = await request.json()
        if (!id || (role !== "admin" && role !== "customer")) {
            return NextResponse.json({ error: "ID y rol (admin | customer) requeridos" }, { status: 400 })
        }

        const problem = await applyTeamChange({
            actor: { id: user.id, access },
            targetId: id,
            nextRole: role === "admin" ? "admin" : null,
            keepExisting: true,
        })
        if (problem) return NextResponse.json({ error: problem }, { status: 400 })

        return NextResponse.json({ user: { id, role } })
    } catch (error) {
        console.error("Error updating user:", error)
        return NextResponse.json({ error: "Error interno" }, { status: 500 })
    }
}
