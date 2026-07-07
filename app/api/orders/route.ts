import { NextRequest, NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"
import { createClient as createAdminClient } from "@supabase/supabase-js"

export async function POST(req: NextRequest) {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    const body = await req.json()
    const {
      items,
      subtotal,
      discount_amount = 0,
      shipping_cost = 0,
      total,
      shipping_full_name,
      shipping_phone,
      shipping_address_line1,
      shipping_address_line2 = "",
      shipping_city,
      shipping_state = "",
      shipping_postal_code = "",
      shipping_country = "Perú",
      payment_method,
      notes = "",
      coupon_code = null,
    } = body

    if (!items || items.length === 0) {
      return NextResponse.json({ error: "El carrito está vacío" }, { status: 400 })
    }

    if (!shipping_full_name || !shipping_phone || !shipping_address_line1 || !shipping_city || !payment_method) {
      return NextResponse.json({ error: "Faltan campos obligatorios" }, { status: 400 })
    }

    // Generate a premium order number
    const dateStr = new Date().toISOString().slice(0, 10).replace(/-/g, "")
    const randomSuffix = Math.floor(1000 + Math.random() * 9000)
    const orderNumber = `NZ-${dateStr}-${randomSuffix}`

    // Use admin client to bypass RLS for guest checkouts
    const supabaseAdmin = createAdminClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.SUPABASE_SERVICE_ROLE_KEY!,
      { auth: { autoRefreshToken: false, persistSession: false } }
    )

    // Insert order
    const { data: order, error: orderError } = await supabaseAdmin
      .from("orders")
      .insert({
        user_id: user?.id || null,
        order_number: orderNumber,
        status: "pending",
        subtotal,
        discount_amount,
        shipping_cost,
        total,
        shipping_full_name,
        shipping_phone,
        shipping_address_line1,
        shipping_address_line2,
        shipping_city,
        shipping_state,
        shipping_postal_code,
        shipping_country,
        payment_method,
        payment_status: "pending",
        notes,
        coupon_code,
      })
      .select("*")
      .single()

    if (orderError || !order) {
      console.error("Error creating order:", orderError)
      return NextResponse.json({ error: "Error al crear el pedido en base de datos" }, { status: 500 })
    }

    // Register coupon usage if applied
    if (coupon_code && discount_amount > 0) {
      try {
        const { data: coupon } = await supabaseAdmin
          .from("coupons")
          .select("id, usage_count")
          .eq("code", coupon_code.toUpperCase())
          .single()

        if (coupon) {
          // Insert usage record
          await supabaseAdmin
            .from("coupon_usage")
            .insert({
              coupon_id: coupon.id,
              user_id: user?.id || null,
              order_id: order.id,
              discount_amount: discount_amount,
            })

          // Increment usage count
          await supabaseAdmin
            .from("coupons")
            .update({ usage_count: (coupon.usage_count || 0) + 1 })
            .eq("id", coupon.id)
        }
      } catch (couponUsageErr) {
        console.error("Failed to register coupon usage:", couponUsageErr)
        // Log the error but do not crash the order placement
      }
    }

    // Insert order items
    const orderItems = items.map((item: any) => ({
      order_id: order.id,
      product_id: item.product.id,
      product_name: item.product.name,
      product_image: item.product.image_url || null,
      quantity: item.quantity,
      unit_price: item.product.price,
      total_price: item.product.price * item.quantity,
    }))

    const { error: itemsError } = await supabaseAdmin
      .from("order_items")
      .insert(orderItems)

    if (itemsError) {
      console.error("Error creating order items:", itemsError)
      // We don't rollback but log it. In production, we'd wrap in transaction or handle cleanly.
    }

    return NextResponse.json({
      success: true,
      orderId: order.id,
      orderNumber: order.order_number,
    })
  } catch (error) {
    console.error("Error in checkout api:", error)
    return NextResponse.json({ error: "Error interno del servidor" }, { status: 500 })
  }
}
