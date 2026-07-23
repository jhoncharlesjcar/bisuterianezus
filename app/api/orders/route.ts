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
      shipping_email,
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

    const ALLOWED_PAYMENT_METHODS = ["izypay", "whatsapp", "yape_plin", "transferencia", "contraentrega"]
    if (!shipping_full_name || !shipping_phone || !shipping_email || !shipping_address_line1 || !shipping_city || !payment_method) {
      return NextResponse.json({ error: "Faltan campos obligatorios" }, { status: 400 })
    }

    if (!ALLOWED_PAYMENT_METHODS.includes(payment_method)) {
      return NextResponse.json({ error: "Método de pago inválido" }, { status: 400 })
    }

    // Sanitize string inputs to prevent Stored XSS in administration panel
    const sanitizedFullName = shipping_full_name ? sanitizeString(shipping_full_name) : ""
    const sanitizedPhone = shipping_phone ? sanitizeString(shipping_phone) : ""
    const sanitizedEmail = shipping_email ? sanitizeString(shipping_email) : ""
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

interface InputCartItem {
  product_id?: string
  product?: { id?: string; name?: string }
  quantity: number | string
}

    // SPEC-001: Fetch real product prices from database to prevent price tampering
    const productIds = items.map((item: InputCartItem) => item.product?.id || item.product_id).filter(Boolean) as string[]
    if (productIds.length === 0) {
      return NextResponse.json({ error: "Productos inválidos en la solicitud" }, { status: 400 })
    }

    const supabaseAdmin = createAdminClient()

    const { data: dbProducts, error: dbProductsErr } = await supabaseAdmin
      .from("products")
      .select("id, name, price, image_url")
      .in("id", productIds)

    if (dbProductsErr || !dbProducts) {
      console.error("Error fetching products for price verification:", dbProductsErr)
      return NextResponse.json({ error: "Error al verificar los precios de los productos." }, { status: 500 })
    }

    const productMap = new Map(dbProducts.map((p) => [p.id, p]))

    let verifiedSubtotal = 0
    const itemsPayload: Record<string, any>[] = []

    for (const item of items) {
      const pId = item.product?.id || item.product_id
      const dbProduct = productMap.get(pId)
      if (!dbProduct) {
        return NextResponse.json({ error: `El producto ${item.product?.name || pId} ya no está disponible.` }, { status: 400 })
      }
      const qty = Math.max(1, parseInt(item.quantity, 10) || 1)
      const realUnitPrice = Number(dbProduct.price) || 0
      verifiedSubtotal += realUnitPrice * qty

      itemsPayload.push({
        product_id: dbProduct.id,
        product_name: dbProduct.name,
        product_image: dbProduct.image_url || null,
        quantity: qty,
        unit_price: realUnitPrice,
      })
    }

    const verifiedDiscount = Math.max(0, Number(discount_amount) || 0)
    const verifiedShipping = Math.max(0, Number(shipping_cost) || 0)
    const verifiedTotal = Math.max(0, verifiedSubtotal - verifiedDiscount + verifiedShipping)

    // Prepare transaction payload parameters using server-verified values
    const orderPayload: Record<string, any> = {
      user_id: user?.id || null,
      order_number: orderNumber,
      subtotal: verifiedSubtotal,
      discount_amount: verifiedDiscount,
      shipping_cost: verifiedShipping,
      total: verifiedTotal,
      shipping_full_name: sanitizedFullName,
      shipping_phone: sanitizedPhone,
      shipping_email: sanitizedEmail,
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

    // Execute atomic transaction via RPC
    // Resilient: if shipping_email column doesn't exist yet, retry without it
    let transactionResult: any = null
    let transactionError: any = null

    const rpcCall = async (payload: Record<string, any>) => {
      return supabaseAdmin.rpc("create_order_transactional", {
        order_payload: payload,
        items_payload: itemsPayload,
      })
    }

    const firstAttempt = await rpcCall(orderPayload)
    transactionResult = firstAttempt.data
    transactionError = firstAttempt.error

    // If the error is about shipping_email column not existing, retry without it
    if (transactionError && (
      transactionError.message?.includes("shipping_email") ||
      transactionError.message?.includes("column") 
    )) {
      console.warn("shipping_email column not found in DB, retrying without it...")
      const { shipping_email: _removed, ...payloadWithoutEmail } = orderPayload
      const retryAttempt = await rpcCall(payloadWithoutEmail)
      transactionResult = retryAttempt.data
      transactionError = retryAttempt.error
    }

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
    if (payment_method !== "izypay") {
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
    }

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
