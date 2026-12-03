import { SupabaseClient } from "@supabase/supabase-js"
import { serverCache, CACHE_KEYS, CACHE_TTL } from "@/lib/cache"

/**
 * Verifica si el usuario actual es admin.
 * Busca en admin_roles O en profiles.role.
 * Results are cached for 5 minutes per user.
 */
export async function isUserAdmin(supabase: SupabaseClient): Promise<boolean> {
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) return false

    // Check cache first
    const cacheKey = CACHE_KEYS.ADMIN_ROLE(user.id)
    const cached = serverCache.get<boolean>(cacheKey)
    if (cached !== null) return cached

    // Only admin_roles is the source of truth for authorization.
    // profiles.role is DEPRECATED and locked via RLS to prevent self-escalation.
    const { data: adminRole } = await supabase
        .from("admin_roles")
        .select("role")
        .eq("user_id", user.id)
        .single()

    const isAdmin = !!adminRole
    serverCache.set(cacheKey, isAdmin, CACHE_TTL.ADMIN_ROLE)
    return isAdmin
}

/**
 * Obtiene el usuario actual autenticado.
 */
export async function getCurrentUser(supabase: SupabaseClient) {
    const { data: { user } } = await supabase.auth.getUser()
    return user
}

/**
 * A3: Centralized admin requirement check.
 * Returns the authenticated user if they are an admin, otherwise returns an error response.
 * Use this in all admin API routes to avoid duplicating auth+admin check boilerplate.
 */
export async function requireAdmin(supabase: SupabaseClient) {
    const user = await getCurrentUser(supabase)

    if (!user) {
        return {
            user: null,
            error: { message: "No autorizado", status: 401 },
        }
    }

    const isAdmin = await isUserAdmin(supabase)

    if (!isAdmin) {
        return {
            user: null,
            error: { message: "Acceso denegado", status: 403 },
        }
    }

    return { user, error: null }
}
