/**
 * Order history for the admin panel: what happened to an order, who did it and when.
 * Built from the order itself (received, shipped, delivered, archived) and from its entries
 * in site_audit_logs (status changes, tracking, payment, internal notes). Pure, so the API
 * and the tests share it.
 */
import type { Order } from "@/lib/types"
import { ORDER_STATUS_LABELS, isOrderStatus } from "@/lib/order-status"

export const ORDER_NOTE_MAX = 1000

export const PAYMENT_METHOD_LABELS: Record<string, string> = {
    izypay: "Tarjeta",
    yape_plin: "Yape / Plin",
    transferencia: "Transferencia",
    whatsapp: "WhatsApp",
    contraentrega: "Contra entrega",
}

/** A site_audit_logs row of this order, with the name of whoever acted ("Sistema" if no one) */
export interface OrderLogEntry {
    id: string
    action: string
    details: string | null
    user_name: string
    created_at: string
}

export type TimelineKind = "created" | "status" | "payment" | "shipping" | "archive" | "note" | "event"

export interface TimelineItem {
    id: string
    at: string
    kind: TimelineKind
    title: string
    detail?: string
    author?: string
}

const statusLabel = (s: string) => (isOrderStatus(s) ? ORDER_STATUS_LABELS[s] : s)

/** Turns one audit entry into a readable line */
export function describeOrderLog(log: Pick<OrderLogEntry, "action" | "details">): Pick<TimelineItem, "kind" | "title" | "detail"> {
    const details = (log.details ?? "").trim()

    if (log.action === "NOTE") return { kind: "note", title: "Nota interna", detail: details }

    // "Pedido NZ-123: pending → processing"
    const change = details.match(/:\s*([a-z_]+)\s*→\s*([a-z_]+)\s*$/)
    if (change) {
        return { kind: "status", title: `${statusLabel(change[1])} → ${statusLabel(change[2])}` }
    }
    if (/restaurado del archivo/i.test(details)) return { kind: "archive", title: "Restaurado del archivo" }
    if (/archivado/i.test(details)) return { kind: "archive", title: "Archivado" }

    const prefixed = details.match(/^(Seguimiento|Pago|Aviso de envío|Cancelación)\s*:\s*([\s\S]*)$/)
    if (prefixed) {
        const kind: TimelineKind = prefixed[1] === "Pago" ? "payment" : prefixed[1] === "Cancelación" ? "status" : "shipping"
        return { kind, title: prefixed[1], detail: prefixed[2].trim() || undefined }
    }
    return { kind: "event", title: details || "Cambio en el pedido" }
}

type TimelineOrder = Pick<Order, "id" | "created_at" | "payment_method" | "total"> &
    Partial<Pick<Order, "shipped_at" | "delivered_at" | "archived_at">>

/**
 * Oldest first. The order's own dates fill in what the log does not have (orders from
 * before the log existed): "Enviado" from shipped_at only if no logged change to shipped.
 */
export function buildOrderTimeline(order: TimelineOrder, logs: OrderLogEntry[]): TimelineItem[] {
    const method = order.payment_method ? PAYMENT_METHOD_LABELS[order.payment_method] ?? order.payment_method : null
    const items: TimelineItem[] = [
        {
            id: `${order.id}:created`,
            at: order.created_at,
            kind: "created",
            title: "Pedido recibido",
            detail: [method, `S/ ${Number(order.total).toFixed(2)}`].filter(Boolean).join(" · "),
            author: "Cliente",
        },
    ]

    const described = logs.map((log) => ({ log, ...describeOrderLog(log) }))
    const loggedTo = (status: string) =>
        described.some((d) => d.kind === "status" && d.title.endsWith(`→ ${statusLabel(status)}`))

    if (order.shipped_at && !loggedTo("shipped")) {
        items.push({ id: `${order.id}:shipped`, at: order.shipped_at, kind: "status", title: "Enviado" })
    }
    if (order.delivered_at && !loggedTo("delivered")) {
        items.push({ id: `${order.id}:delivered`, at: order.delivered_at, kind: "status", title: "Entregado" })
    }
    if (order.archived_at && !described.some((d) => d.kind === "archive" && d.title === "Archivado")) {
        items.push({ id: `${order.id}:archived`, at: order.archived_at, kind: "archive", title: "Archivado" })
    }

    for (const d of described) {
        items.push({ id: d.log.id, at: d.log.created_at, kind: d.kind, title: d.title, detail: d.detail, author: d.log.user_name })
    }

    return items.sort((a, b) => new Date(a.at).getTime() - new Date(b.at).getTime() || (a.kind === "created" ? -1 : b.kind === "created" ? 1 : 0))
}

/** Checks an internal note typed in the panel */
export function cleanOrderNote(raw: unknown): { note: string } | { error: string } {
    const note = String(raw ?? "")
        .replace(/\r\n/g, "\n")
        .replace(/[^\S\n]+/g, " ")
        .replace(/\n{3,}/g, "\n\n")
        .trim()
    if (!note) return { error: "Escribe la nota antes de guardarla." }
    if (note.length > ORDER_NOTE_MAX) return { error: `La nota no puede pasar de ${ORDER_NOTE_MAX} caracteres.` }
    return { note }
}
