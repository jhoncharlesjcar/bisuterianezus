import { NextResponse, after } from "next/server"
import { createClient } from "@/lib/supabase/server"
import { isUserAdmin, getCurrentUser } from "@/lib/admin-utils"
import { logAuditAction } from "@/lib/audit-utils"
import { serverCache, CACHE_KEYS } from "@/lib/cache"
import { checkRateLimit, getClientIp } from "@/lib/rate-limit"
import { z } from "zod"

export const dynamic = 'force-dynamic'

/** Readable message for the admin; the raw Postgres error only goes to the server log. */
function dbErrorMessage(error: { code?: string; message?: string }, action: string): string {
    console.error(`[ADMIN_PRODUCTS] Error al ${action}:`, error.code, error.message)
    switch (error.code) {
        case "23505":
            return "Ya existe un producto con ese nombre o enlace. Cambia el nombre e inténtalo de nuevo."
        case "23503":
            return "La categoría o colección seleccionada ya no existe. Elige otra."
        case "22P02":
        case "23514":
            return "Algún dato tiene un formato no válido. Revisa precio, stock y categoría."
        default:
            return `No se pudo ${action} el producto. Inténtalo de nuevo en unos segundos.`
    }
}

/** "Collar Ñandutí Dorado" → "collar-nanduti-dorado" (accents removed, URL-safe). */
function toSlug(name: string): string {
    return name
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-+|-+$/g, "")
        .substring(0, 60)
        .replace(/-+$/g, "") || "producto"
}

/** Appends -2, -3… when another product (archived ones included) already uses the slug. */
async function uniqueSlug(supabase: Awaited<ReturnType<typeof createClient>>, base: string): Promise<string> {
    const { data } = await supabase.from("products").select("slug").like("slug", `${base}%`)
    const taken = new Set((data || []).map((p: { slug: string }) => p.slug))
    if (!taken.has(base)) return base
    let n = 2
    while (taken.has(`${base}-${n}`)) n++
    return `${base}-${n}`
}

const optionalUuid = (message: string) =>
    z.preprocess((v) => (v === "" || v === "none" ? null : v), z.string().uuid(message).optional().nullable())

// GET - Listar todos los productos (admin)
export async function GET() {
    try {
        const supabase = await createClient()

        const user = await getCurrentUser(supabase)
        if (!user) {
            return NextResponse.json({ error: "No autorizado" }, { status: 401 })
        }

        const isAdmin = await isUserAdmin(supabase)
        if (!isAdmin) {
            return NextResponse.json({ error: "Acceso denegado" }, { status: 403 })
        }

        const { data: dbProducts, error } = await supabase
            .from("products")
            .select(`
        *,
        category:categories!products_category_id_fkey(id, name, slug),
        collection:categories!products_collection_id_fkey(id, name, slug)
      `)
            .eq("is_deleted", false)
            .order("created_at", { ascending: false })

        if (error) {
            return NextResponse.json({ error: dbErrorMessage(error, "cargar") }, { status: 500 })
        }

        return NextResponse.json({ products: dbProducts || [] })
    } catch (error) {
        console.error("Error fetching products:", error)
        return NextResponse.json({ error: "Error interno" }, { status: 500 })
    }
}

// Shared validation schema for product creation and updates
const productCreateSchema = z.object({
    name: z.string().min(3, "El nombre debe tener al menos 3 caracteres").max(100, "El nombre no puede exceder 100 caracteres"),
    description: z.string().optional(),
    price: z.preprocess((val) => typeof val === 'string' ? parseFloat(val) : val, z.number().positive("El precio debe ser un número positivo").max(100000, "El precio no puede exceder 100000")),
    category_id: optionalUuid("Selecciona una categoría válida"),
    collection_id: optionalUuid("Selecciona una colección válida"),
    image_url: z.string().optional(),
    lifestyle_image_url: z.string().optional(),
    stock_quantity: z.preprocess((val) => {
        if (typeof val === 'string') return parseInt(val, 10)
        if (typeof val === 'undefined' || val === null) return 10
        return val
    }, z.number().int().nonnegative("La cantidad de stock no puede ser negativa").optional().default(10)),
    in_stock: z.boolean().optional().default(true),
    featured: z.boolean().optional().default(false),
    meta_title: z.string().max(200, "El meta título no puede exceder 200 caracteres").optional().nullable(),
    meta_description: z.string().max(500, "La meta descripción no puede exceder 500 caracteres").optional().nullable(),
})

