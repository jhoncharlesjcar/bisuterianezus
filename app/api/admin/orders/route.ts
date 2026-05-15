import { NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"
import { isUserAdmin, getCurrentUser } from "@/lib/admin-utils"
import { createClient as createSupabaseClient } from "@supabase/supabase-js"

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

        // 3. Validar variables de entorno críticas
        const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
        const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY

        if (!supabaseUrl || !serviceRoleKey) {
            console.error("Missing critical Supabase environment variables")
            return NextResponse.json({ 
                error: "Error de configuración del servidor", 
                details: "Faltan las credenciales administrativas de Supabase." 
            }, { status: 500 })
        }

        // 4. Cliente administrativo (Bypass RLS)
        const adminClient = createSupabaseClient(supabaseUrl, serviceRoleKey, {
            auth: {
                autoRefreshToken: false,
                persistSession: false
            }
        })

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
            console.error("Admin Update Error:", error)
            return NextResponse.json({ 
                error: error.message || "Error en la base de datos",
                details: error.details,
                hint: error.hint
            }, { status: 500 })
        }

        return NextResponse.json({ order })
    } catch (error: any) {
        console.error("Critical API Error:", error)
        return NextResponse.json({ 
            error: "Excepción crítica en el servidor", 
            details: error.message || "No se pudo procesar la solicitud"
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

        const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
        const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY

        if (!supabaseUrl || !serviceRoleKey) {
            return NextResponse.json({ error: "Configuración incompleta" }, { status: 500 })
        }

        const adminClient = createSupabaseClient(supabaseUrl, serviceRoleKey)

        const { error } = await adminClient
            .from("orders")
            .delete()
            .eq("id", id)

        if (error) {
            return NextResponse.json({ error: error.message }, { status: 500 })
        }

        return NextResponse.json({ success: true })
    } catch (error) {
        console.error("Error deleting order:", error)
        return NextResponse.json({ error: "Error interno" }, { status: 500 })
    }
}
