import { NextResponse, after } from "next/server"
import { z } from "zod"
import { createClient } from "@/lib/supabase/server"
import { hasAdminArea, getCurrentUser } from "@/lib/admin-utils"
import { createAdminClient } from "@/lib/supabase/admin"
import { logAuditAction } from "@/lib/audit-utils"
import { sendWhatsAppShippingUpdate } from "@/lib/whatsapp-server"
import { ORDER_STATUS_LABELS, adminOrderTransitions, canArchive, isOrderStatus } from "@/lib/order-status"

export const dynamic = "force-dynamic"

const MIGRATION_HINT = "Falta actualizar la base de datos: ejecuta la migración 20261206_order_fulfillment.sql en Supabase."
const missingColumn = (error: { code?: string } | null) => error?.code === "42703" || error?.code === "PGRST204"

async function requireAdminUser() {
    const supabase = await createClient()
    const user = await getCurrentUser(supabase)
    if (!user) return { error: NextResponse.json({ error: "No autorizado" }, { status: 401 }) }
    const isAdmin = await hasAdminArea(supabase, "orders")
    if (!isAdmin) return { error: NextResponse.json({ error: "Acceso denegado" }, { status: 403 }) }
    return { supabase, user }
}

const ORDER_SELECT = `
        *,
        items:order_items(
          id,
          product_name,
          product_image,
          quantity,
          unit_price,
          total_price
        )
      `

// GET - Listar pedidos. ?archived=1 lista los archivados.
export async function GET(request: Request) {
    try {
        const auth = await requireAdminUser()
        if (auth.error) return auth.error
        const { supabase } = auth

        const { searchParams } = new URL(request.url)
        const status = searchParams.get("status")
        const archived = searchParams.get("archived") === "1"
        const page = Math.max(1, parseInt(searchParams.get("page") || "1") || 1)
        const limit = Math.min(200, Math.max(1, parseInt(searchParams.get("limit") || "100") || 100))
        const offset = (page - 1) * limit

        const build = (withArchiveFilter: boolean) => {
            let query = supabase
                .from("orders")
                .select(ORDER_SELECT, { count: "exact" })
                .order("created_at", { ascending: false })
                .range(offset, offset + limit - 1)
            if (status && status !== "all") query = query.eq("status", status)
            if (withArchiveFilter) {
                query = archived ? query.not("archived_at", "is", null) : query.is("archived_at", null)
            }
            return query
        }

        let { data: orders, error, count } = await build(true)
        // Before the fulfillment migration there is no archive column: list everything
        if (missingColumn(error)) {
            if (archived) return NextResponse.json({ orders: [], total: 0, page, totalPages: 0, needsMigration: true })
            ;({ data: orders, error, count } = await build(false))
        }

        if (error) {
            console.error("[ADMIN_ORDERS] GET:", error.message)
            return NextResponse.json({ error: "No se pudieron cargar los pedidos" }, { status: 500 })
        }

        return NextResponse.json({
            orders,
            total: count,
            page,
            totalPages: Math.ceil((count || 0) / limit),
        })
    } catch (error) {
        console.error("Error fetching orders:", error)
        return NextResponse.json({ error: "Error interno" }, { status: 500 })
    }
}

const updateSchema = z.object({
    id: z.string().uuid("ID de pedido inválido"),
    status: z.string().optional(),
    tracking_number: z.preprocess(
        (v) => (typeof v === "string" ? v.trim() || null : v),
        z.string().max(100, "El número de seguimiento no puede exceder 100 caracteres").nullable()
    ).optional(),
    carrier: z.preprocess(
        (v) => (typeof v === "string" ? v.trim() || null : v),
        z.string().max(80, "El nombre de la empresa de envío es muy largo").nullable()
    ).optional(),
    notes: z.string().max(2000).optional(),
    notify: z.boolean().optional(),
})

