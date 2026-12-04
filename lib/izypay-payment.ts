import "server-only"
import { NextRequest } from "next/server"
import { createAdminClient } from "@/lib/supabase/admin"
import { getIzypayConfig, getIzypayHashKey, verifyIzypaySignature } from "@/lib/izypay"
import { sendWhatsAppConfirmation } from "@/lib/whatsapp-server"
import { logAuditAction } from "@/lib/audit-utils"

export interface IzypayPayload {
  krAnswer: string | null
  krHash: string | null
  krHashKey: string | null
}

export type IzypayResult =
  | { ok: true; paid: boolean; orderId: string; orderNumber: string; alreadyProcessed?: boolean }
  | { ok: false; status: number; error: string; orderId?: string }

/**
 * Izypay posts application/x-www-form-urlencoded both on the browser return
 * (kr-post-url-success) and on the IPN. JSON is accepted too for manual replays.
 */
export async function readIzypayPayload(req: NextRequest): Promise<IzypayPayload> {
  const contentType = req.headers.get("content-type") || ""
  let body: Record<string, unknown> = {}

  if (contentType.includes("application/json")) {
    body = await req.json().catch(() => ({}))
  } else {
    const form = await req.formData().catch(() => null)
    if (form) body = Object.fromEntries(form.entries())
  }

  const pick = (...keys: string[]) => {
    for (const k of keys) {
      const v = body[k]
      if (typeof v === "string" && v) return v
    }
    return null
  }

  return {
    krAnswer: pick("kr-answer", "krAnswer"),
    krHash: pick("kr-hash", "krHash"),
    krHashKey: pick("kr-hash-key", "krHashKey"),
  }
}

/**
 * Verifies the signature and, when the payment is PAID and the amount matches,
 * marks the order as paid. Idempotent: browser return and IPN can both arrive.
 */
export async function processIzypayPayment({ krAnswer, krHash, krHashKey }: IzypayPayload): Promise<IzypayResult> {
  if (!krAnswer || !krHash) {
    return { ok: false, status: 400, error: "Faltan parámetros kr-answer o kr-hash" }
  }

  const izyConfig = getIzypayConfig()
  const key = getIzypayHashKey(krHashKey, izyConfig)
  if (!key) {
    console.error(`[IZYPAY] No hay clave configurada para kr-hash-key="${krHashKey}". Revisa IZYPAY_HMAC_KEY.`)
    return { ok: false, status: 500, error: "Pasarela no configurada correctamente" }
  }

  if (!verifyIzypaySignature(krAnswer, krHash, key)) {
    console.warn("[IZYPAY] Firma inválida detectada.")
    return { ok: false, status: 400, error: "Firma digital no válida" }
  }

  let answer: any
  try {
    answer = JSON.parse(krAnswer)
  } catch {
    return { ok: false, status: 400, error: "kr-answer no es JSON válido" }
  }

  const orderNumber = answer.orderDetails?.orderId || answer.orderId
  if (!orderNumber) {
    return { ok: false, status: 400, error: "Número de orden ausente en la respuesta" }
  }

  const supabaseAdmin = createAdminClient()
  const { data: existingOrder } = await supabaseAdmin
    .from("orders")
    .select("id, order_number, payment_status, status, total, notes")
    .eq("order_number", orderNumber)
    .single()

  if (!existingOrder) {
    console.error("[IZYPAY] Pedido no encontrado:", orderNumber)
    return { ok: false, status: 404, error: "Pedido no encontrado" }
  }

  const orderStatus = answer.orderStatus || answer.orderDetails?.orderStatus
  if (orderStatus !== "PAID") {
    return { ok: true, paid: false, orderId: existingOrder.id, orderNumber }
  }

  if (existingOrder.payment_status === "paid") {
    return { ok: true, paid: true, orderId: existingOrder.id, orderNumber, alreadyProcessed: true }
  }

  // Izypay amounts are in céntimos
  const transactionAmount = answer.orderDetails?.orderTotalAmount ?? answer.transactions?.[0]?.amount
  const expectedAmount = Math.round(Number(existingOrder.total) * 100)
  if (Number(transactionAmount) !== expectedAmount) {
    console.error(`[IZYPAY] Monto no coincide en ${orderNumber}: esperado ${expectedAmount}, recibido ${transactionAmount}`)
    return { ok: false, status: 400, error: "Monto de pago no coincide", orderId: existingOrder.id }
  }

  // The card reservation expired and the order was auto-cancelled (its stock went back on sale),
  // but the customer paid anyway. Keep the payment and flag it so the team checks stock by hand.
  const paidAfterCancel = existingOrder.status === "cancelled"
  const lateNote = "⚠ Pago con tarjeta recibido después de cancelarse por tiempo: el stock ya se había devuelto. Verifica disponibilidad antes de enviar."

  const { data: order } = await supabaseAdmin
    .from("orders")
    .update({
      payment_status: "paid",
      status: "processing",
      stripe_payment_intent_id: answer.transactions?.[0]?.uuid || null, // UUID de transacción Izypay
      ...(paidAfterCancel
        ? { notes: [existingOrder.notes, lateNote].filter(Boolean).join("\n") }
        : {}),
    })
    .eq("id", existingOrder.id)
    .eq("payment_status", "pending") // guards the browser-return / IPN race
    .select("id, order_number, total, shipping_full_name, shipping_phone")
    .maybeSingle()

  if (!order) {
    return { ok: true, paid: true, orderId: existingOrder.id, orderNumber, alreadyProcessed: true }
  }

  if (paidAfterCancel) {
    console.warn(`[IZYPAY] ${orderNumber} pagado después de su cancelación automática: revisar stock.`)
  }

  await logAuditAction({
    action: "UPDATE",
    entity_type: "ORDER",
    entity_id: order.id,
    details: paidAfterCancel
      ? `Pago: tarjeta confirmada por Izypay (S/ ${Number(order.total).toFixed(2)}) después de cancelarse por tiempo; revisar stock antes de enviar`
      : `Pago: tarjeta confirmada por Izypay (S/ ${Number(order.total).toFixed(2)})`,
  })

  const { data: orderItems } = await supabaseAdmin
    .from("order_items")
    .select("product_name, quantity")
    .eq("order_id", order.id)

  if (orderItems && order.shipping_phone) {
    sendWhatsAppConfirmation(
      {
        id: order.id,
        order_number: order.order_number,
        shipping_full_name: order.shipping_full_name,
        shipping_phone: order.shipping_phone,
        total: Number(order.total),
      },
      orderItems
    ).catch((e) => console.error("[IZYPAY] Error enviando confirmación WhatsApp:", e))
  }

  return { ok: true, paid: true, orderId: order.id, orderNumber: order.order_number }
}
