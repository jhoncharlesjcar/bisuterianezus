import { NextRequest, NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"
import { createAdminClient } from "@/lib/supabase/admin"
import { isUserAdmin } from "@/lib/admin-utils"
import crypto from "crypto"

function generateReceiptPDF(order: any, items: any[]): Buffer {
  const lines: string[] = []
  
  lines.push("BT")
  lines.push("/F1 16 Tf")
  lines.push("50 800 Td")
  lines.push("(NEZUS BISUTERIA) Tj")
  
  lines.push("/F1 12 Tf")
  lines.push("0 -30 Td")
  lines.push("(COMPROBANTE DE COMPRA / TICKET DE PEDIDO) Tj")
  
  lines.push("0 -40 Td")
  lines.push(`(Ticket: ${order.order_number}) Tj`)
  
  lines.push("0 -25 Td")
  const dateStr = order.created_at ? new Date(order.created_at).toLocaleDateString('es-PE') : new Date().toLocaleDateString('es-PE')
  lines.push(`(Fecha: ${dateStr}) Tj`)
  
  lines.push("0 -25 Td")
  const safeName = (order.shipping_full_name || "").replace(/[\(\)]/g, "")
  lines.push(`(Cliente: ${safeName}) Tj`)
  
  lines.push("0 -20 Td")
  const safePhone = (order.shipping_phone || "").replace(/[\(\)]/g, "")
  lines.push(`(Telefono: ${safePhone}) Tj`)
  
  lines.push("0 -20 Td")
  const safeAddress = (order.shipping_address_line1 || "").replace(/[\(\)]/g, "")
  lines.push(`(Direccion: ${safeAddress}) Tj`)
  
  lines.push("0 -20 Td")
  const locationText = `${order.shipping_state || ""} / ${order.shipping_city || ""} / UBIGEO: ${order.shipping_postal_code || ""}`
  const safeLocation = locationText.replace(/[\(\)]/g, "")
  lines.push(`(Ubicacion: ${safeLocation}) Tj`)

  lines.push("0 -40 Td")
  lines.push("(PRODUCTOS:) Tj")

  let currentYOffset = -25
  items.forEach((item: any, index: number) => {
    const itemLabel = `${index + 1}. ${item.product_name} x${item.quantity} - S/ ${(Number(item.unit_price) * item.quantity).toFixed(2)}`
    const safeItemLabel = itemLabel.replace(/[\(\)]/g, "")
    lines.push(`0 ${currentYOffset} Td`)
    lines.push(`(${safeItemLabel}) Tj`)
    currentYOffset = -20
  })

  // Summary
  lines.push(`0 -40 Td`)
  lines.push(`(Subtotal: S/ ${Number(order.subtotal).toFixed(2)}) Tj`)
  if (Number(order.discount_amount) > 0) {
    lines.push(`0 -20 Td`)
    lines.push(`(Descuento: -S/ ${Number(order.discount_amount).toFixed(2)}) Tj`)
  }
  lines.push(`0 -20 Td`)
  lines.push(`(Envio: S/ ${Number(order.shipping_cost).toFixed(2)}) Tj`)
  lines.push(`0 -25 Td`)
  lines.push("/F1 14 Tf")
  lines.push(`(TOTAL PAGADO: S/ ${Number(order.total).toFixed(2)}) Tj`)
  
  lines.push("ET")

  const streamContent = lines.join("\n")
  const streamLength = Buffer.byteLength(streamContent, "utf-8")

  const pdfParts = [
    `%PDF-1.4`,
    `1 0 obj`,
    `<< /Type /Catalog /Pages 2 0 R >>`,
    `endobj`,
    `2 0 obj`,
    `<< /Type /Pages /Kids [3 0 R] /Count 1 >>`,
    `endobj`,
    `3 0 obj`,
    `<< /Type /Page /Parent 2 0 R /Resources << /Font << /F1 << /Type /Font /Subtype /Type1 /BaseFont /Helvetica >> >> >> /MediaBox [0 0 595.275 841.889] /Contents 4 0 R >>`,
    `endobj`,
    `4 0 obj`,
    `<< /Length ${streamLength} >>`,
    `stream`,
    streamContent,
    `endstream`,
    `endobj`,
    `xref`,
    `0 5`,
    `0000000000 65535 f`,
    `0000000009 00000 n`,
    `0000000058 00000 n`,
    `0000000115 00000 n`,
    `0000000281 00000 n`,
    `trailer`,
    `<< /Size 5 /Root 1 0 R >>`,
    `startxref`,
    `530`,
    `%%EOF`
  ]

  return Buffer.from(pdfParts.join("\n"), "utf-8")
}

/**
 * Generates a signed token for guest order receipt access.
 * Token = HMAC-SHA256(orderId, NEXTAUTH_SECRET).slice(0, 32)
 */
function generateReceiptToken(orderId: string): string {
  const secret = process.env.NEXTAUTH_SECRET || ""
  return crypto.createHmac("sha256", secret).update(orderId).digest("hex").slice(0, 32)
}

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params

    // SECURITY: Require authentication or valid guest token
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    const supabaseAdmin = createAdminClient()

    // Only allow lookup by UUID, NOT by predictable order_number
    const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i
    if (!uuidRegex.test(id)) {
      return NextResponse.json({ error: "ID de pedido inválido" }, { status: 400 })
    }

    // Retrieve order
    const { data: order, error: orderError } = await supabaseAdmin
      .from("orders")
      .select("*")
      .eq("id", id)
      .single()

    if (orderError || !order) {
      return NextResponse.json({ error: "Pedido no encontrado" }, { status: 404 })
    }

    // AUTHORIZATION CHECK:
    // 1. Order owner can access their own receipt
    // 2. Admin can access any receipt
    // 3. Guest orders require a valid signed token in query params
    const isOwner = user && order.user_id === user.id
    const isAdmin = user ? await isUserAdmin(supabase) : false
    
    if (!isOwner && !isAdmin) {
      // Check for guest token
      const token = req.nextUrl.searchParams.get("token")
      const expectedToken = generateReceiptToken(order.id)
      
      if (!token || token !== expectedToken) {
        return NextResponse.json({ error: "No autorizado para acceder a este comprobante" }, { status: 403 })
      }
    }

    // Retrieve order items
    const { data: items, error: itemsError } = await supabaseAdmin
      .from("order_items")
      .select("*")
      .eq("order_id", order.id)

    if (itemsError) {
      console.error("[RECEIPT_PDF_GET] Error fetching order items:", itemsError.message)
    }

    // Generate PDF Buffer
    const pdfBuffer = generateReceiptPDF(order, items || [])

    // Return the response as PDF content with PRIVATE caching
    return new NextResponse(new Uint8Array(pdfBuffer), {
      status: 200,
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `inline; filename="comprobante-${order.order_number}.pdf"`,
        "Cache-Control": "private, no-store",
      },
    })
  } catch (error) {
    console.error("[RECEIPT_PDF_GET] Error generating receipt PDF:", (error as Error).message)
    return NextResponse.json({ error: "Error interno al generar comprobante" }, { status: 500 })
  }
}
