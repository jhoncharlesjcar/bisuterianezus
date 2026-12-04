// Helpers shared by the admin product routes (list/create/update, bulk, duplicate, CSV)
import { NextResponse } from "next/server"
import { revalidatePath } from "next/cache"
import { createClient } from "@/lib/supabase/server"
import { hasAdminArea, getCurrentUser } from "@/lib/admin-utils"
import { serverCache, CACHE_KEYS } from "@/lib/cache"

export type Supabase = Awaited<ReturnType<typeof createClient>>

/** Readable message for the admin; the raw Postgres error only goes to the server log. */
export function dbErrorMessage(error: { code?: string; message?: string }, action: string): string {
    console.error(`[ADMIN_PRODUCTS] Error al ${action}:`, error.code, error.message)
    switch (error.code) {
        case "23505":
            return "Ya existe un producto con ese enlace o SKU. Cámbialo e inténtalo de nuevo."
        case "23503":
            return "La categoría o colección seleccionada ya no existe. Elige otra."
        case "22P02":
        case "23514":
            return "Algún dato tiene un formato no válido. Revisa precio, stock y categoría."
        case "42703":
        case "PGRST204":
            if (/details/.test(error.message || "")) {
                return "Falta actualizar la base de datos para la ficha técnica: ejecuta la migración 20261208_luxury_details.sql en Supabase."
            }
            return "Falta actualizar la base de datos: ejecuta la migración 20261204_catalog_status.sql en Supabase."
        default:
            return `No se pudo ${action} el producto. Inténtalo de nuevo en unos segundos.`
    }
}

/** "Collar Ñandutí Dorado" → "collar-nanduti-dorado" (accents removed, URL-safe). */
export function toSlug(name: string): string {
    return name
        .normalize("NFD")
        .replace(/[̀-ͯ]/g, "")
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-+|-+$/g, "")
        .substring(0, 60)
        .replace(/-+$/g, "") || "producto"
}

/** Appends -2, -3… when another product (archived ones included) already uses the slug. */
export async function uniqueSlug(supabase: Supabase, base: string, excludeId?: string): Promise<string> {
    let query = supabase.from("products").select("id, slug").like("slug", `${base}%`)
    if (excludeId) query = query.neq("id", excludeId)
    const { data } = await query
    const taken = new Set((data || []).map((p: { slug: string }) => p.slug))
    if (!taken.has(base)) return base
    let n = 2
    while (taken.has(`${base}-${n}`)) n++
    return `${base}-${n}`
}

/** Another non-archived product already using this SKU (case-insensitive)? */
export async function skuTaken(supabase: Supabase, sku: string, excludeId?: string): Promise<boolean> {
    let query = supabase.from("products").select("id").ilike("sku", sku).eq("is_deleted", false).limit(1)
    if (excludeId) query = query.neq("id", excludeId)
    const { data } = await query
    return !!data && data.length > 0
}

/** Archived products get "-archivado-xxxxxxxx" appended to free their slug; restoring removes it. */
export const ARCHIVE_SUFFIX = /-archivado-[0-9a-f]{8}$/

/** Product pages are pre-rendered (ISR): refresh them as soon as the catalog changes. */
export function refreshStorefront() {
    revalidatePath("/", "layout")
    serverCache.invalidate(CACHE_KEYS.FEATURED_PRODUCTS)
}

export async function requireAdminUser() {
    const supabase = await createClient()
    const user = await getCurrentUser(supabase)
    if (!user) return { error: NextResponse.json({ error: "No autorizado" }, { status: 401 }) }
    const isAdmin = await hasAdminArea(supabase, "products")
    if (!isAdmin) return { error: NextResponse.json({ error: "Acceso denegado" }, { status: 403 }) }
    return { supabase, user }
}

