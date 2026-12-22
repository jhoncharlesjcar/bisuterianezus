/**
 * Order fulfillment rules shared by the admin API and the admin UI.
 *
 * pending → processing → shipped → delivered
 *    ↘︎ cancelled ↙︎ (only before shipping)
 *
 * Cancelling returns stock through a database trigger, so it is not allowed once the
 * goods have left; delivered and cancelled are final. Card payments move pending →
 * processing on their own (Izypay webhook) and unpaid ones expire to cancelled (pg_cron).
 */
export type OrderStatus = "pending" | "processing" | "shipped" | "delivered" | "cancelled"

export const ORDER_STATUS_LABELS: Record<OrderStatus, string> = {
    pending: "Pendiente",
    processing: "En proceso",
    shipped: "Enviado",
    delivered: "Entregado",
    cancelled: "Cancelado",
}

export const ORDER_TRANSITIONS: Record<OrderStatus, OrderStatus[]> = {
    pending: ["processing", "cancelled"],
    processing: ["shipped", "cancelled"],
    shipped: ["delivered"],
    delivered: [],
    cancelled: [],
}

export function isOrderStatus(value: unknown): value is OrderStatus {
    return typeof value === "string" && Object.hasOwn(ORDER_TRANSITIONS, value)
}

type OrderPayment = { status: string; payment_method?: string | null; payment_status?: string | null }

export function awaitingCardPayment(order: OrderPayment): boolean {
    return order.payment_method === "izypay" && order.payment_status !== "paid"
}

export function adminOrderTransitions(order: OrderPayment): OrderStatus[] {
    if (!isOrderStatus(order.status)) return []
    const next = ORDER_TRANSITIONS[order.status]
    return awaitingCardPayment(order) ? next.filter(status => status === "cancelled") : next
}

export function canTransition(from: string, to: string): boolean {
    if (from === to) return true
    return isOrderStatus(from) && isOrderStatus(to) && ORDER_TRANSITIONS[from].includes(to)
}

/** Only finished orders can be archived; active ones must stay in the working list. */
export function canArchive(status: string): boolean {
    return status === "delivered" || status === "cancelled"
}

/** Couriers commonly used in Peru; free text is accepted too. */
export const SHIPPING_CARRIERS = ["Olva Courier", "Shalom", "Serpost", "Urbano", "Delivery propio (Lima)"]

/** Customer-facing text for the shipping notice (WhatsApp API and click-to-chat). */
export function shippingMessage(order: {
    order_number?: string | null
    id: string
    shipping_full_name?: string | null
    carrier?: string | null
    tracking_number?: string | null
}): string {
    const ref = order.order_number || order.id.substring(0, 8)
    const name = (order.shipping_full_name || "").split(" ")[0]
    const lines = [
        `Hola${name ? ` ${name}` : ""}, tu pedido *${ref}* de Nezus Bisutería ya está en camino. ✨`,
    ]
    if (order.carrier) lines.push(`Empresa de envío: ${order.carrier}`)
    if (order.tracking_number) lines.push(`Número de seguimiento: *${order.tracking_number}*`)
    lines.push("Si tienes cualquier duda, responde a este mensaje.")
    return lines.join("\n")
}
