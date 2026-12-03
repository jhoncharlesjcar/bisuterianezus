import { NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"
import { createAdminClient } from "@/lib/supabase/admin"
import { requireAdmin } from "@/lib/admin-utils"
import { logAuditAction } from "@/lib/audit-utils"
import { serverCache, CACHE_KEYS } from "@/lib/cache"

// admin_roles is the only source of truth for panel access (profiles.role is deprecated).
// The response keeps `role: "admin" | "customer"` so the UI can render a simple switch.

// GET - Listar todos los usuarios
export async function GET() {
    try {
        const supabase = await createClient()
        const { error: authError } = await requireAdmin(supabase)
        if (authError) {
            return NextResponse.json({ error: authError.message }, { status: authError.status })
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

        const adminIds = new Set((roles || []).map((r) => r.user_id))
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
                    role: adminIds.has(u.id) ? "admin" : "customer",
                }
            })
            .sort((a, b) => b.created_at.localeCompare(a.created_at))

        return NextResponse.json({ users })
    } catch (error) {
        console.error("Error fetching users:", error)
        return NextResponse.json({ error: "Error interno" }, { status: 500 })
    }
}

// PUT - Conceder o revocar acceso de administrador
export async function PUT(request: Request) {
    try {
        const supabase = await createClient()
        const { user, error: authError } = await requireAdmin(supabase)
        if (authError || !user) {
            return NextResponse.json({ error: authError?.message }, { status: authError?.status ?? 401 })
        }

        const { id, role } = await request.json()
        if (!id || (role !== "admin" && role !== "customer")) {
            return NextResponse.json({ error: "ID y rol (admin | customer) requeridos" }, { status: 400 })
        }

        if (id === user.id && role !== "admin") {
            return NextResponse.json({ error: "No puedes quitarte tu propio acceso de administrador" }, { status: 400 })
        }

        const adminClient = createAdminClient()
        const { error } = role === "admin"
            ? await adminClient.from("admin_roles").upsert({ user_id: id, role: "admin" }, { onConflict: "user_id" })
            : await adminClient.from("admin_roles").delete().eq("user_id", id)

        if (error) {
            return NextResponse.json({ error: error.message }, { status: 500 })
        }

        serverCache.invalidate(CACHE_KEYS.ADMIN_ROLE(id))
        await logAuditAction({
            action: "UPDATE",
            entity_type: "AUTH",
            entity_id: id,
            details: role === "admin" ? "Acceso de administrador concedido" : "Acceso de administrador revocado",
            user_id: user.id,
        })

        return NextResponse.json({ user: { id, role } })
    } catch (error) {
        console.error("Error updating user:", error)
        return NextResponse.json({ error: "Error interno" }, { status: 500 })
    }
}
