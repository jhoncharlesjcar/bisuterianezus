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
    // Según Izypay, orderStatus puede ser 'PAID' o 'SUCCESS' para compras exitosas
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

    if (!orderNumber) {
      return NextResponse.json({ error: "Número de orden ausente en la respuesta" }, { status: 400 })
    }

    const supabaseAdmin = createAdminClient()

    // 4. Actualizar estado de la orden a 'paid' y 'processing'
    const { data: order, error: updateError } = await supabaseAdmin
      .from("orders")
      .update({
        payment_status: "paid",
        status: "processing",
        stripe_payment_intent_id: transactionUuid, // Almacenar UUID de transacción Izypay
      })
      .eq("order_number", orderNumber)
      .select()
      .single()

    if (updateError || !order) {
      console.error("Error updating order status after Izypay verification:", updateError)
      return NextResponse.json({ error: "Error al actualizar el estado del pedido" }, { status: 500 })
    }

    // 5. Cargar los items del pedido para enviar el mensaje de WhatsApp de confirmación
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
      }, orderItems.map((item) => ({
        product_name: item.product_name,
        quantity: item.quantity,
      }))).catch((e) => console.error("Error sending WhatsApp confirmation for Izypay checkout:", e))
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
