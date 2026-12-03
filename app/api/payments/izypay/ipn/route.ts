import { NextRequest, NextResponse } from "next/server"
import { processIzypayPayment, readIzypayPayload } from "@/lib/izypay-payment"

// IPN (server-to-server). Configure this URL in the Izypay Back Office so orders are
// marked as paid even when the customer closes the browser before the redirect.
export async function POST(req: NextRequest) {
  try {
    const result = await processIzypayPayment(await readIzypayPayload(req))

    if (!result.ok) {
      return new NextResponse(result.error, { status: result.status })
    }
    return new NextResponse(result.paid ? "OK" : "OK (no pagado)", { status: 200 })
  } catch (error) {
    console.error("[IZYPAY] Error procesando IPN:", error)
    return new NextResponse("Error interno", { status: 500 })
  }
}
