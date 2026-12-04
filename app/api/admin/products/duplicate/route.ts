import { NextResponse, after } from "next/server"
import { z } from "zod"
import { logAuditAction } from "@/lib/audit-utils"
import { dbErrorMessage, requireAdminUser, toSlug, uniqueSlug } from "../_shared"

export const dynamic = "force-dynamic"

// Columns that identify a product or its history: never copied
const NOT_COPIED = ["id", "slug", "sku", "created_at", "updated_at", "is_deleted", "category", "collection", "has_variants"]

// POST - Duplica un producto como borrador ("Copia de …", sin SKU, enlace nuevo)
export async function POST(request: Request) {
    try {
        const auth = await requireAdminUser()
        if ("error" in auth) return auth.error
        const { supabase, user } = auth

        const body = await request.json().catch(() => ({}))
        const id = z.string().uuid().safeParse(body?.id)
        if (!id.success) return NextResponse.json({ error: "ID de producto inválido" }, { status: 400 })

        const { data: source } = await supabase.from("products").select("*").eq("id", id.data).single()
        if (!source) return NextResponse.json({ error: "Producto no encontrado" }, { status: 404 })

        const copy: Record<string, unknown> = Object.fromEntries(Object.entries(source).filter(([k]) => !NOT_COPIED.includes(k)))
        const name = `Copia de ${source.name}`.slice(0, 100)
        copy.name = name
        copy.slug = await uniqueSlug(supabase, toSlug(name))
        copy.sku = null
        copy.status = "draft"
        copy.featured = false
        copy.is_deleted = false
        copy.in_stock = Number(source.stock_quantity) > 0

        const { data: product, error } = await supabase.from("products").insert(copy).select("*").single()
        if (error) return NextResponse.json({ error: dbErrorMessage(error, "duplicar") }, { status: 500 })

        // The options come too (without SKU, which must stay unique); the database adds up the stock
        const { data: variants } = await supabase
            .from("product_variants")
            .select("name, price, stock_quantity, position, is_active")
            .eq("product_id", source.id)
        if (variants?.length) {
            const { error: varErr } = await supabase
                .from("product_variants")
                .insert(variants.map((v) => ({ ...v, product_id: product.id, sku: null })))
            if (varErr) console.error("[ADMIN_PRODUCTS_DUPLICATE] Opciones no copiadas:", varErr.message)
        }

        after(async () => {
            await logAuditAction({
                action: "CREATE",
                entity_type: "PRODUCT",
                entity_id: product.id,
                details: `Producto duplicado de "${source.name}" (borrador)`,
                user_id: user.id,
            })
        })

        return NextResponse.json({ product }, { status: 201 })
    } catch (error) {
        console.error("[ADMIN_PRODUCTS_DUPLICATE]", error)
        return NextResponse.json({ error: "Error interno" }, { status: 500 })
    }
}
