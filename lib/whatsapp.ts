/**
 * Utilidades para integración con WhatsApp
 */

const BUSINESS_PHONE = "51935128673" // Número de WhatsApp del negocio

/**
 * Genera un link de WhatsApp para web
 */
export function getWhatsAppLink(phone: string, message: string): string {
    const cleanPhone = phone.replace(/\D/g, "")
    const encodedMessage = encodeURIComponent(message)
    return `https://wa.me/${cleanPhone}?text=${encodedMessage}`
}

/**
 * Genera link para contactar al negocio
 */
export function getBusinessWhatsAppLink(message: string): string {
    return getWhatsAppLink(BUSINESS_PHONE, message)
}

/**
 * Genera mensaje de confirmación de pedido
 */
export function getOrderConfirmationMessage(order: {
    id: string
    customer_name?: string
    total: number
    items?: Array<{ product_name: string; quantity: number }>
}): string {
    const itemsList = order.items
        ?.map(i => `• ${i.product_name} x${i.quantity}`)
        .join("\n") || ""

    return `🛍️ *Nezus Bisutería - Confirmación de Pedido*

Hola ${order.customer_name || ""},

Tu pedido #${order.id.substring(0, 8)} ha sido confirmado.

*Productos:*
${itemsList}

*Total:* S/ ${order.total.toFixed(2)}

Gracias por tu compra. ¡Pronto recibirás actualizaciones sobre el envío!

---
Nezus Bisutería ✨`
}

/**
 * Genera mensaje de envío de pedido
 */
export function getOrderShippedMessage(order: {
    id: string
    customer_name?: string
    tracking_number?: string
}): string {
    return `📦 *Nezus Bisutería - Pedido Enviado*

Hola ${order.customer_name || ""},

Tu pedido #${order.id.substring(0, 8)} ha sido enviado.

${order.tracking_number ? `*Número de seguimiento:* ${order.tracking_number}` : ""}

Recibirás tu paquete en los próximos días.

¿Tienes alguna pregunta? Responde a este mensaje.

---
Nezus Bisutería ✨`
}

/**
 * Genera mensaje para contactar cliente sobre su pedido
 */
export function getContactCustomerMessage(order: {
    id: string
    customer_name?: string
    status: string
}): string {
    const statusText: Record<string, string> = {
        pending: "pendiente",
        confirmed: "confirmado",
        preparing: "en preparación",
        shipped: "enviado",
        delivered: "entregado",
        cancelled: "cancelado",
    }

    return `Hola ${order.customer_name || ""}, 

Te contactamos de *Nezus Bisutería* sobre tu pedido #${order.id.substring(0, 8)} (${statusText[order.status] || order.status}).

`
}

/**
 * Genera link para que admin contacte al cliente
 */
export function getAdminContactLink(
    customerPhone: string,
    order: { id: string; customer_name?: string; status: string }
): string {
    const message = getContactCustomerMessage(order)
    return getWhatsAppLink(customerPhone, message)
}

/**
 * Abre WhatsApp en una nueva ventana
 */
export function openWhatsApp(phone: string, message: string): void {
    const link = getWhatsAppLink(phone, message)
    window.open(link, "_blank", "noopener,noreferrer")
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
    const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || "http://localhost:3000"
    
    // Clean and format recipient phone (e.g. prefix with 51 if it's 9 digits in Peru)
    let recipientPhone = order.shipping_phone.replace(/\D/g, "")
    if (recipientPhone.length === 9) {
        recipientPhone = "51" + recipientPhone
    }

    const itemsText = items.map(item => `${item.product_name} x${item.quantity}`).join(", ")
    const receiptUrl = `${baseUrl}/api/orders/${order.id}/receipt`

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

