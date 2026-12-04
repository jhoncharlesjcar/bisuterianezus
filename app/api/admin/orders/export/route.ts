import { NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"
import { requireAdmin } from "@/lib/admin-utils"

export const dynamic = "force-dynamic"

const STATUS_LABELS: Record<string, string> = {
    pending: "Pendiente",
    processing: "En proceso",
    shipped: "Enviado",
    delivered: "Entregado",
    cancelled: "Cancelado",
}

const PAYMENT_STATUS_LABELS: Record<string, string> = {
    pending: "Pendiente",
    paid: "Pagado",
    failed: "Fallido",
    refunded: "Reembolsado",
}

/** Quotes a CSV cell and neutralises spreadsheet formula injection (=, +, -, @ at the start). */
function csvCell(value: unknown): string {
    let text = value === null || value === undefined ? "" : String(value)
    if (/^[=+\-@\t\r]/.test(text)) text = `'${text}`
    return `"${text.replace(/"/g, '""')}"`
}

function limaDateTime(iso: string): string {
    return new Date(iso).toLocaleString("es-PE", { timeZone: "America/Lima", hour12: false })
}

// GET - Descarga todos los pedidos como CSV (para contabilidad y seguimiento)
export async function GET() {
    const supabase = await createClient()
    const { error: authError } = await requireAdmin(supabase, "orders")
    if (authError) {
        return NextResponse.json({ error: authError.message }, { status: authError.status })
    }

    const { data: orders, error } = await supabase
        .from("orders")
        .select(`
            order_number, created_at, status, payment_method, payment_status,
            shipping_full_name, shipping_email, shipping_phone,
            shipping_address_line1, shipping_city, shipping_state,
            subtotal, discount_amount, shipping_cost, total, coupon_code, tracking_number,
            items:order_items(product_name, quantity, unit_price)
        `)
        .order("created_at", { ascending: false })

    if (error) {
        console.error("[ORDERS_EXPORT] Error:", error.message)
        return NextResponse.json({ error: "No se pudieron exportar los pedidos" }, { status: 500 })
    }

    const header = [
        "Pedido", "Fecha (Lima)", "Estado", "Método de pago", "Estado de pago",
        "Cliente", "Email", "Teléfono", "Dirección", "Ciudad / Distrito", "Región",
        "Productos", "Subtotal (S/)", "Descuento (S/)", "Envío (S/)", "Total (S/)", "Cupón", "Tracking",
    ]

    const rows = (orders || []).map((o: any) => [
        o.order_number,
        o.created_at ? limaDateTime(o.created_at) : "",
        STATUS_LABELS[o.status] || o.status,
        o.payment_method,
        PAYMENT_STATUS_LABELS[o.payment_status] || o.payment_status,
        o.shipping_full_name,
        o.shipping_email,
        o.shipping_phone,
        o.shipping_address_line1,
        o.shipping_city,
        o.shipping_state,
        (o.items || []).map((i: any) => `${i.product_name} x${i.quantity} @ ${Number(i.unit_price).toFixed(2)}`).join(" | "),
        Number(o.subtotal || 0).toFixed(2),
        Number(o.discount_amount || 0).toFixed(2),
        Number(o.shipping_cost || 0).toFixed(2),
        Number(o.total || 0).toFixed(2),
        o.coupon_code,
        o.tracking_number,
    ])

    // BOM so Excel opens accents correctly; ";" is the list separator Excel expects in es-PE
    const csv = "﻿" + [header, ...rows].map((r) => r.map(csvCell).join(";")).join("\r\n")
    const stamp = new Date().toLocaleDateString("en-CA", { timeZone: "America/Lima" })

    return new NextResponse(csv, {
        headers: {
            "Content-Type": "text/csv; charset=utf-8",
            "Content-Disposition": `attachment; filename="pedidos-nezus-${stamp}.csv"`,
            "Cache-Control": "no-store",
        },
    })
}
