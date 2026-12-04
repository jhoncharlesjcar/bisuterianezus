import "server-only"
import { createAdminClient } from "@/lib/supabase/admin"
import { invalidateAdminAccess } from "@/lib/admin-utils"
import { logAuditAction } from "@/lib/audit-utils"
import {
    ADMIN_AREAS,
    normalizePermissions,
    teamChangeError,
    type AdminAccess,
    type AdminArea,
    type AdminRoleName,
} from "@/lib/admin-access"

/** Areas a new admin gets when added from Usuarios; adjustable in Equipo */
export const DEFAULT_NEW_ADMIN_AREAS: AdminArea[] = ["products", "orders"]

export interface TeamMember {
    user_id: string
    email: string | null
    full_name: string | null
    role: AdminRoleName
    permissions: AdminArea[]
    created_at: string | null
}

export async function listTeam(): Promise<TeamMember[]> {
    const admin = createAdminClient()
    const { data: roles, error } = await admin.from("admin_roles").select("user_id, role, permissions, created_at")
    if (error) throw new Error(error.message)
    const ids = (roles ?? []).map((r) => r.user_id)
    const { data: profiles } = ids.length
        ? await admin.from("profiles").select("id, email, full_name").in("id", ids)
        : { data: [] as { id: string; email: string | null; full_name: string | null }[] }
    const byId = new Map((profiles ?? []).map((p) => [p.id, p]))
    const missing = ids.filter((id) => !byId.get(id)?.email)
    // Accounts without a profile row: read the email from auth
    await Promise.all(
        missing.map(async (id) => {
            const { data } = await admin.auth.admin.getUserById(id)
            if (data?.user) byId.set(id, { id, email: data.user.email ?? null, full_name: (data.user.user_metadata?.full_name as string) ?? null })
        }),
    )
    return (roles ?? [])
        .map((r) => ({
            user_id: r.user_id,
            email: byId.get(r.user_id)?.email ?? null,
            full_name: byId.get(r.user_id)?.full_name ?? null,
            role: (r.role === "super_admin" ? "super_admin" : "admin") as AdminRoleName,
            permissions: normalizePermissions(r.permissions),
            created_at: r.created_at ?? null,
        }))
        .sort((a, b) => (a.role === b.role ? (a.email ?? "").localeCompare(b.email ?? "") : a.role === "super_admin" ? -1 : 1))
}

/**
 * Adds, changes or removes someone's panel access, enforcing the team rules.
 * nextRole null removes them from the team. Returns an error message or null.
 */
export async function applyTeamChange(params: {
    actor: { id: string; access: AdminAccess }
    targetId: string
    nextRole: AdminRoleName | null
    permissions?: unknown
    /** Granting access to someone already in the team leaves their role alone */
    keepExisting?: boolean
}): Promise<string | null> {
    const admin = createAdminClient()
    const { data: rows, error } = await admin.from("admin_roles").select("user_id, role, permissions")
    if (error) return error.message
    const target = (rows ?? []).find((r) => r.user_id === params.targetId) ?? null
    const superAdminCount = (rows ?? []).filter((r) => r.role === "super_admin").length
    if (target && params.keepExisting && params.nextRole) return null

    const problem = teamChangeError({
        actorId: params.actor.id,
        actorIsSuperAdmin: params.actor.access.isSuperAdmin,
        storeHasSuperAdmin: superAdminCount > 0,
        targetId: params.targetId,
        targetRole: target ? (target.role === "super_admin" ? "super_admin" : "admin") : null,
        nextRole: params.nextRole,
        superAdminCount,
    })
    if (problem) return problem

    let details: string
    if (params.nextRole === null) {
        if (!target) return null
        const { error: delErr } = await admin.from("admin_roles").delete().eq("user_id", params.targetId)
        if (delErr) return delErr.message
        details = "Acceso al panel revocado"
    } else {
        const permissions =
            params.permissions !== undefined
                ? normalizePermissions(params.permissions)
                : target
                  ? normalizePermissions(target.permissions)
                  : DEFAULT_NEW_ADMIN_AREAS
        const { error: upErr } = await admin
            .from("admin_roles")
            .upsert({ user_id: params.targetId, role: params.nextRole, permissions }, { onConflict: "user_id" })
        if (upErr) return upErr.message
        const labels = ADMIN_AREAS.filter((a) => permissions.includes(a.id)).map((a) => a.label)
        details =
            params.nextRole === "super_admin"
                ? `${target ? "Rol cambiado a" : "Acceso concedido como"} Super Admin`
                : `${target ? "Permisos actualizados" : "Acceso de administrador concedido"}: ${labels.join(", ") || "sin secciones"}`
    }

    invalidateAdminAccess(params.targetId)
    await logAuditAction({
        action: "UPDATE",
        entity_type: "AUTH",
        entity_id: params.targetId,
        details,
        user_id: params.actor.id,
    })
    return null
}
