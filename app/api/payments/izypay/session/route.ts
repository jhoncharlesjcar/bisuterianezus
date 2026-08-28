import { NextRequest, NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"
import { createAdminClient } from "@/lib/supabase/admin"
import { getIzypayConfig, getIzypayAuthHeader } from "@/lib/izypay"
import { checkRateLimit, getClientIp } from "@/lib/rate-limit"

export async function POST(req: NextRequest) {
  try {
    // Rate limit: 20 solicitudes por minuto por IP para prevenir abusos en pasarela
    const clientIp = getClientIp(req)
    const rateLimitResult = await checkRateLimit(clientIp, { maxRequests: 20, windowSeconds: 60 })
    if (!rateLimitResult.success) {
      return NextResponse.json(
        { error: "Demasiadas peticiones. Intenta de nuevo en unos momentos." },
        { status: 429 }
      )
    }

    const { orderId, token } = await req.json()
    if (!orderId) {
      return NextResponse.json({ error: "Falta el ID del pedido" }, { status: 400 })
    }

    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    // Usar cliente de administración para consultar la orden
    const supabaseAdmin = createAdminClient()
    const { data: order, error: dbError } = await supabaseAdmin
      .from("orders")
      .select("*")
      .eq("id", orderId)
      .single()

    if (dbError || !order) {
      console.error("Error fetching order for Izypay session:", dbError)
      return NextResponse.json({ error: "Pedido no encontrado" }, { status: 404 })
    }

    // AUTHORIZATION CHECK:
    // Only the order owner can initiate a session, OR a guest with a valid token
    const isOwner = user && order.user_id === user.id
    if (!isOwner) {
      const secret = process.env.NEXTAUTH_SECRET || ""
      const expectedToken = require("crypto").createHmac("sha256", secret).update(order.id).digest("hex").slice(0, 32)
      
      if (!token || token !== expectedToken) {
        return NextResponse.json({ error: "No autorizado para iniciar sesión de pago" }, { status: 403 })
      }
    }

    // Configuración de Izypay
    const izyConfig = getIzypayConfig()

    // Izypay requiere el monto total expresado en centavos (entero)
    // Ej. S/ 100.50 -> 10050. Usamos Math.round para evitar imprecisiones de coma flotante.
    const amountInCents = Math.round(Number(order.total) * 100)

    // Petición a la API REST v4 de Izypay para registrar intención de cobro y obtener FormToken
    const izyResponse = await fetch(`${izyConfig.apiUrl}/api/v4/Charge/CreatePayment`, {
      method: "POST",
      headers: {
        "Authorization": getIzypayAuthHeader(izyConfig),
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        amount: amountInCents,
        currency: "PEN",
        orderId: order.order_number,
        customer: {
          email: order.shipping_email || "guest@nezus.com",
          reference: order.user_id || "guest",
          billingDetails: {
            firstName: order.shipping_full_name,
            phoneNumber: order.shipping_phone || "",
            address: order.shipping_address_line1,
            city: order.shipping_city,
            state: order.shipping_state || "",
            country: "PE",
          },
        },
      }),
    })

    const izyData = await izyResponse.json()

    if (!izyResponse.ok || izyData.status !== "SUCCESS") {
      console.error("Izypay API Error:", izyData)
      return NextResponse.json(
        { error: izyData.answer?.errorMessage || "Error al inicializar la pasarela de pagos con Izypay" },
        { status: 502 }
      )
    }

    // Retornamos el FormToken y la clave pública necesaria para el pop-in en el cliente
    return NextResponse.json({
      formToken: izyData.answer.formToken,
      publicKey: izyConfig.publicKey,
      orderNumber: order.order_number,
    })

  } catch (error: any) {
    console.error("Internal error in Izypay session initialization:", error)
    return NextResponse.json(
      { error: "Error interno del servidor al procesar la sesión de Izypay" },
      { status: 500 }
    )
  }
}
