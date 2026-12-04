import { SupabaseClient } from "@supabase/supabase-js"
import { serverCache, CACHE_KEYS, CACHE_TTL } from "@/lib/cache"
import { createAdminClient } from "@/lib/supabase/admin"
import { resolveAccess, type AdminAccess, type AdminCapability } from "@/lib/admin-access"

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

const ACCESS_TTL = 60
const SUPER_ADMIN_KEY = "store_has_super_admin"

/** Whether anyone has the super_admin role yet (see lib/admin-access.ts) */
async function storeHasSuperAdmin(): Promise<boolean> {
    const cached = serverCache.get<boolean>(SUPER_ADMIN_KEY)
    if (cached !== null) return cached
    try {
        const { count } = await createAdminClient()
            .from("admin_roles")
            .select("user_id", { count: "exact", head: true })
            .eq("role", "super_admin")
        const has = (count ?? 0) > 0
        serverCache.set(SUPER_ADMIN_KEY, has, ACCESS_TTL)
        return has
    } catch {
        // Without the service key roles cannot be told apart: keep the old behaviour
        return false
    }
}

/** Role and areas of the signed-in admin, or null for anyone else. Cached for a minute. */
export async function getAdminAccess(supabase: SupabaseClient): Promise<AdminAccess | null> {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return null
    const key = `admin_access:${user.id}`
    const cached = serverCache.get<AdminAccess | false>(key)
    if (cached !== null) return cached || null

    const [{ data: row }, hasSuper] = await Promise.all([
        supabase.from("admin_roles").select("role, permissions").eq("user_id", user.id).maybeSingle(),
        storeHasSuperAdmin(),
    ])
    const access = resolveAccess(row, hasSuper)
    serverCache.set(key, access ?? false, ACCESS_TTL)
    return access
}

/** true when the signed-in user is an admin allowed in any of `areas` */
export async function hasAdminArea(supabase: SupabaseClient, ...areas: AdminCapability[]): Promise<boolean> {
    const access = await getAdminAccess(supabase)
    return !!access && (areas.length === 0 || areas.some((a) => access.capabilities.includes(a)))
}

/** Forget cached roles after the team changes (this instance; others refresh within a minute) */
export function invalidateAdminAccess(userId?: string) {
    serverCache.invalidate(SUPER_ADMIN_KEY)
    if (userId) {
        serverCache.invalidate(`admin_access:${userId}`)
        serverCache.invalidate(CACHE_KEYS.ADMIN_ROLE(userId))
    }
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

    const access = await getAdminAccess(supabase)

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
