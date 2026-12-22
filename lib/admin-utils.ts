import { SupabaseClient } from "@supabase/supabase-js"
import { createAdminClient } from "@/lib/supabase/admin"
import { resolveAccess, type AdminAccess, type AdminCapability } from "@/lib/admin-access"

/*
 * No cache here on purpose. Vercel runs several server instances and a copy in one
 * instance's memory cannot be cleared from another: a removed admin or a narrowed role kept
 * working for up to a minute on the instances that had it cached. Both queries are a lookup
 * by key and run in parallel.
 */

/**
 * Obtiene el usuario actual autenticado.
 */
export async function getCurrentUser(supabase: SupabaseClient) {
    const { data: { user } } = await supabase.auth.getUser()
    return user
}

/** Whether anyone has the super_admin role yet (see lib/admin-access.ts) */
async function storeHasSuperAdmin(): Promise<boolean> {
    try {
        const { count, error } = await createAdminClient()
            .from("admin_roles")
            .select("user_id", { count: "exact", head: true })
            .eq("role", "super_admin")
        // Bootstrap grants full access. Only enable it after a confirmed zero count.
        return !!error || count !== 0
    } catch {
        return true
    }
}

async function accessFor(supabase: SupabaseClient, userId: string): Promise<AdminAccess | null> {
    const [{ data: row }, hasSuper] = await Promise.all([
        supabase.from("admin_roles").select("role, permissions").eq("user_id", userId).maybeSingle(),
        storeHasSuperAdmin(),
    ])
    return resolveAccess(row, hasSuper)
}

/** Role and areas of the signed-in admin, or null for anyone else */
export async function getAdminAccess(supabase: SupabaseClient): Promise<AdminAccess | null> {
    const user = await getCurrentUser(supabase)
    return user ? accessFor(supabase, user.id) : null
}

/** true when the signed-in user is an admin allowed in any of `areas` */
export async function hasAdminArea(supabase: SupabaseClient, ...areas: AdminCapability[]): Promise<boolean> {
    const access = await getAdminAccess(supabase)
    return !!access && (areas.length === 0 || areas.some((a) => access.capabilities.includes(a)))
}

/**
 * A3: Centralized admin requirement check.
 * Returns the authenticated user if they are an admin (with access to `area`, when given),
 * otherwise an error response. Use this in all admin API routes and Studio actions.
 */
export async function requireAdmin(supabase: SupabaseClient, area?: AdminCapability) {
    const user = await getCurrentUser(supabase)

    if (!user) {
        return {
            user: null,
            access: null,
            error: { message: "No autorizado", status: 401 },
        }
    }

    const access = await accessFor(supabase, user.id)

    if (!access) {
        return {
            user: null,
            access: null,
            error: { message: "Acceso denegado", status: 403 },
        }
    }

    if (area && !access.capabilities.includes(area)) {
        return {
            user: null,
            access,
            error: { message: "Tu usuario no tiene permiso para esta sección del panel", status: 403 },
        }
    }

    return { user, access, error: null }
}