// POST - Crear nuevo producto
export async function POST(request: Request) {
    try {
        const supabase = await createClient()

        const user = await getCurrentUser(supabase)
        if (!user) {
            return NextResponse.json({ error: "No autorizado" }, { status: 401 })
        }

        const isAdmin = await isUserAdmin(supabase)
        if (!isAdmin) {
            return NextResponse.json({ error: "Acceso denegado" }, { status: 403 })
        }

        const body = await request.json()
        const result = productCreateSchema.safeParse(body)
        if (!result.success) {
            const formattedErrors = result.error.errors.map(err => err.message).join(", ")
            return NextResponse.json({ error: formattedErrors }, { status: 400 })
        }
        const { name, description, price, category_id, collection_id, image_url, lifestyle_image_url, stock_quantity, in_stock, featured, meta_title, meta_description } = result.data

        const slug = await uniqueSlug(supabase, toSlug(name))

        const { data: product, error } = await supabase
            .from("products")
            .insert({
                name,
                slug,
                description,
                price,
                category_id: category_id || null,
                collection_id: collection_id || null,
                image_url,
                lifestyle_image_url,
                stock_quantity,
                low_stock_threshold: 5,
                in_stock,
                featured,
                meta_title: meta_title || null,
                meta_description: meta_description || null,
            })
            .select()
            .single()

        if (error) {
            return NextResponse.json({ error: dbErrorMessage(error, "crear") }, { status: error.code === "23505" ? 409 : 500 })
        }

        // Run non-critical tasks in the background
        after(async () => {
            // Log Audit Action
            await logAuditAction({
                action: 'CREATE',
                entity_type: 'PRODUCT',
                entity_id: product.id,
                details: `Producto creado: ${name}`,
                user_id: user.id
            })

            // Invalidate product caches
            serverCache.invalidate(CACHE_KEYS.FEATURED_PRODUCTS)
        })

        return NextResponse.json({ product }, { status: 201 })
    } catch (error) {
        console.error("Error creating product:", error)
        return NextResponse.json({ error: "Error interno" }, { status: 500 })
    }
}

// PUT - Actualizar producto
export async function PUT(request: Request) {
    try {
        const supabase = await createClient()

        const user = await getCurrentUser(supabase)
        if (!user) {
            return NextResponse.json({ error: "No autorizado" }, { status: 401 })
        }

        const isAdmin = await isUserAdmin(supabase)
        if (!isAdmin) {
            return NextResponse.json({ error: "Acceso denegado" }, { status: 403 })
        }

        const productUpdateSchema = productCreateSchema.partial().extend({
            id: z.string().uuid("ID de producto inválido"),
        })

        const body = await request.json()
        const result = productUpdateSchema.safeParse(body)
        if (!result.success) {
            const formattedErrors = result.error.errors.map(err => err.message).join(", ")
            return NextResponse.json({ error: formattedErrors }, { status: 400 })
        }

        const { id, ...updateData } = result.data

        const { data: product, error } = await supabase
            .from("products")
            .update({ ...updateData, updated_at: new Date().toISOString() })
            .eq("id", id)
            .select()
            .single()

        if (error) {
            return NextResponse.json({ error: dbErrorMessage(error, "actualizar") }, { status: error.code === "23505" ? 409 : 500 })
        }

        // Run non-critical tasks in the background
        after(async () => {
            // Log Audit Action
            await logAuditAction({
                action: 'UPDATE',
                entity_type: 'PRODUCT',
                entity_id: id,
                details: `Producto actualizado: ${updateData.name || 'Cambio de parámetros'}`,
                user_id: user.id
            })

            // Invalidate product caches
            serverCache.invalidate(CACHE_KEYS.FEATURED_PRODUCTS)
        })

        return NextResponse.json({ product })
    } catch (error) {
        console.error("Error updating product:", error)
        return NextResponse.json({ error: "Error interno" }, { status: 500 })
    }
}

// DELETE - Eliminar producto
export async function DELETE(request: Request) {
    try {
        const supabase = await createClient()

        const user = await getCurrentUser(supabase)
        if (!user) {
            return NextResponse.json({ error: "No autorizado" }, { status: 401 })
        }

        const isAdmin = await isUserAdmin(supabase)
        if (!isAdmin) {
            return NextResponse.json({ error: "Acceso denegado" }, { status: 403 })
        }

        const { searchParams } = new URL(request.url)
        const id = searchParams.get("id")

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
                is_deleted: true,
                in_stock: false,
                featured: false,
                slug: `${current.slug}-archivado-${id.slice(0, 8)}`,
                updated_at: new Date().toISOString(),
            })
            .eq("id", id)

        if (error) {
            return NextResponse.json({ error: dbErrorMessage(error, "eliminar") }, { status: 500 })
        }

        // Run non-critical tasks in the background
        after(async () => {
            // Log Audit Action
            await logAuditAction({
                action: 'DELETE',
                entity_type: 'PRODUCT',
                entity_id: id,
                details: `Producto archivado (${current.slug})`,
                user_id: user.id
            })

            // Invalidate product caches
            serverCache.invalidate(CACHE_KEYS.FEATURED_PRODUCTS)
        })

        return NextResponse.json({ success: true })
    } catch (error) {
        console.error("Error deleting product:", error)
        return NextResponse.json({ error: "Error interno" }, { status: 500 })
    }
}
