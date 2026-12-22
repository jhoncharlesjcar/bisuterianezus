import { NextResponse, after } from "next/server"
import { normalizeSpecs } from "@/lib/product-specs"
import { logAuditAction } from "@/lib/audit-utils"
import { z } from "zod"
import { cleanVariantsInput } from "@/lib/variants"
import {
    ARCHIVE_SUFFIX,
    VARIANTS_MIGRATION_HINT,
    dbErrorMessage,
    isMissingVariants,
    refreshStorefront,
    requireAdminUser,
    saveVariants,
    selectProductsWithVariants,
    skuTaken,
    toSlug,
    uniqueSlug,
    type Supabase,
} from "./_shared"

export const dynamic = 'force-dynamic'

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
    price: z.preprocess((val) => typeof val === 'string' ? Number(val) : val, z.number().positive("El precio debe ser un número positivo").max(100000, "El precio no puede exceder 100000")),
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
        if (typeof val === 'string') return val.trim() ? Number(val) : NaN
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
    /** "Largo", "Talla"… (migration 20261209) */
    variant_label: optionalText(30, "El nombre de la opción"),
    /** Full list of options; checked with cleanVariantsInput */
    variants: z.array(z.unknown()).optional(),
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

/** The product as the panel lists it, with category, collection and options */
async function reloadProduct(supabase: Supabase, id: string) {
    const { data } = await selectProductsWithVariants((select) => supabase.from("products").select(select).eq("id", id).single())
    return data
}

/** Saving without variant columns works until the migration, as long as no options are used */
const dropVariantColumn = (row: Record<string, unknown>) => {
    const { variant_label: _omit, ...rest } = row
    void _omit
    return rest
}

// GET - Listar productos del panel. ?view=archived lista los archivados (para restaurarlos).
export async function GET(request: Request) {
    try {
        const auth = await requireAdminUser()
        if (auth.error) return auth.error

        const archived = new URL(request.url).searchParams.get("view") === "archived"

        const { data: dbProducts, error } = await selectProductsWithVariants((select) =>
            auth.supabase
                .from("products")
                .select(select)
                .eq("is_deleted", archived)
                .order(archived ? "updated_at" : "created_at", { ascending: false }),
        )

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
        if (auth.error) return auth.error
        const { supabase, user } = auth

        const result = productCreateSchema.safeParse(await request.json().catch(() => null))
        if (!result.success) {
            return NextResponse.json({ error: firstErrors(result.error) }, { status: 400 })
        }
        const p = result.data
        const cleaned = cleanVariantsInput(p.variants ?? [], p.price)
        if ("error" in cleaned) return NextResponse.json({ error: cleaned.error }, { status: 400 })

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
            variant_label: p.variant_label ?? null,
        }
        let { data: product, error } = await supabase.from("products").insert(row).select().single()
        if (isMissingVariants(error)) {
            if (cleaned.variants.length || row.variant_label) {
                return NextResponse.json({ error: VARIANTS_MIGRATION_HINT }, { status: 409 })
            }
            ;({ data: product, error } = await supabase.from("products").insert(dropVariantColumn(row)).select().single())
        }
        if (isMissingDetails(error) && !hasSpecs(row.details)) {
            const { details: _omit, ...withoutDetails } = dropVariantColumn(row)
            void _omit
            ;({ data: product, error } = await supabase.from("products").insert(withoutDetails).select().single())
        }

        if (error) {
            return NextResponse.json({ error: dbErrorMessage(error, "crear") }, { status: error.code === "23505" ? 409 : 500 })
        }

        if (cleaned.variants.length) {
            const variantError = await saveVariants(supabase, product.id, cleaned.variants)
            if (variantError) {
                // The piece exists: say so, so the admin finishes it from the list
                return NextResponse.json({ error: `Producto creado, pero sus opciones no: ${variantError}`, product }, { status: 207 })
            }
            product = (await reloadProduct(supabase, product.id)) ?? product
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
        if (auth.error) return auth.error
        const { supabase, user } = auth

        const productUpdateSchema = productFields.partial().extend({
            id: z.string().uuid("ID de producto inválido"),
        })

        const result = productUpdateSchema.safeParse(await request.json().catch(() => null))
        if (!result.success) {
            return NextResponse.json({ error: firstErrors(result.error) }, { status: 400 })
        }

        const { id, variants: rawVariants, ...updateData } = result.data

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

        const cleaned = rawVariants === undefined ? null : cleanVariantsInput(rawVariants, effectivePrice)
        if (cleaned && "error" in cleaned) return NextResponse.json({ error: cleaned.error }, { status: 400 })

        const changes: Record<string, unknown> = { ...updateData, updated_at: new Date().toISOString() }
        // With options, the piece's stock is the sum of theirs (the database keeps it)
        if (cleaned && cleaned.variants.some((v) => v.is_active !== false)) {
            delete changes.stock_quantity
            delete changes.in_stock
        }

        const restoring = current.is_deleted && updateData.status !== undefined
        if (restoring) {
            // Back to the catalog: recover the original link and sell again if there is stock
            changes.slug = await uniqueSlug(supabase, updateData.slug || current.slug.replace(ARCHIVE_SUFFIX, ""), id)
            changes.in_stock = (updateData.stock_quantity ?? current.stock_quantity) > 0
        } else if (updateData.slug !== undefined && updateData.slug !== current.slug) {
            changes.slug = await uniqueSlug(supabase, updateData.slug, id)
        }

        let { data: product, error } = await supabase.from("products").update(changes).eq("id", id).select().single()
        if (isMissingVariants(error)) {
            if ((cleaned && cleaned.variants.length) || changes.variant_label) {
                return NextResponse.json({ error: VARIANTS_MIGRATION_HINT }, { status: 409 })
            }
            delete changes.variant_label
            ;({ data: product, error } = await supabase.from("products").update(changes).eq("id", id).select().single())
        }
        if (isMissingDetails(error) && !hasSpecs(changes.details)) {
            delete changes.details
            delete changes.variant_label
            ;({ data: product, error } = await supabase.from("products").update(changes).eq("id", id).select().single())
        }

        if (!error && cleaned) {
            const variantError = await saveVariants(supabase, id, cleaned.variants)
            if (variantError) return NextResponse.json({ error: variantError }, { status: 409 })
            product = (await reloadProduct(supabase, id)) ?? product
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
        if (auth.error) return auth.error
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
