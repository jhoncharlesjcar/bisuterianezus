import { NextRequest, NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"
import { createAdminClient } from "@/lib/supabase/admin"
import { verifyOrderToken } from "@/lib/order-token"
import { checkRateLimit, getClientIp } from "@/lib/rate-limit"
import { logAuditAction } from "@/lib/audit-utils"

/**
 * The customer closed the card payment window without paying.
 * Cancels the pending card order so its stock goes back on sale right away
 * (the restock_on_order_cancel trigger returns the units). The cart stays in the browser,
 * so the customer can try again, which creates a fresh order.
 *
 * Only unpaid card orders can be cancelled this way. If Izypay confirms a payment later,
 * lib/izypay-payment.ts still records it and flags the order for a stock check.
 */
export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
    try {
        const rateLimitResult = await checkRateLimit(getClientIp(req), { maxRequests: 10, windowSeconds: 60 })
        if (!rateLimitResult.success) {
            return NextResponse.json({ error: "Demasiadas solicitudes" }, { status: 429 })
        }

        const { id } = await params
        const { token } = await req.json().catch(() => ({ token: null }))

        const supabase = await createClient()
        const { data: { user } } = await supabase.auth.getUser()

        const supabaseAdmin = createAdminClient()
        const { data: order } = await supabaseAdmin
            .from("orders")
            .select("id, user_id, status, payment_status, payment_method, notes")
            .eq("id", id)
            .maybeSingle()

        if (!order) {
            return NextResponse.json({ error: "Pedido no encontrado" }, { status: 404 })
        }

        const isOwner = !!user && order.user_id === user.id
        if (!isOwner && !verifyOrderToken(order.id, token)) {
            return NextResponse.json({ error: "No autorizado" }, { status: 403 })
        }

        if (order.payment_method !== "izypay" || order.status !== "pending" || order.payment_status !== "pending") {
            // Already paid, already cancelled, or not a card order: nothing to do
            return NextResponse.json({ cancelled: false })
        }

        const note = "Cancelado: el cliente cerró la ventana de pago con tarjeta sin pagar."
        const { data: updated, error } = await supabaseAdmin
            .from("orders")
            .update({
                status: "cancelled",
                notes: [order.notes, note].filter(Boolean).join("\n"),
            })
            .eq("id", order.id)
            .eq("status", "pending")
            .eq("payment_status", "pending")
            .select("id")
            .maybeSingle()

        if (error) {
            console.error("[ORDER_CANCEL] Error:", error.message)
            return NextResponse.json({ error: "No se pudo cancelar el pedido" }, { status: 500 })
        }

        if (updated) {
            await logAuditAction({
                action: "UPDATE",
                entity_type: "ORDER",
                entity_id: order.id,
                details: "Cancelación: el cliente cerró la ventana de pago con tarjeta sin pagar",
            })
        }

        return NextResponse.json({ cancelled: !!updated })
    } catch (error) {
        console.error("[ORDER_CANCEL] Error:", (error as Error).message)
        return NextResponse.json({ error: "Error interno del servidor" }, { status: 500 })
    }
}
