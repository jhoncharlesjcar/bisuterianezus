import { NextResponse, after } from "next/server"
import { createClient } from "@/lib/supabase/server"
import { isUserAdmin, getCurrentUser } from "@/lib/admin-utils"
import { createAdminClient } from "@/lib/supabase/admin"
import { serverCache, CACHE_KEYS } from "@/lib/cache"

// GET - Listar todos los pedidos
export async function GET(request: Request) {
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
        const status = searchParams.get("status")
        const page = parseInt(searchParams.get("page") || "1")
        const limit = parseInt(searchParams.get("limit") || "20")
        const offset = (page - 1) * limit

        let query = supabase
            .from("orders")
            .select(`
        *,
        items:order_items(
          id,
          product_name,
          product_image,
          quantity,
          unit_price,
          total_price
        )
      `, { count: "exact" })
            .order("created_at", { ascending: false })
            .range(offset, offset + limit - 1)

        if (status && status !== "all") {
            query = query.eq("status", status)
        }

        const { data: orders, error, count } = await query

        if (error) {
            return NextResponse.json({ error: error.message }, { status: 500 })
        }

        return NextResponse.json({
            orders,
            total: count,
            page,
            totalPages: Math.ceil((count || 0) / limit)
        })
    } catch (error) {
        console.error("Error fetching orders:", error)
        return NextResponse.json({ error: "Error interno" }, { status: 500 })
    }
}

// PUT - Actualizar estado del pedido
export async function PUT(request: Request) {
    try {
        // 1. Cliente estándar para verificar sesión
        const supabase = await createClient()
        const user = await getCurrentUser(supabase)
        
        if (!user) {
            return NextResponse.json({ error: "No autorizado" }, { status: 401 })
        }

        // 2. Verificar si es admin
        const isAdmin = await isUserAdmin(supabase)
        if (!isAdmin) {
            return NextResponse.json({ error: "Acceso denegado" }, { status: 403 })
        }

        const body = await request.json()
        const { id, status, tracking_number, notes } = body

        if (!id) {
            return NextResponse.json({ error: "ID requerido" }, { status: 400 })
        }

        // 4. Cliente administrativo (Bypass RLS)
        const adminClient = createAdminClient()

        const updateData: any = {}
        if (status) updateData.status = status
        if (tracking_number !== undefined) updateData.tracking_number = tracking_number
        if (notes !== undefined) updateData.notes = notes

        const { data: order, error } = await adminClient
            .from("orders")
            .update(updateData)
            .eq("id", id)
            .select()
            .single()

        if (error) {
            console.error("[ORDERS_PUT] DB Error:", error.message, error.details, error.hint)
            return NextResponse.json({
                error: "Error al actualizar el pedido. Por favor intenta de nuevo."
            }, { status: 500 })
        }

        // Invalidate admin stats cache in the background
        after(() => {
            serverCache.invalidate(CACHE_KEYS.ADMIN_STATS)
        })

        return NextResponse.json({ order })
    } catch (error: any) {
        console.error("[ORDERS_PUT] Critical Error:", error?.message)
        return NextResponse.json({
            error: "Error interno del servidor"
        }, { status: 500 })
    }
}

// DELETE - Eliminar pedido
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

        const adminClient = createAdminClient()

        const { error } = await adminClient
            .from("orders")
            .delete()
            .eq("id", id)

        if (error) {
            return NextResponse.json({ error: error.message }, { status: 500 })
        }

        // Invalidate admin stats cache in the background
        after(() => {
            serverCache.invalidate(CACHE_KEYS.ADMIN_STATS)
        })

        return NextResponse.json({ success: true })
    } catch (error) {
        console.error("Error deleting order:", error)
        return NextResponse.json({ error: "Error interno" }, { status: 500 })
    }
}
