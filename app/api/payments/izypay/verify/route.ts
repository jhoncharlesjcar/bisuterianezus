import { NextRequest, NextResponse } from "next/server"
import { processIzypayPayment, readIzypayPayload } from "@/lib/izypay-payment"
import { signOrderToken } from "@/lib/order-token"

// Browser return: Izypay's embedded form POSTs here (kr-post-url-success) and the
// customer's browser follows our redirect, so we answer with a 303 to a real page.
export async function POST(req: NextRequest) {
  try {
    const result = await processIzypayPayment(await readIzypayPayload(req))

    if (!result.ok) {
      if (!result.orderId) {
        return NextResponse.json({ error: result.error }, { status: result.status })
      }
      return NextResponse.redirect(
        new URL(`/checkout?payment=failed`, req.url),
        303
      )
    }

    const params = new URLSearchParams({
      id: result.orderId,
      token: signOrderToken(result.orderId),
      payment: result.paid ? "paid" : "pending",
    })
    return NextResponse.redirect(new URL(`/pedido-confirmado?${params}`, req.url), 303)
  } catch (error) {
    console.error("[IZYPAY] Error en verificación de retorno:", error)
    return NextResponse.json({ error: "Error interno al verificar el pago" }, { status: 500 })
  }
}
