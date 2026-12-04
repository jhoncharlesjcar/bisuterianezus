import { NextResponse, after } from "next/server"
import { normalizeSpecs } from "@/lib/product-specs"
import { revalidatePath } from "next/cache"
import { createClient } from "@/lib/supabase/server"
import { isUserAdmin, getCurrentUser } from "@/lib/admin-utils"
import { logAuditAction } from "@/lib/audit-utils"
import { serverCache, CACHE_KEYS } from "@/lib/cache"
import { z } from "zod"

export const dynamic = 'force-dynamic'

type Supabase = Awaited<ReturnType<typeof createClient>>

/** Readable message for the admin; the raw Postgres error only goes to the server log. */
function dbErrorMessage(error: { code?: string; message?: string }, action: string): string {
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
function toSlug(name: string): string {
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
async function uniqueSlug(supabase: Supabase, base: string, excludeId?: string): Promise<string> {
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
async function skuTaken(supabase: Supabase, sku: string, excludeId?: string): Promise<boolean> {
    let query = supabase.from("products").select("id").ilike("sku", sku).eq("is_deleted", false).limit(1)
    if (excludeId) query = query.neq("id", excludeId)
    const { data } = await query
    return !!data && data.length > 0
}

/** Archived products get "-archivado-xxxxxxxx" appended to free their slug; restoring removes it. */
const ARCHIVE_SUFFIX = /-archivado-[0-9a-f]{8}$/

/** Product pages are pre-rendered (ISR): refresh them as soon as the catalog changes. */
function refreshStorefront() {
    revalidatePath("/", "layout")
    serverCache.invalidate(CACHE_KEYS.FEATURED_PRODUCTS)
}

async function requireAdminUser() {
    const supabase = await createClient()
    const user = await getCurrentUser(supabase)
    if (!user) return { error: NextResponse.json({ error: "No autorizado" }, { status: 401 }) }
    const isAdmin = await isUserAdmin(supabase)
    if (!isAdmin) return { error: NextResponse.json({ error: "Acceso denegado" }, { status: 403 }) }
    return { supabase, user }
}

const emptyToNull = (v: unknown) => (v === "" || v === "none" || v === undefined ? null : v)
const optionalUuid = (message: string) => z.preprocess(emptyToNull, z.string().uuid(message).nullable()).optional()
const optionalText = (max: number, label: string) =>
    z.preprocess(
        (v) => (typeof v === "string" ? v.trim() || null : emptyToNull(v)),
        z.string().max(max, `${label} no puede exceder ${max} caracteres`).nullable()
    ).optional()

const galleryItem = z.object({
    url: z.string().url("Cada imagen de la galería necesita una URL válida"),
    alt: z.string().trim().max(200, "El texto alternativo no puede exceder 200 caracteres").optional().default(""),
})

// Shared validation schema for product creation and updates
const productFields = z.object({
    name: z.string().trim().min(3, "El nombre debe tener al menos 3 caracteres").max(100, "El nombre no puede exceder 100 caracteres"),
    slug: z.preprocess(
        (v) => (typeof v === "string" && v.trim() ? toSlug(v) : undefined),
        z.string().min(1).optional()
    ),
    status: z.enum(["active", "draft"], { message: "Estado inválido" }).optional(),
    description: z.string().optional(),
    short_description: optionalText(300, "La descripción corta"),
    price: z.preprocess((val) => typeof val === 'string' ? parseFloat(val) : val, z.number().positive("El precio debe ser un número positivo").max(100000, "El precio no puede exceder 100000")),
    compare_at_price: z.preprocess(
        (v) => (v === "" || v === null || v === undefined ? null : Number(v)),
        z.number().positive("El precio antes de la oferta debe ser mayor a 0").max(100000).nullable()
    ).optional(),
    sku: optionalText(64, "El SKU"),
    category_id: optionalUuid("Selecciona una categoría válida"),
    collection_id: optionalUuid("Selecciona una colección válida"),
    image_url: z.string().optional(),
    image_alt: optionalText(200, "El texto alternativo"),
    lifestyle_image_url: z.string().optional(),
    gallery: z.array(galleryItem).max(8, "La galería admite hasta 8 imágenes").optional(),
    video_url: z.preprocess(emptyToNull, z.string().url("El enlace del vídeo no es válido").nullable()).optional(),
    stock_quantity: z.preprocess((val) => {
        if (typeof val === 'string') return parseInt(val, 10)
        if (typeof val === 'undefined' || val === null) return 10
        return val
    }, z.number().int().nonnegative("La cantidad de stock no puede ser negativa").optional().default(10)),
    low_stock_threshold: z.preprocess(
        (v) => (v === "" || v === null || v === undefined ? undefined : Number(v)),
        z.number().int("El aviso de stock bajo debe ser un número entero").nonnegative().max(10000).optional()
    ),
    in_stock: z.boolean().optional().default(true),
    featured: z.boolean().optional().default(false),
    meta_title: z.string().max(200, "El meta título no puede exceder 200 caracteres").optional().nullable(),
    meta_description: z.string().max(500, "La meta descripción no puede exceder 500 caracteres").optional().nullable(),
    details: z.unknown().transform((v) => normalizeSpecs(v)).optional(),
})

/** Before migration 20261208 the products table has no details column */
const isMissingDetails = (error: { code?: string; message?: string } | null) =>
    !!error && (error.code === "PGRST204" || error.code === "42703") && /details/.test(error.message || "")
const hasSpecs = (d: unknown) => !!d && typeof d === "object" && Object.keys(d).length > 0

const offerIsValid = (p: { price?: number; compare_at_price?: number | null }) =>
    p.compare_at_price == null || p.price === undefined || p.compare_at_price > p.price
const OFFER_MESSAGE = "El precio antes de la oferta debe ser mayor que el precio actual"

const productCreateSchema = productFields.refine(offerIsValid, { message: OFFER_MESSAGE, path: ["compare_at_price"] })

function firstErrors(error: z.ZodError) {
    return error.errors.map((err) => err.message).join(", ")
}

// GET - Listar productos del panel. ?view=archived lista los archivados (para restaurarlos).
export async function GET(request: Request) {
    try {
        const auth = await requireAdminUser()
        if ("error" in auth) return auth.error

        const archived = new URL(request.url).searchParams.get("view") === "archived"

        const { data: dbProducts, error } = await auth.supabase
            .from("products")
            .select(`
        *,
        category:categories!products_category_id_fkey(id, name, slug),
        collection:categories!products_collection_id_fkey(id, name, slug)
      `)
            .eq("is_deleted", archived)
            .order(archived ? "updated_at" : "created_at", { ascending: false })

        if (error) {
            return NextResponse.json({ error: dbErrorMessage(error, "cargar") }, { status: 500 })
        }

        return NextResponse.json({ products: dbProducts || [] })
    } catch (error) {
        console.error("Error fetching products:", error)
        return NextResponse.json({ error: "Error interno" }, { status: 500 })
    }
}

// POST - Crear nuevo producto
export async function POST(request: Request) {
    try {
        const auth = await requireAdminUser()
        if ("error" in auth) return auth.error
        const { supabase, user } = auth

        const result = productCreateSchema.safeParse(await request.json())
        if (!result.success) {
            return NextResponse.json({ error: firstErrors(result.error) }, { status: 400 })
        }
        const p = result.data

        if (p.sku && await skuTaken(supabase, p.sku)) {
            return NextResponse.json({ error: `El SKU ${p.sku} ya lo usa otro producto` }, { status: 409 })
        }

        const slug = await uniqueSlug(supabase, p.slug || toSlug(p.name))

        const row = {
            name: p.name,
            slug,
            status: p.status ?? "active",
            description: p.description,
            short_description: p.short_description ?? null,
            price: p.price,
            compare_at_price: p.compare_at_price ?? null,
            sku: p.sku ?? null,
            category_id: p.category_id || null,
            collection_id: p.collection_id || null,
            image_url: p.image_url,
            image_alt: p.image_alt ?? null,
            lifestyle_image_url: p.lifestyle_image_url,
            gallery: p.gallery ?? [],
            video_url: p.video_url ?? null,
            stock_quantity: p.stock_quantity,
            low_stock_threshold: p.low_stock_threshold ?? 5,
            in_stock: p.in_stock,
            featured: p.featured,
            meta_title: p.meta_title || null,
            meta_description: p.meta_description || null,
            details: p.details ?? {},
        }
        let { data: product, error } = await supabase.from("products").insert(row).select().single()
        if (isMissingDetails(error) && !hasSpecs(row.details)) {
            const { details: _omit, ...withoutDetails } = row
            void _omit
            ;({ data: product, error } = await supabase.from("products").insert(withoutDetails).select().single())
        }

        if (error) {
            return NextResponse.json({ error: dbErrorMessage(error, "crear") }, { status: error.code === "23505" ? 409 : 500 })
        }

        after(async () => {
            await logAuditAction({
                action: 'CREATE',
                entity_type: 'PRODUCT',
                entity_id: product.id,
                details: `Producto creado: ${p.name}${p.status === "draft" ? " (borrador)" : ""}`,
                user_id: user.id
            })
        })
        refreshStorefront()

        return NextResponse.json({ product }, { status: 201 })
    } catch (error) {
        console.error("Error creating product:", error)
        return NextResponse.json({ error: "Error interno" }, { status: 500 })
    }
}

// PUT - Actualizar producto (también restaura un archivado con status "active" o "draft")
export async function PUT(request: Request) {
    try {
        const auth = await requireAdminUser()
        if ("error" in auth) return auth.error
        const { supabase, user } = auth

        const productUpdateSchema = productFields.partial().extend({
            id: z.string().uuid("ID de producto inválido"),
        })

        const result = productUpdateSchema.safeParse(await request.json())
        if (!result.success) {
            return NextResponse.json({ error: firstErrors(result.error) }, { status: 400 })
        }

        const { id, ...updateData } = result.data

        const { data: current } = await supabase
            .from("products")
            .select("slug, price, compare_at_price, is_deleted, stock_quantity")
            .eq("id", id)
            .single()

        if (!current) {
            return NextResponse.json({ error: "Producto no encontrado" }, { status: 404 })
        }

        const effectivePrice = updateData.price ?? Number(current.price)
        const effectiveCompare = updateData.compare_at_price !== undefined ? updateData.compare_at_price : current.compare_at_price
        if (!offerIsValid({ price: effectivePrice, compare_at_price: effectiveCompare === null ? null : Number(effectiveCompare) })) {
            return NextResponse.json({ error: OFFER_MESSAGE }, { status: 400 })
        }

        if (updateData.sku && await skuTaken(supabase, updateData.sku, id)) {
            return NextResponse.json({ error: `El SKU ${updateData.sku} ya lo usa otro producto` }, { status: 409 })
        }

        const changes: Record<string, unknown> = { ...updateData, updated_at: new Date().toISOString() }

        const restoring = current.is_deleted && updateData.status !== undefined
        if (restoring) {
            // Back to the catalog: recover the original link and sell again if there is stock
            changes.slug = await uniqueSlug(supabase, updateData.slug || current.slug.replace(ARCHIVE_SUFFIX, ""), id)
            changes.in_stock = (updateData.stock_quantity ?? current.stock_quantity) > 0
        } else if (updateData.slug !== undefined && updateData.slug !== current.slug) {
            changes.slug = await uniqueSlug(supabase, updateData.slug, id)
        }

        let { data: product, error } = await supabase.from("products").update(changes).eq("id", id).select().single()
        if (isMissingDetails(error) && !hasSpecs(changes.details)) {
            delete changes.details
            ;({ data: product, error } = await supabase.from("products").update(changes).eq("id", id).select().single())
        }

        if (error) {
            return NextResponse.json({ error: dbErrorMessage(error, "actualizar") }, { status: error.code === "23505" ? 409 : 500 })
        }

        after(async () => {
            await logAuditAction({
                action: 'UPDATE',
                entity_type: 'PRODUCT',
                entity_id: id,
                details: restoring
                    ? `Producto restaurado: ${product.name}`
                    : `Producto actualizado: ${updateData.name || product.name}`,
                user_id: user.id
            })
        })
        refreshStorefront()

        return NextResponse.json({ product })
    } catch (error) {
        console.error("Error updating product:", error)
        return NextResponse.json({ error: "Error interno" }, { status: 500 })
    }
}

// DELETE - Archivar producto (recuperable desde la vista "Archivados")
export async function DELETE(request: Request) {
    try {
        const auth = await requireAdminUser()
        if ("error" in auth) return auth.error
        const { supabase, user } = auth

        const id = new URL(request.url).searchParams.get("id")
        if (!id || !z.string().uuid().safeParse(id).success) {
            return NextResponse.json({ error: "ID de producto inválido" }, { status: 400 })
        }

        // Archive instead of delete: order history, videos and wishlists keep their
        // references, and RLS hides archived products from the storefront.
        // The slug is freed so a new product can reuse it.
        const { data: current } = await supabase
            .from("products")
            .select("slug")
            .eq("id", id)
            .single()

        if (!current) {
            return NextResponse.json({ error: "Producto no encontrado" }, { status: 404 })
        }

        const { error } = await supabase
            .from("products")
            .update({
                status: "archived",
                is_deleted: true,
                in_stock: false,
                featured: false,
                slug: ARCHIVE_SUFFIX.test(current.slug) ? current.slug : `${current.slug}-archivado-${id.slice(0, 8)}`,
                updated_at: new Date().toISOString(),
            })
            .eq("id", id)

        if (error) {
            return NextResponse.json({ error: dbErrorMessage(error, "archivar") }, { status: 500 })
        }

        after(async () => {
            await logAuditAction({
                action: 'DELETE',
                entity_type: 'PRODUCT',
                entity_id: id,
                details: `Producto archivado (${current.slug})`,
                user_id: user.id
            })
        })
        refreshStorefront()

        return NextResponse.json({ success: true })
    } catch (error) {
        console.error("Error deleting product:", error)
        return NextResponse.json({ error: "Error interno" }, { status: 500 })
    }
}
