/**
 * Panel areas and who may use them. Pure functions, shared by the API, the Studio
 * actions and the panel UI.
 *
 * - super_admin: every area, and the only one who manages the team.
 * - admin: only the areas in admin_roles.permissions.
 * - While nobody is super_admin yet (stores set up before roles existed), every admin
 *   keeps full access, as before, so the owner can name themselves super_admin
 *   from Panel → Equipo without anyone being locked out.
 */

export const ADMIN_AREAS = [
    { id: "products", label: "Productos", description: "Catálogo, categorías, importar y exportar" },
    { id: "orders", label: "Pedidos", description: "Pedidos, envíos y exportación" },
    { id: "coupons", label: "Cupones", description: "Crear y desactivar cupones" },
    { id: "reviews", label: "Reseñas", description: "Aprobar y responder reseñas" },
    { id: "customers", label: "Clientes", description: "Usuarios registrados y lista VIP" },
    { id: "content", label: "Contenido", description: "Experience Studio, Configuración y Reels" },
    { id: "claims", label: "Reclamaciones", description: "Libro de Reclamaciones" },
    { id: "audit", label: "Auditoría", description: "Historial de acciones del panel" },
] as const

export type AdminArea = (typeof ADMIN_AREAS)[number]["id"]
/** "team" is never assigned: it comes with the super_admin role */
export type AdminCapability = AdminArea | "team"
export type AdminRoleName = "admin" | "super_admin"

export const AREA_IDS = ADMIN_AREAS.map((a) => a.id) as AdminArea[]

/** Permission names stored before this version */
const LEGACY: Record<string, AdminArea> = { users: "customers" }

export function normalizePermissions(raw: unknown): AdminArea[] {
    if (!Array.isArray(raw)) return []
    const out = new Set<AdminArea>()
    for (const p of raw) {
        if (typeof p !== "string") continue
        const id = (LEGACY[p] ?? p) as AdminArea
        if (AREA_IDS.includes(id)) out.add(id)
    }
    return AREA_IDS.filter((a) => out.has(a))
}

export interface AdminAccess {
    role: AdminRoleName
    isSuperAdmin: boolean
    /** true while the store has no super_admin: everyone keeps full access */
    bootstrap: boolean
    capabilities: AdminCapability[]
}

export function resolveAccess(
    row: { role?: string | null; permissions?: unknown } | null,
    storeHasSuperAdmin: boolean,
): AdminAccess | null {
    if (!row) return null
    const role: AdminRoleName = row.role === "super_admin" ? "super_admin" : "admin"
    const full = role === "super_admin" || !storeHasSuperAdmin
    return {
        role,
        isSuperAdmin: role === "super_admin",
        bootstrap: !storeHasSuperAdmin,
        capabilities: full ? [...AREA_IDS, "team"] : normalizePermissions(row.permissions),
    }
}

export const can = (access: Pick<AdminAccess, "capabilities"> | null | undefined, cap: AdminCapability) =>
    !!access && access.capabilities.includes(cap)

/** Which area each panel page belongs to (the dashboard is open to every admin) */
export const PAGE_AREAS: { prefix: string; area: AdminCapability }[] = [
    { prefix: "/admin/studio", area: "content" },
    { prefix: "/admin/config", area: "content" },
    { prefix: "/admin/productos", area: "products" },
    { prefix: "/admin/pedidos", area: "orders" },
    { prefix: "/admin/cupones", area: "coupons" },
    { prefix: "/admin/resenas", area: "reviews" },
    { prefix: "/admin/usuarios", area: "customers" },
    { prefix: "/admin/lista-vip", area: "customers" },
    { prefix: "/admin/reclamaciones", area: "claims" },
    { prefix: "/admin/audit", area: "audit" },
    { prefix: "/admin/equipo", area: "team" },
]

/**
 * Section that guards each table in the database (RLS, migration 20261210_rls_by_area.sql,
 * through public.admin_has_area). Same areas as the API, so a section's admin can do with
 * their own session exactly what the panel lets them do. __tests__/sprint11.test.ts checks
 * the migration against this list.
 */
export const RLS_TABLE_AREAS: Record<string, AdminArea> = {
    categories: "products",
    products: "products",
    product_variants: "products",
    orders: "orders",
    order_items: "orders",
    coupons: "coupons",
    coupon_usage: "coupons",
    reviews: "reviews",
    profiles: "customers",
    complaints: "claims",
    site_config: "content",
    home_banners: "content",
    studio_config: "content",
    studio_drafts: "content",
    studio_media: "content",
    studio_pages: "content",
    studio_themes: "content",
    studio_versions: "content",
    studio_scheduled_publishes: "content",
    videos: "content",
    video_products: "content",
}

export function areaForPath(pathname: string): AdminCapability | null {
    const match = PAGE_AREAS.find((p) => pathname === p.prefix || pathname.startsWith(`${p.prefix}/`))
    return match ? match.area : null
}

export interface TeamChange {
    actorId: string
    actorIsSuperAdmin: boolean
    storeHasSuperAdmin: boolean
    targetId: string
    targetRole: AdminRoleName | null
    nextRole: AdminRoleName | null
    superAdminCount: number
}

/**
 * Rules for changing someone's panel access. Returns an error message, or null when allowed.
 * nextRole null = remove from the team.
 */
export function teamChangeError(c: TeamChange): string | null {
    const canManage = c.actorIsSuperAdmin || !c.storeHasSuperAdmin
    if (!canManage) return "Solo un Super Admin puede gestionar el equipo."
    if (c.actorId === c.targetId) {
        // While setting up roles, an admin may name themselves super_admin; nothing else
        if (!c.storeHasSuperAdmin && c.nextRole === "super_admin") return null
        return "No puedes cambiar tu propio acceso. Pide a otro Super Admin que lo haga."
    }
    if (c.targetRole === "super_admin" && c.nextRole !== "super_admin" && c.superAdminCount <= 1) {
        return "Debe quedar al menos un Super Admin."
    }
    return null
}
