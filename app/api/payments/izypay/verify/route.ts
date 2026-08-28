import { NextRequest, NextResponse } from "next/server"
import { createAdminClient } from "@/lib/supabase/admin"
import { getIzypayConfig, verifyIzypaySignature } from "@/lib/izypay"
import { sendWhatsAppConfirmation } from "@/lib/whatsapp"

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    
    // Izypay retorna 'kr-answer' y 'kr-hash' (kebab-case)
    const krAnswer = body["kr-answer"] || body.krAnswer
    const krHash = body["kr-hash"] || body.krHash

    if (!krAnswer || !krHash) {
      return NextResponse.json(
        { error: "Faltan parámetros de respuesta kr-answer o kr-hash" },
        { status: 400 }
      )
    }

    const izyConfig = getIzypayConfig()

    // 1. Verificar firma HMAC-SHA256 para prevenir fraude por suplantación
    const isSignatureValid = verifyIzypaySignature(krAnswer, krHash, izyConfig.clientSecret)
    if (!isSignatureValid) {
      console.warn("WARN: Intento de pago con firma Izypay inválida detectado.")
      return NextResponse.json({ error: "Firma digital no válida" }, { status: 400 })
    }

    // 2. Parsear el cuerpo de la transacción
    const answer = typeof krAnswer === "string" ? JSON.parse(krAnswer) : krAnswer
    
    // Verificar si el pago fue aprobado
    const orderStatus = answer.orderStatus || answer.orderDetails?.orderStatus
    const isPaid = orderStatus === "PAID" || orderStatus === "SUCCESS"

    if (!isPaid) {
      return NextResponse.json({ 
        error: "El pago no fue completado exitosamente", 
        orderStatus 
      }, { status: 400 })
    }

    // 3. Obtener el número de orden e ID de transacción de Izypay
    const orderNumber = answer.orderDetails?.orderId || answer.orderId
    const transactionUuid = answer.transactions?.[0]?.uuid || null
    const transactionAmount = answer.orderDetails?.orderTotalAmount || answer.transactions?.[0]?.amount

    if (!orderNumber) {
      return NextResponse.json({ error: "Número de orden ausente en la respuesta" }, { status: 400 })
    }

    const supabaseAdmin = createAdminClient()

    // 4. Fetch the order first to check current state
    const { data: existingOrder, error: fetchError } = await supabaseAdmin
      .from("orders")
      .select("id, order_number, payment_status, total, shipping_full_name, shipping_phone")
      .eq("order_number", orderNumber)
      .single()

    if (fetchError || !existingOrder) {
      console.error("Order not found for Izypay verification:", orderNumber)
      return NextResponse.json({ error: "Pedido no encontrado" }, { status: 404 })
    }

    // IDEMPOTENCY: If already paid, return success without updating
    if (existingOrder.payment_status === "paid") {
      return NextResponse.json({
        success: true,
        orderNumber: existingOrder.order_number,
        status: "already_processed",
      })
    }

    // AMOUNT VERIFICATION: Ensure the paid amount matches the order total
    // Izypay amounts are in centavos (cents)
    if (transactionAmount !== undefined && transactionAmount !== null) {
      const expectedAmountInCents = Math.round(Number(existingOrder.total) * 100)
      const receivedAmount = Number(transactionAmount)
      if (receivedAmount !== expectedAmountInCents) {
        console.error(
          `AMOUNT MISMATCH for order ${orderNumber}: expected ${expectedAmountInCents}, got ${receivedAmount}`
        )
        return NextResponse.json({ error: "Monto de pago no coincide" }, { status: 400 })
      }
    }

    // 5. Actualizar estado de la orden a 'paid' y 'processing'
    const { data: order, error: updateError } = await supabaseAdmin
      .from("orders")
      .update({
        payment_status: "paid",
        status: "processing",
        stripe_payment_intent_id: transactionUuid, // Almacenar UUID de transacción Izypay
      })
      .eq("id", existingOrder.id)
      .eq("payment_status", "pending") // Double-check idempotency at DB level
      .select()
      .single()

    if (updateError || !order) {
      // If no rows updated, the order was already processed (race condition)
      if (!order) {
        return NextResponse.json({
          success: true,
          orderNumber: existingOrder.order_number,
          status: "already_processed",
        })
      }
      console.error("Error updating order status after Izypay verification:", updateError)
      return NextResponse.json({ error: "Error al actualizar el estado del pedido" }, { status: 500 })
    }

    // 6. Cargar los items del pedido para enviar el mensaje de WhatsApp de confirmación
    const { data: orderItems, error: itemsError } = await supabaseAdmin
      .from("order_items")
      .select("*")
      .eq("order_id", order.id)

    if (!itemsError && orderItems && order.shipping_phone) {
      sendWhatsAppConfirmation({
        id: order.id,
        order_number: order.order_number,
        shipping_full_name: order.shipping_full_name,
        shipping_phone: order.shipping_phone,
        total: order.total,
      }, orderItems.map((item: any) => ({
        product_name: item.product_name,
        quantity: item.quantity,
      }))).catch((e: any) => console.error("Error sending WhatsApp confirmation for Izypay checkout:", e))
    }

    return NextResponse.json({
      success: true,
      orderNumber: order.order_number,
      status: order.status,
    })

  } catch (error: any) {
    console.error("Internal error in Izypay payment verification:", error)
    return NextResponse.json(
      { error: "Error interno en el servidor al verificar el pago" },
      { status: 500 }
    )
  }
}
