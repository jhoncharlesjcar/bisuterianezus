import { NextResponse, after } from "next/server"
import { createClient } from "@/lib/supabase/server"
import { isUserAdmin, getCurrentUser } from "@/lib/admin-utils"
import { logAuditAction } from "@/lib/audit-utils"
import { serverCache, CACHE_KEYS } from "@/lib/cache"
import { checkRateLimit, getClientIp } from "@/lib/rate-limit"
import { z } from "zod"

export const dynamic = 'force-dynamic'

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
            .order("created_at", { ascending: false })

        if (error) {
            return NextResponse.json({ error: error.message }, { status: 500 })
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
        const supabase = await createClient()

        const user = await getCurrentUser(supabase)
        if (!user) {
            return NextResponse.json({ error: "No autorizado" }, { status: 401 })
        }

        const isAdmin = await isUserAdmin(supabase)
        if (!isAdmin) {
            return NextResponse.json({ error: "Acceso denegado" }, { status: 403 })
        }

        const productCreateSchema = z.object({
            name: z.string().min(3, "El nombre debe tener al menos 3 caracteres").max(100, "El nombre no puede exceder 100 caracteres"),
            description: z.string().optional(),
            price: z.preprocess((val) => typeof val === 'string' ? parseFloat(val) : val, z.number().positive("El precio debe ser un número positivo").max(100000, "El precio no puede exceder 100000")),
            category_id: z.string().uuid("ID de categoría inválido").optional().nullable(),
            collection_id: z.string().uuid("ID de colección inválido").optional().nullable(),
            image_url: z.string().optional(),
            lifestyle_image_url: z.string().optional(),
            stock_quantity: z.preprocess((val) => {
                if (typeof val === 'string') return parseInt(val, 10)
                if (typeof val === 'undefined' || val === null) return 10
                return val
            }, z.number().int().nonnegative("La cantidad de stock no puede ser negativa").optional().default(10)),
            in_stock: z.boolean().optional().default(true),
            featured: z.boolean().optional().default(false),
        })

        const body = await request.json()
        const result = productCreateSchema.safeParse(body)
        if (!result.success) {
            const formattedErrors = result.error.errors.map(err => err.message).join(", ")
            return NextResponse.json({ error: `Datos inválidos: ${formattedErrors}` }, { status: 400 })
        }
        const { name, description, price, category_id, collection_id, image_url, lifestyle_image_url, stock_quantity, in_stock, featured } = result.data

        const slug = name.toLowerCase()
            .replace(/\s+/g, "-")
            .replace(/[^\w-]/g, "")
            .substring(0, 50)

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
            })
            .select()
            .single()

        if (error) {
            return NextResponse.json({ error: error.message }, { status: 500 })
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

        const body = await request.json()
        const { id, ...updates } = body

        if (!id) {
            return NextResponse.json({ error: "ID requerido" }, { status: 400 })
        }

        const updateData: Record<string, unknown> = {}

        if (updates.name !== undefined) updateData.name = updates.name
        if (updates.description !== undefined) updateData.description = updates.description
        if (updates.price !== undefined) updateData.price = typeof updates.price === 'number' ? updates.price : parseFloat(updates.price)
        if (updates.category_id !== undefined) updateData.category_id = updates.category_id || null
        if (updates.collection_id !== undefined) updateData.collection_id = updates.collection_id || null
        if (updates.image_url !== undefined) updateData.image_url = updates.image_url
        if (updates.lifestyle_image_url !== undefined) updateData.lifestyle_image_url = updates.lifestyle_image_url
        if (updates.stock_quantity !== undefined) updateData.stock_quantity = typeof updates.stock_quantity === 'number' ? updates.stock_quantity : parseInt(updates.stock_quantity)
        if (updates.in_stock !== undefined) updateData.in_stock = updates.in_stock
        if (updates.featured !== undefined) updateData.featured = updates.featured

        updateData.updated_at = new Date().toISOString()

        const { data: product, error } = await supabase
            .from("products")
            .update(updateData)
            .eq("id", id)
            .select()
            .single()

        if (error) {
            return NextResponse.json({ error: error.message }, { status: 500 })
        }

        // Run non-critical tasks in the background
        after(async () => {
            // Log Audit Action
            await logAuditAction({
                action: 'UPDATE',
                entity_type: 'PRODUCT',
                entity_id: id,
                details: `Producto actualizado: ${updates.name || 'Cambio de parámetros'}`,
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

        if (!id) {
            return NextResponse.json({ error: "ID requerido" }, { status: 400 })
        }

        const { error } = await supabase
            .from("products")
            .delete()
            .eq("id", id)

        if (error) {
            return NextResponse.json({ error: error.message }, { status: 500 })
        }

        // Run non-critical tasks in the background
        after(async () => {
            // Log Audit Action
            await logAuditAction({
                action: 'DELETE',
                entity_type: 'PRODUCT',
                entity_id: id,
                details: `Producto eliminado permanentemente`,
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
