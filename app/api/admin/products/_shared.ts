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


export const VARIANTS_MIGRATION_HINT =
    "Falta actualizar la base de datos para las variantes: ejecuta la migración 20261209_product_variants.sql en Supabase."

/** Before migration 20261209 there is no product_variants table (or relation) */
export const isMissingVariants = (error: { code?: string; message?: string } | null) =>
    !!error &&
    (["42P01", "PGRST205", "PGRST200"].includes(error.code ?? "") ||
        ((error.code === "PGRST204" || error.code === "42703") && /variant/.test(error.message || "")))

const LIST_SELECT = `
        *,
        category:categories!products_category_id_fkey(id, name, slug),
        collection:categories!products_collection_id_fkey(id, name, slug)`

/** Admin product query with its variants; falls back to no variants before the migration */
export async function selectProductsWithVariants<T>(
    build: (select: string) => PromiseLike<{ data: T | null; error: { code?: string; message?: string } | null }>,
) {
    const withVariants = await build(`${LIST_SELECT},\n        variants:product_variants(*)`)
    if (!isMissingVariants(withVariants.error)) return withVariants
    return build(LIST_SELECT)
}

/**
 * Replaces a product's options with the list typed in the panel: removes the missing ones,
 * updates the rest and adds the new ones. The database then recomputes the piece's stock.
 * Returns an error message, or null.
 */
export async function saveVariants(
    supabase: Supabase,
    productId: string,
    variants: { id?: string; name: string; sku?: string | null; price?: number | null; stock_quantity: number; is_active?: boolean; position: number }[],
): Promise<string | null> {
    const { data: existing, error } = await supabase.from("product_variants").select("id").eq("product_id", productId)
    if (error) {
        if (isMissingVariants(error)) return variants.length ? VARIANTS_MIGRATION_HINT : null
        return "No se pudieron leer las opciones del producto."
    }
    const keep = new Set(variants.map((v) => v.id).filter(Boolean))
    const remove = (existing ?? []).map((v) => v.id).filter((id) => !keep.has(id))
    if (remove.length) {
        const { error: delErr } = await supabase.from("product_variants").delete().in("id", remove)
        if (delErr) return "No se pudieron quitar las opciones eliminadas."
    }
    const known = new Set((existing ?? []).map((v) => v.id))
    for (const v of variants) {
        const row = {
            product_id: productId,
            name: v.name,
            sku: v.sku || null,
            price: v.price ?? null,
            stock_quantity: v.stock_quantity,
            is_active: v.is_active !== false,
            position: v.position,
            updated_at: new Date().toISOString(),
        }
        const { error: saveErr } =
            v.id && known.has(v.id)
                ? await supabase.from("product_variants").update(row).eq("id", v.id).eq("product_id", productId)
                : await supabase.from("product_variants").insert(row)
        if (saveErr) {
            if (saveErr.code === "23505") return `La opción "${v.name}" o su SKU ya existe. Usa otro nombre o SKU.`
            console.error("[ADMIN_PRODUCTS] Error al guardar variante:", saveErr.code, saveErr.message)
            return `No se pudo guardar la opción "${v.name}".`
        }
    }
    return null
}