// PUT - Cambiar estado (solo transiciones válidas), seguimiento y notas
export async function PUT(request: Request) {
    try {
        const auth = await requireAdminUser()
        if (auth.error) return auth.error
        const { user } = auth

        const parsed = updateSchema.safeParse(await request.json().catch(() => null))
        if (!parsed.success) {
            return NextResponse.json({ error: parsed.error.errors.map((e) => e.message).join(", ") }, { status: 400 })
        }
        const { id, status, tracking_number, carrier, notes, notify = true } = parsed.data

        const adminClient = createAdminClient()

        const { data: current, error: readError } = await adminClient
            .from("orders")
            .select("id, status, payment_method, payment_status, carrier, tracking_number")
            .eq("id", id)
            .maybeSingle()

        if (readError) return NextResponse.json({ error: "No se pudo consultar el pedido" }, { status: 500 })
        if (!current) {
            return NextResponse.json({ error: "Pedido no encontrado" }, { status: 404 })
        }

        if (status !== undefined) {
            if (!isOrderStatus(status)) {
                return NextResponse.json({ error: "Estado inválido" }, { status: 400 })
            }
            if (current.status !== status && !adminOrderTransitions(current).includes(status)) {
                const from = ORDER_STATUS_LABELS[current.status as keyof typeof ORDER_STATUS_LABELS] || current.status
                return NextResponse.json({
                    error: `No se puede pasar de "${from}" a "${ORDER_STATUS_LABELS[status]}".`,
                }, { status: 409 })
            }
        }

        const updateData: Record<string, unknown> = {}
        if (status && status !== current.status) updateData.status = status
        if (tracking_number !== undefined) updateData.tracking_number = tracking_number
        if (carrier !== undefined) updateData.carrier = carrier
        if (notes !== undefined) updateData.notes = notes

        if (Object.keys(updateData).length === 0) {
            return NextResponse.json({ error: "No hay cambios que guardar" }, { status: 400 })
        }

        const mutation = adminClient
            .from("orders")
            .update(updateData)
            .eq("id", id)
            .eq("status", current.status)
        const { data: order, error } = await (current.payment_status === null
            ? mutation.is("payment_status", null)
            : mutation.eq("payment_status", current.payment_status))
            .select()
            .maybeSingle()

        if (error) {
            console.error("[ORDERS_PUT] DB Error:", error.code, error.message)
            if (missingColumn(error)) return NextResponse.json({ error: MIGRATION_HINT }, { status: 500 })
            if (error.code === "23514") {
                return NextResponse.json({ error: "Ese cambio de estado no está permitido para este pedido." }, { status: 409 })
            }
            return NextResponse.json({ error: "Error al actualizar el pedido. Por favor intenta de nuevo." }, { status: 500 })
        }

        if (!order) {
            return NextResponse.json({ error: "El pedido cambió. Actualiza la lista y revisa su estado." }, { status: 409 })
        }

        // Shipping notice to the customer (the panel also offers a click-to-chat fallback)
        let notification: "sent" | "mock" | "failed" | "skipped" | null = null
        if (updateData.status === "shipped" && notify) {
            const result = await sendWhatsAppShippingUpdate(order)
            notification = result.mode === "mock" ? "mock" : result.mode === "skipped" ? "skipped" : result.success ? "sent" : "failed"
        }

        // Logged before answering so the order's history shows it as soon as the panel reloads it
        const ref = order.order_number || id.slice(0, 8)
        if (updateData.status) {
            await logAuditAction({
                action: "UPDATE",
                entity_type: "ORDER",
                entity_id: id,
                details: `Pedido ${ref}: ${current.status} → ${updateData.status}`,
                user_id: user.id,
            })
        }
        const trackingChanged =
            ("carrier" in updateData && (updateData.carrier ?? null) !== (current.carrier ?? null)) ||
            ("tracking_number" in updateData && (updateData.tracking_number ?? null) !== (current.tracking_number ?? null))
        if (trackingChanged && (order.carrier || order.tracking_number)) {
            await logAuditAction({
                action: "UPDATE",
                entity_type: "ORDER",
                entity_id: id,
                details: `Seguimiento: ${[order.carrier, order.tracking_number].filter(Boolean).join(" · ")}`,
                user_id: user.id,
            })
        }
        if (notification && notification !== "skipped") {
            const text = { sent: "enviado al cliente por WhatsApp", mock: "simulado (WhatsApp sin configurar)", failed: "no se pudo enviar por WhatsApp" }[notification]
            await logAuditAction({
                action: "UPDATE",
                entity_type: "ORDER",
                entity_id: id,
                details: `Aviso de envío: ${text}`,
            })
        }

        return NextResponse.json({ order, notification })
    } catch (error: any) {
        console.error("[ORDERS_PUT] Critical Error:", error?.message)
        return NextResponse.json({ error: "Error interno del servidor" }, { status: 500 })
    }
}

// DELETE - Archivar pedido (ya no se borran: se conserva el historial contable y de reclamos)
export async function DELETE(request: Request) {
    try {
        const auth = await requireAdminUser()
        if (auth.error) return auth.error
        const { user } = auth

        const { searchParams } = new URL(request.url)
        const id = searchParams.get("id")
        const restore = searchParams.get("restore") === "1"
        if (!id || !z.string().uuid().safeParse(id).success) {
            return NextResponse.json({ error: "ID de pedido inválido" }, { status: 400 })
        }

        const adminClient = createAdminClient()
        const { data: current, error: readError } = await adminClient
            .from("orders")
            .select("id, status, order_number")
            .eq("id", id)
            .maybeSingle()

        if (readError) return NextResponse.json({ error: "No se pudo consultar el pedido" }, { status: 500 })
        if (!current) {
            return NextResponse.json({ error: "Pedido no encontrado" }, { status: 404 })
        }
        if (!restore && !canArchive(current.status)) {
            return NextResponse.json({
                error: "Solo se archivan pedidos entregados o cancelados. Cancela el pedido primero si no va a continuar.",
            }, { status: 409 })
        }

        const { data: archived, error } = await adminClient
            .from("orders")
            .update({ archived_at: restore ? null : new Date().toISOString() })
            .eq("id", id)
            .eq("status", current.status)
            .select("id")
            .maybeSingle()

        if (error) {
            console.error("[ORDERS_DELETE]", error.code, error.message)
            if (missingColumn(error)) return NextResponse.json({ error: MIGRATION_HINT }, { status: 500 })
            return NextResponse.json({ error: "No se pudo archivar el pedido" }, { status: 500 })
        }

        if (!archived) {
            return NextResponse.json({ error: "El pedido cambió. Actualiza la lista y revisa su estado." }, { status: 409 })
        }
        after(async () => {
            await logAuditAction({
                action: restore ? "UPDATE" : "DELETE",
                entity_type: "ORDER",
                entity_id: id,
                details: `Pedido ${current.order_number || id.slice(0, 8)} ${restore ? "restaurado del archivo" : "archivado"}`,
                user_id: user.id,
            })
        })

        return NextResponse.json({ success: true })
    } catch (error) {
        console.error("Error archiving order:", error)
        return NextResponse.json({ error: "Error interno" }, { status: 500 })
    }
}
