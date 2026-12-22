import { NextRequest, NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"
import { CASH_ON_DELIVERY_AREA_LABEL, isCashOnDeliveryUbigeo } from "@/lib/payment-rules"
import { createAdminClient } from "@/lib/supabase/admin"
import { sanitizeString } from "@/features/studio/lib/sanitizer"
import { checkPayloadSize } from "@/lib/security-utils"
import { checkRateLimit, getClientIp } from "@/lib/rate-limit"
import { sendWhatsAppConfirmation } from "@/lib/whatsapp-server"
import { signOrderToken } from "@/lib/order-token"
import { getShippingRules, calculateShipping, getGiftWrap, cleanGiftMessage } from "@/lib/store-settings"
import { lineName } from "@/lib/variants"
import { CARD_UNAVAILABLE, getIzypayCheckoutConfig } from "@/lib/izypay"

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

    const body = await req.json().catch(() => null)
    if (!body || !Array.isArray(body.items) || body.items.some((item: unknown) => !item || typeof item !== "object")) {
      return NextResponse.json({ error: "Carrito inválido" }, { status: 400 })
    }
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
      accepted_terms = false,
      gift_wrap = false,
      gift_message = "",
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

    if (accepted_terms !== true) {
      return NextResponse.json(
        { error: "Debes aceptar los Términos y Condiciones y la Política de Privacidad." },
        { status: 400 }
      )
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

    if (payment_method === "contraentrega" && !isCashOnDeliveryUbigeo(sanitizedPostalCode)) {
      return NextResponse.json(
        { error: `El pago contra entrega solo está disponible en ${CASH_ON_DELIVERY_AREA_LABEL}. Elige otro método de pago.` },
        { status: 400 }
      )
    }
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
  variant_id?: string | null
  variant?: { id?: string } | null
  quantity: number | string
}

    // SPEC-001: Fetch real product prices from database to prevent price tampering
    const productIds = items.map((item: InputCartItem) => item.product?.id || item.product_id).filter(Boolean) as string[]
    if (productIds.length === 0) {
      return NextResponse.json({ error: "Productos inválidos en la solicitud" }, { status: 400 })
    }

    if (payment_method === "izypay" && !getIzypayCheckoutConfig()) {
      return NextResponse.json({ error: CARD_UNAVAILABLE }, { status: 503 })
    }

    const supabaseAdmin = createAdminClient()

    // Return stock held by card payments that were never completed, so it can be sold again.
    // pg_cron does this every 10 min; running it here too keeps stock fresh if the cron is late.
    const { error: releaseErr } = await supabaseAdmin.rpc("release_expired_stock_reservations")
    if (releaseErr && releaseErr.code !== "PGRST202") {
      console.error("[ORDERS] No se pudieron liberar reservas vencidas:", releaseErr.message)
    }

    const { data: dbProducts, error: dbProductsErr } = await supabaseAdmin
      .from("products")
      // "*" so this keeps working before and after the catalog-status migration
      .select("*")
      .in("id", productIds)
      .eq("is_deleted", false)

    if (dbProductsErr || !dbProducts) {
      console.error("Error fetching products for price verification:", dbProductsErr)
      return NextResponse.json({ error: "Error al verificar los precios de los productos." }, { status: 500 })
    }

    // Drafts are hidden from the store and cannot be bought, even with an old cart
    const productMap = new Map(
      dbProducts
        .filter((p) => (p.status ?? "active") === "active")
        .map((p) => [p.id, p as { id: string; name: string; price: number; image_url: string | null; has_variants?: boolean }])
    )

    // Options chosen in the bag (migration 20261209). Without the table nothing has variants.
    const variantIds = (items as InputCartItem[])
      .map((item) => item.variant?.id || item.variant_id)
      .filter((id): id is string => typeof id === "string" && id.length > 0)
    const variantMap = new Map<string, { id: string; product_id: string; name: string; price: number | null; is_active: boolean }>()
    if (variantIds.length > 0) {
      const { data: dbVariants, error: variantsErr } = await supabaseAdmin
        .from("product_variants")
        .select("id, product_id, name, price, is_active")
        .in("id", variantIds)
      if (variantsErr && variantsErr.code !== "42P01" && variantsErr.code !== "PGRST205") {
        console.error("Error fetching variants:", variantsErr)
        return NextResponse.json({ error: "Error al verificar las opciones de los productos." }, { status: 500 })
      }
      for (const v of dbVariants ?? []) variantMap.set(v.id, v)
    }

    let verifiedSubtotal = 0
    const itemsPayload: Record<string, any>[] = []

    for (const item of items as InputCartItem[]) {
      const pId = (item.product?.id || item.product_id) as string
      const dbProduct = productMap.get(pId)
      if (!dbProduct) {
        return NextResponse.json({ error: `El producto ${item.product?.name || pId} ya no está disponible.` }, { status: 400 })
      }
      const vId = item.variant?.id || item.variant_id || null
      const variant = vId ? variantMap.get(vId) : undefined
      if (vId && (!variant || variant.product_id !== dbProduct.id || !variant.is_active)) {
        return NextResponse.json({ error: `La opción elegida de "${dbProduct.name}" ya no está disponible. Vuelve a elegirla en su ficha.` }, { status: 400 })
      }
      if (!variant && dbProduct.has_variants) {
        return NextResponse.json({ error: `Elige una opción de "${dbProduct.name}" en su ficha antes de comprar.` }, { status: 400 })
      }
      const qty = Math.max(1, parseInt(String(item.quantity), 10) || 1)
      const realUnitPrice = Number(variant?.price ?? dbProduct.price) || 0
      verifiedSubtotal += realUnitPrice * qty

      itemsPayload.push({
        product_id: dbProduct.id,
        variant_id: variant?.id ?? null,
        variant_name: variant?.name ?? null,
        product_name: lineName(dbProduct.name, variant?.name),
        product_image: dbProduct.image_url || null,
        quantity: qty,
        unit_price: realUnitPrice,
      })
    }

    // =====================================================
    // SERVER-SIDE COUPON VALIDATION (BEFORE order creation)
    // Client-provided discount_amount and shipping_cost are IGNORED.
    // =====================================================
    // Shipping rules come from Panel → Configuración (same values the checkout shows)
    const { data: siteConfig } = await supabaseAdmin.from("site_config").select("*").maybeSingle()
    const shippingRules = getShippingRules(siteConfig)
    // Gift wrap only when the store offers it; the price always comes from the settings
    const giftRules = getGiftWrap(siteConfig)
    const wantsGift = gift_wrap === true && giftRules.enabled
    const giftCost = wantsGift ? giftRules.price : 0
    const giftMessage = wantsGift ? cleanGiftMessage(gift_message) : ""

    let verifiedDiscount = 0
    let validatedCouponId: string | null = null

    if (sanitizedCouponCode) {
      const { data: coupon, error: couponErr } = await supabaseAdmin
        .from("coupons")
        .select("*")
        .eq("code", sanitizedCouponCode)
        .single()

      if (couponErr || !coupon) {
        return NextResponse.json({ error: "Cupón no encontrado" }, { status: 400 })
      }

      // Validate coupon is active
      if (!coupon.active) {
        return NextResponse.json({ error: "Cupón inactivo" }, { status: 400 })
      }

      // Validate coupon dates
      const now = new Date()
      if (coupon.starts_at && new Date(coupon.starts_at) > now) {
        return NextResponse.json({ error: "Cupón aún no válido" }, { status: 400 })
      }
      if (coupon.expires_at && new Date(coupon.expires_at) < now) {
        return NextResponse.json({ error: "Cupón expirado" }, { status: 400 })
      }

      // Validate global usage limit
      if (coupon.usage_limit && coupon.usage_count >= coupon.usage_limit) {
        return NextResponse.json({ error: "Cupón agotado" }, { status: 400 })
      }

      // Validate minimum purchase
      if (verifiedSubtotal < (coupon.min_purchase || 0)) {
        return NextResponse.json({
          error: `Compra mínima de S/ ${Number(coupon.min_purchase).toFixed(2)} requerida`
        }, { status: 400 })
      }

      // Validate per-user usage limit
      if (user && coupon.user_usage_limit) {
        const { count } = await supabaseAdmin
          .from("coupon_usage")
          .select("*", { count: "exact", head: true })
          .eq("coupon_id", coupon.id)
          .eq("user_id", user.id)

        if (count && count >= coupon.user_usage_limit) {
          return NextResponse.json({ error: "Ya usaste este cupón" }, { status: 400 })
        }
      }

      // Calculate discount amount server-side
      if (coupon.type === "percentage") {
        verifiedDiscount = (verifiedSubtotal * Number(coupon.amount)) / 100
        if (coupon.max_discount && verifiedDiscount > Number(coupon.max_discount)) {
          verifiedDiscount = Number(coupon.max_discount)
        }
      } else {
        verifiedDiscount = Number(coupon.amount)
      }

      // Discount cannot exceed subtotal
      verifiedDiscount = Math.min(verifiedDiscount, verifiedSubtotal)
      validatedCouponId = coupon.id
    }

    // Calculate shipping server-side based on business rules
    const verifiedShipping = calculateShipping(verifiedSubtotal, shippingRules)
    const verifiedTotal = Math.max(0, verifiedSubtotal - verifiedDiscount + verifiedShipping + giftCost)
    if (payment_method === "izypay" && !(Math.round(verifiedTotal * 100) > 0)) {
      return NextResponse.json({ error: "El total para pagar con tarjeta debe ser mayor que cero." }, { status: 400 })
    }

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
      // Read by create_order_transactional from migration 20261209 (ignored before it)
      gift_wrap: wantsGift,
      gift_message: giftMessage || null,
      gift_wrap_price: giftCost,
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

    // Signed token: lets a guest open the confirmation page, receipt and payment session
    const guestToken = signOrderToken(orderId)

    // Evidence of consent (Ley 29733). Best-effort: the column comes from 20261202_libro_reclamaciones.sql
    const { error: termsErr } = await supabaseAdmin
      .from("orders")
      .update({ terms_accepted_at: new Date().toISOString() })
      .eq("id", orderId)
    if (termsErr && termsErr.code !== "PGRST204" && termsErr.code !== "42703") {
      console.error("[ORDERS] No se pudo registrar la aceptación de términos:", termsErr.message)
    }

    // Gift wrap (columns from 20261208_luxury_details.sql). The total already includes it.
    if (wantsGift) {
      const { error: giftErr } = await supabaseAdmin
        .from("orders")
        .update({ gift_wrap: true, gift_message: giftMessage || null, gift_wrap_price: giftCost })
        .eq("id", orderId)
      if (giftErr) {
        // Never lose the request: keep it in the order notes
        const giftNote = `Empaque de regalo${giftMessage ? ` — tarjeta: "${giftMessage}"` : ""}`
        await supabaseAdmin
          .from("orders")
          .update({ notes: sanitizedNotes ? `${sanitizedNotes}\n${giftNote}` : giftNote })
          .eq("id", orderId)
      }
    }

    // Register coupon usage using server-validated values
    if (validatedCouponId && verifiedDiscount > 0) {
      try {
        // Insert usage record
        await supabaseAdmin
          .from("coupon_usage")
          .insert({
            coupon_id: validatedCouponId,
            user_id: user?.id || null,
            order_id: orderId,
            discount_amount: verifiedDiscount,
          })

        // Increment usage count atomically
        try {
          const { error } = await supabaseAdmin.rpc("increment_coupon_usage", { coupon_id_param: validatedCouponId })
          
          if (error) {
            // Fallback to manual increment if RPC doesn't exist or fails
            const { data } = await supabaseAdmin
              .from("coupons")
              .select("usage_count")
              .eq("id", validatedCouponId)
              .single()
              
            if (data) {
              await supabaseAdmin
                .from("coupons")
                .update({ usage_count: (data.usage_count || 0) + 1 })
                .eq("id", validatedCouponId)
            }
          }
        } catch (err) {
          console.error("Failed to increment coupon usage:", err)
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
        total: verifiedTotal,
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
      token: guestToken,
    })
  } catch (error) {
    console.error("Error in checkout api:", error)
    return NextResponse.json({ error: "Error interno del servidor" }, { status: 500 })
  }
}
