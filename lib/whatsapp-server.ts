import { getSiteUrl } from "@/lib/catalog-server"
import "server-only"
import { signOrderToken } from "@/lib/order-token"
import { shippingMessage } from "@/lib/order-status"

/**
 * Tells the customer their order shipped, with carrier and tracking number.
 * Business-initiated texts only reach the customer inside WhatsApp's 24-hour window
 * (otherwise Meta requires an approved template), so the admin panel also offers a
 * click-to-chat link with the same message. Without credentials it runs as a mock.
 */
export async function sendWhatsAppShippingUpdate(order: {
    id: string
    order_number?: string | null
    shipping_full_name?: string | null
    shipping_phone?: string | null
    carrier?: string | null
    tracking_number?: string | null
}): Promise<{ success: boolean; mode: "mock" | "live" | "skipped"; error?: unknown }> {
    const token = process.env.WHATSAPP_ACCESS_TOKEN
    const phoneId = process.env.WHATSAPP_PHONE_NUMBER_ID

    let to = (order.shipping_phone || "").replace(/\D/g, "")
    if (!to) return { success: false, mode: "skipped", error: "Pedido sin teléfono" }
    if (to.length === 9) to = "51" + to

    if (!token || !phoneId) {
        console.warn(`[WHATSAPP] Aviso de envío en modo simulación para ${order.order_number || order.id}`)
        return { success: true, mode: "mock" }
    }

    try {
        const response = await fetch(`https://graph.facebook.com/v18.0/${phoneId}/messages`, {
            method: "POST",
            headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
            body: JSON.stringify({
                messaging_product: "whatsapp",
                recipient_type: "individual",
                to,
                type: "text",
                text: { body: shippingMessage({ ...order, id: order.id }) },
            }),
        })
        const data = await response.json().catch(() => ({}))
        if (!response.ok) {
            console.error("[WHATSAPP] Error de Meta API en aviso de envío:", data)
            return { success: false, mode: "live", error: data }
        }
        return { success: true, mode: "live" }
    } catch (error) {
        console.error("[WHATSAPP] Excepción en aviso de envío:", error)
        return { success: false, mode: "live", error: (error as Error).message }
    }
}

/**
 * Envía una confirmación de pedido automatizada utilizando WhatsApp Business Cloud API.
 * Si las credenciales no están presentes en variables de entorno, realiza un mock y registra
 * los detalles en consola para no bloquear el flujo de desarrollo.
 */
export async function sendWhatsAppConfirmation(order: {
    order_number: string
    shipping_full_name: string
    shipping_phone: string
    total: number
    id: string
}, items: Array<{ product_name: string; quantity: number }>) {
    const token = process.env.WHATSAPP_ACCESS_TOKEN
    const phoneId = process.env.WHATSAPP_PHONE_NUMBER_ID
    // Real public address (Studio domain or the deployment), never localhost in production
    const baseUrl = await getSiteUrl()
    
    // Clean and format recipient phone (e.g. prefix with 51 if it's 9 digits in Peru)
    let recipientPhone = order.shipping_phone.replace(/\D/g, "")
    if (recipientPhone.length === 9) {
        recipientPhone = "51" + recipientPhone
    }

    const itemsText = items.map(item => `${item.product_name} x${item.quantity}`).join(", ")
    const receiptUrl = `${baseUrl}/api/orders/${order.id}/receipt?token=${signOrderToken(order.id)}`

    console.log(`[WHATSAPP] Intentando enviar comprobante a ${recipientPhone} para orden ${order.order_number}`)
    console.log(`[WHATSAPP] Resumen: S/ ${order.total.toFixed(2)} | Items: ${itemsText}`)
    console.log(`[WHATSAPP] Enlace del comprobante PDF: ${receiptUrl}`)

    if (!token || !phoneId) {
        console.warn("[WHATSAPP] Credenciales de WhatsApp Business API faltantes en variables de entorno. Ejecutando en modo de simulación (MOCK).")
        return {
            success: true,
            mode: "mock",
            message: "Simulado correctamente en entorno de desarrollo."
        }
    }

    try {
        // Enviar mensaje con el resumen y el comprobante PDF adjunto
        const response = await fetch(`https://graph.facebook.com/v18.0/${phoneId}/messages`, {
            method: "POST",
            headers: {
                "Authorization": `Bearer ${token}`,
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                messaging_product: "whatsapp",
                recipient_type: "individual",
                to: recipientPhone,
                type: "document",
                document: {
                    link: receiptUrl,
                    filename: `comprobante-${order.order_number}.pdf`,
                    caption: `🛍️ *Nezus Bisutería - Confirmación de Compra*\n\nHola ${order.shipping_full_name},\n\nTu pedido *${order.order_number}* ha sido procesado con éxito.\n\n*Productos:* ${itemsText}\n*Total:* S/ ${order.total.toFixed(2)}\n\nAdjuntamos tu comprobante de pago PDF en este mensaje. ¡Gracias por confiar en Nezus! ✨`
                }
            })
        })

        const data = await response.json()

        if (!response.ok) {
            console.error("[WHATSAPP] Error de Meta API al enviar mensaje:", data)
            return {
                success: false,
                error: data,
                mode: "live"
            }
        }

        console.log("[WHATSAPP] Mensaje enviado exitosamente vía WhatsApp Business API:", data)
        return {
            success: true,
            data,
            mode: "live"
        }
    } catch (error) {
        console.error("[WHATSAPP] Excepción al enviar mensaje a la API de WhatsApp:", error)
        return {
            success: false,
            error: (error as Error).message,
            mode: "live"
        }
    }
}

