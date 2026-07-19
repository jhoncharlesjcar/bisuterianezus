import { NextRequest, NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"
import { createAdminClient } from "@/lib/supabase/admin"
import { sanitizeString } from "@/features/studio/lib/sanitizer"
import { checkPayloadSize } from "@/lib/security-utils"
import { checkRateLimit, getClientIp } from "@/lib/rate-limit"
import { sendWhatsAppConfirmation } from "@/lib/whatsapp"

export async function POST(req: NextRequest) {
  try {
    // Rate limit: máximo 5 órdenes por minuto por IP
    const clientIp = getClientIp(req)
    const rateLimitResult = await checkRateLimit(clientIp, { maxRequests: 5, windowSeconds: 60 })
    if (!rateLimitResult.success) {
      return NextResponse.json(
        { error: "Demasiadas solicitudes. Intenta de nuevo en unos momentos." },
        { status: 429, headers: { "Retry-After": String(rateLimitResult.resetIn) } }
      )
    }

    // Check payload size (Max 512KB)
    if (!checkPayloadSize(req, 512 * 1024)) {
      return NextResponse.json(
        { error: "El tamaño de la petición excede el límite permitido." },
        { status: 413 }
      )
    }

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

    // Sanitize string inputs to prevent Stored XSS in administration panel
    const sanitizedFullName = shipping_full_name ? sanitizeString(shipping_full_name) : ""
    const sanitizedPhone = shipping_phone ? sanitizeString(shipping_phone) : ""
    const sanitizedAddress1 = shipping_address_line1 ? sanitizeString(shipping_address_line1) : ""
    const sanitizedAddress2 = shipping_address_line2 ? sanitizeString(shipping_address_line2) : ""
    const sanitizedCity = shipping_city ? sanitizeString(shipping_city) : ""
    const sanitizedState = shipping_state ? sanitizeString(shipping_state) : ""
    const sanitizedPostalCode = shipping_postal_code ? sanitizeString(shipping_postal_code) : ""
    const sanitizedCountry = shipping_country ? sanitizeString(shipping_country) : "Perú"
    const sanitizedNotes = notes ? sanitizeString(notes) : ""
    const sanitizedCouponCode = coupon_code ? sanitizeString(coupon_code).toUpperCase() : null

    // Generate a premium order number
    const dateStr = new Date().toISOString().slice(0, 10).replace(/-/g, "")
    const randomSuffix = Math.floor(1000 + Math.random() * 9000)
    const orderNumber = `NZ-${dateStr}-${randomSuffix}`

    // Use admin client to bypass RLS for guest checkouts
    const supabaseAdmin = createAdminClient()

    // Prepare transaction payload parameters
    const orderPayload = {
      user_id: user?.id || null,
      order_number: orderNumber,
      subtotal,
      discount_amount,
      shipping_cost,
      total,
      shipping_full_name: sanitizedFullName,
      shipping_phone: sanitizedPhone,
      shipping_address_line1: sanitizedAddress1,
      shipping_address_line2: sanitizedAddress2,
      shipping_city: sanitizedCity,
      shipping_state: sanitizedState,
      shipping_postal_code: sanitizedPostalCode,
      shipping_country: sanitizedCountry,
      payment_method,
      notes: sanitizedNotes,
      coupon_code: sanitizedCouponCode,
    }

    const itemsPayload = items.map((item: any) => ({
      product_id: item.product.id,
      product_name: item.product.name,
      product_image: item.product.image_url || null,
      quantity: item.quantity,
      unit_price: item.product.price,
    }))

    // Execute atomic transaction via RPC
    const { data: transactionResult, error: transactionError } = await supabaseAdmin
      .rpc("create_order_transactional", {
        order_payload: orderPayload,
        items_payload: itemsPayload,
      })

    if (transactionError) {
      console.error("Error creating order transactionally:", transactionError)
      // Check if it is an out of stock exception (code 23514 or message contains stock/insuficiente)
      const isStockError = transactionError.code === "23514" || 
                           transactionError.message?.toLowerCase().includes("stock") ||
                           transactionError.message?.toLowerCase().includes("insuficiente")
      
      if (isStockError) {
        return NextResponse.json({
          error: transactionError.message || "Stock insuficiente para completar el pedido."
        }, { status: 409 })
      }
      return NextResponse.json({ error: "Error al registrar el pedido en el servidor." }, { status: 500 })
    }

    const orderId = transactionResult.id
    const finalOrderNumber = transactionResult.order_number

    // Register coupon usage if applied
    if (sanitizedCouponCode && discount_amount > 0) {
      try {
        const { data: coupon } = await supabaseAdmin
          .from("coupons")
          .select("id, usage_count")
          .eq("code", sanitizedCouponCode)
          .single()

        if (coupon) {
          // Insert usage record
          await supabaseAdmin
            .from("coupon_usage")
            .insert({
              coupon_id: coupon.id,
              user_id: user?.id || null,
              order_id: orderId,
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

    // Trigger WhatsApp notification asynchronously (fire-and-forget)
    sendWhatsAppConfirmation({
      id: orderId,
      order_number: finalOrderNumber,
      shipping_full_name: sanitizedFullName,
      shipping_phone: sanitizedPhone,
      total: total,
    }, itemsPayload.map((i: any) => ({
      product_name: i.product_name,
      quantity: i.quantity,
    }))).catch(err => {
      console.error("Error triggering WhatsApp confirmation message:", err)
    })

    return NextResponse.json({
      success: true,
      orderId,
      orderNumber: finalOrderNumber,
    })
  } catch (error) {
    console.error("Error in checkout api:", error)
    return NextResponse.json({ error: "Error interno del servidor" }, { status: 500 })
  }
}
