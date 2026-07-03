import { NextRequest, NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"
import { createClient as createAdminClient } from "@supabase/supabase-js"

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    // A01: Verificar autenticación del usuario
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    const { id } = await params

    // A01: Primero verificar ownership
    const supabaseAdmin = createAdminClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.SUPABASE_SERVICE_ROLE_KEY!,
      { auth: { autoRefreshToken: false, persistSession: false } }
    )

    const isOrderNumber = id.startsWith("NZ-")
    const { data: ownership } = await supabaseAdmin
      .from("orders")
      .select("id, user_id")
      .eq(isOrderNumber ? "order_number" : "id", id)
      .single()

    if (!ownership) {
      return NextResponse.json(
        { error: "Pedido no encontrado" },
        { status: 404 }
      )
    }

    // Si el pedido pertenece a un usuario registrado
    if (ownership.user_id !== null) {
      // Exigir autenticación
      if (!user) {
        return NextResponse.json(
          { error: "No autorizado" },
          { status: 401 }
        )
      }

      // Denegar acceso si el pedido no es del usuario actual (y no es admin)
      if (ownership.user_id !== user.id) {
        const { data: adminRole } = await supabase
          .from("admin_roles")
          .select("role")
          .eq("user_id", user.id)
          .single()

        if (!adminRole) {
          return NextResponse.json(
            { error: "Acceso denegado" },
            { status: 403 }
          )
        }
      }
    }

    // Reutilizar cliente de servicio verificado arriba

    const { data: order, error: orderError } = await supabaseAdmin
      .from("orders")
      .select("*")
      .eq(isOrderNumber ? "order_number" : "id", id)
      .single()

    if (orderError || !order) {
      return NextResponse.json(
        { error: "Pedido no encontrado" },
        { status: 404 }
      )
    }

    const { data: items, error: itemsError } = await supabaseAdmin
      .from("order_items")
      .select("*")
      .eq("order_id", order.id)

    if (itemsError) {
      console.error("[ORDERS_GET] Error fetching order items:", itemsError.message)
    }

    return NextResponse.json({
      ...order,
      items: items || [],
      shipping_address: {
        full_name: order.shipping_full_name,
        phone: order.shipping_phone,
        address_line1: order.shipping_address_line1,
        address_line2: order.shipping_address_line2,
        city: order.shipping_city,
        state: order.shipping_state,
        postal_code: order.shipping_postal_code,
        country: order.shipping_country,
      }
    })
  } catch (error) {
    console.error("[ORDERS_GET] Error fetching order:", (error as Error).message)
    return NextResponse.json(
      { error: "Error interno del servidor" },
      { status: 500 }
    )
  }
}

