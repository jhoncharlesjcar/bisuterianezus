"use client"

import { Suspense, useEffect, useState } from "react"
import { useSearchParams } from "next/navigation"
import Link from "next/link"
import { motion } from "framer-motion"
import { CheckCircle2, Package, MessageCircle, ArrowRight, Loader2 } from "lucide-react"
import { Header } from "@/components/layout/header"
import { Button } from "@/components/ui/button"
import { SiWhatsapp } from "@icons-pack/react-simple-icons"
import { useCart } from "@/lib/cart-context"
import { formatPrice } from "@/lib/utils"
import { useBusinessWhatsApp } from "@/hooks/use-site-config"

function ConfirmacionContent() {
    const searchParams = useSearchParams()
    const orderUuid = searchParams.get("id")
    const accessToken = searchParams.get("token")
    const orderId = searchParams.get("order") || "—"
    const { clearCart, isInitialized } = useCart()
    const businessPhone = useBusinessWhatsApp()

    const [order, setOrder] = useState<any>(null)
    const [loading, setLoading] = useState(true)

    const isCard = order?.payment_method === "izypay"
    const cardPaid = isCard && order.payment_status === "paid"
    useEffect(() => {
        if (!isInitialized || !cardPaid || !orderUuid || order.id !== orderUuid) return
        try {
            if (sessionStorage.getItem("nezus-card-order") !== orderUuid) return
            sessionStorage.removeItem("nezus-card-order")
            clearCart()
        } catch { /* Preserve the bag if this tab cannot identify its checkout. */ }
    }, [isInitialized, cardPaid, order, orderUuid, clearCart])

    useEffect(() => {
        const lookup = orderUuid || (orderId !== "—" ? orderId : null)
        if (!lookup) {
            setLoading(false)
            return
        }
        const query = accessToken ? `?token=${encodeURIComponent(accessToken)}` : ""
        fetch(`/api/orders/${encodeURIComponent(lookup)}${query}`)
            .then(res => res.json())
            .then(data => {
                if (!data.error) {
                    setOrder(data)
                }
                setLoading(false)
            })
            .catch(err => {
                console.error("Error loading order:", err)
                setLoading(false)
            })
    }, [orderUuid, orderId, accessToken])

    const getWhatsAppLink = () => {
        if (!order) {
            return `https://wa.me/${businessPhone}?text=${encodeURIComponent(`Hola, acabo de realizar un pedido (Orden: ${order?.order_number || orderId}). Adjunto mi constancia de pago.`)}`
        }

        const itemsText = order.items
            ?.map((item: any) => `• ${item.product_name} x${item.quantity} (${formatPrice(item.unit_price)})`)
            .join("\n")

        if (isCard) {
            return `https://wa.me/${businessPhone}?text=${encodeURIComponent(`Hola Nezus, quisiera consultar mi pedido ${order.order_number} con pago por tarjeta.`)}`
        }
        const paymentText = order.payment_method === 'contraentrega' 
            ? 'Contra Entrega (Efectivo/Yape al recibir)' 
            : order.payment_method === 'yape_plin' 
            ? 'Yape/Plin' 
            : 'Transferencia Bancaria'

        const message = `¡Hola Nezus! Acabo de realizar un pedido en la web:\n\n*Nº de Orden:* ${order.order_number}\n*Cliente:* ${order.shipping_full_name}\n*Celular:* ${order.shipping_phone}\n*Dirección:* ${order.shipping_address_line1}, ${order.shipping_city}\n*Método de Pago:* ${paymentText}\n\n*Detalle del Pedido:*\n${itemsText}${order.gift_wrap ? `\n\n*Empaque de regalo:* Sí${order.gift_message ? ` — tarjeta: "${order.gift_message}"` : ""}` : ""}\n\n*Total:* ${formatPrice(order.total)}\n\nAdjunto mi comprobante / coordino la entrega.`

        return `https://wa.me/${businessPhone}?text=${encodeURIComponent(message)}`
    }

    if (loading || !order) {
        return (
            <main className="min-h-screen grid place-items-center px-6 text-center">
                {loading ? <p role="status">Consultando tu pedido…</p> : (
                    <div role="alert">
                        <p>No pudimos consultar tu pedido. Si ya pagaste, contáctanos antes de volver a comprar.</p>
                        <Link href="/tienda" className="mt-6 inline-block underline">Volver a la tienda</Link>
                    </div>
                )}
            </main>
        )
    }

    return (
        <main className="min-h-screen bg-[#FAFAFA] text-black">
            <Header variant="solid" />

            <div className="container mx-auto px-4 py-24 md:py-32 max-w-2xl">
                <motion.div
                    initial={{ opacity: 0, y: 30 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.8, ease: "easeOut" }}
                    className="text-center"
                >
                    {/* Success Icon */}
                    <motion.div
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        transition={{ delay: 0.3, type: "spring", stiffness: 200, damping: 15 }}
                        className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-black mb-8"
                    >
                        <CheckCircle2 className="w-10 h-10 text-white" strokeWidth={1.5} />
                    </motion.div>

                    <h1 className="text-4xl md:text-5xl font-serif font-light mb-4 tracking-tight">
                        {isCard && !cardPaid ? "Estado de tu pedido" : "¡Gracias por tu compra!"}
                    </h1>
                    <p className="text-black/60 text-lg font-light mb-2">
                        Tu pedido ha sido registrado exitosamente.
                    </p>
                    {isCard && !cardPaid && (
                        <p className="text-xs text-black/60 mb-2">
                            No tenemos un pago confirmado para este pedido. Si ves un cargo, contáctanos antes de volver a pagar.
                        </p>
                    )}

                    {(order || orderId !== "—") && (
                        <p className="text-xs uppercase tracking-widest text-black/60 font-medium mb-12">
                            Nº de orden: <span className="text-black">{order?.order_number || orderId}</span>
                        </p>
                    )}

                    {/* Order Details Mini-Card */}
                    {order && (
                        <motion.div
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            className="bg-white border border-black/5 p-6 text-left mb-12 space-y-4 shadow-2xs"
                        >
                            <h3 className="text-xs font-bold uppercase tracking-widest text-black/80 border-b border-black/5 pb-2">
                                Resumen del Envío
                            </h3>
                            <div className="grid grid-cols-2 gap-4 text-xs font-light">
                                <div>
                                    <p className="text-black/60 uppercase tracking-wider text-[9px] mb-0.5">Destinatario</p>
                                    <p className="font-medium text-black">{order.shipping_full_name}</p>
                                </div>
                                <div>
                                    <p className="text-black/60 uppercase tracking-wider text-[9px] mb-0.5">Celular</p>
                                    <p className="font-medium text-black">{order.shipping_phone}</p>
                                </div>
                                <div className="col-span-2">
                                    <p className="text-black/60 uppercase tracking-wider text-[9px] mb-0.5">Dirección de Entrega</p>
                                    <p className="font-medium text-black">{order.shipping_address_line1}, {order.shipping_city}</p>
                                </div>
                                {/* Same link works later as the order-status page: show tracking once shipped */}
                                {(order.status === "shipped" || order.status === "delivered") && (order.tracking_number || order.carrier) && (
                                    <div className="col-span-2">
                                        <p className="text-black/60 uppercase tracking-wider text-[9px] mb-0.5">
                                            {order.status === "delivered" ? "Entregado · seguimiento" : "En camino · seguimiento"}
                                        </p>
                                        <p className="font-medium text-black">
                                            {order.carrier}{order.carrier && order.tracking_number ? " · " : ""}
                                            {order.tracking_number && <span className="font-mono select-all">{order.tracking_number}</span>}
                                        </p>
                                    </div>
                                )}
                            </div>
                        </motion.div>
                    )}

                    {/* Steps */}
                    <div className="grid sm:grid-cols-3 gap-8 my-16 text-left">
                        {[
                            {
                                icon: CheckCircle2,
                                title: "Pedido Recibido",
                                desc: "Hemos registrado tu orden y estamos procesándola.",
                            },
                            {
                                icon: MessageCircle,
                                title: isCard ? (cardPaid ? "Pago confirmado" : "Pago sin confirmar") : "Envía tu Constancia",
                                desc: isCard ? "La validación de tu tarjeta es automática." : "Envíanos la captura de tu pago por WhatsApp para validar tu envío.",
                            },
                            {
                                icon: Package,
                                title: "Preparación y Envío",
                                desc: "Prepararemos tu pedido con cariño y te notificaremos al despachar.",
                            },
                        ].map((step, i) => (
                            <motion.div
                                key={i}
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: 0.5 + i * 0.2, duration: 0.6 }}
                                className="p-6 bg-white border border-black/5"
                            >
                                <step.icon className="w-6 h-6 text-black mb-4" strokeWidth={1} />
                                <h3 className="text-sm font-medium uppercase tracking-widest mb-2">
                                    {step.title}
                                </h3>
                                <p className="text-sm text-black/60 font-light leading-relaxed">
                                    {step.desc}
                                </p>
                            </motion.div>
                        ))}
                    </div>

                    {/* CTAs */}
                    <div className="flex flex-col sm:flex-row gap-4 justify-center">
                        <a
                            href={getWhatsAppLink()}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="w-full sm:w-auto"
                        >
                            <Button className="bg-[#25D366] hover:bg-[#20BD5A] text-white rounded-none h-14 px-8 uppercase tracking-widest text-[10px] font-medium w-full">
                                <SiWhatsapp className="w-4 h-4 mr-3" />
                                {isCard ? "Consultar pedido" : "Enviar Constancia"}
                            </Button>
                        </a>

                        <Button asChild variant="outline" className="rounded-none h-14 px-8 uppercase tracking-widest text-[10px] font-medium border-black/20 hover:border-black hover:bg-transparent group">
                            <Link href="/tienda">
                                Seguir Comprando
                                <ArrowRight className="w-4 h-4 ml-3 transition-transform group-hover:translate-x-1" strokeWidth={1.5} />
                            </Link>
                        </Button>
                    </div>
                </motion.div>
            </div>
        </main>
    )
}

export default function PedidoConfirmadoPage() {
    return (
        <Suspense fallback={
            <main className="min-h-screen flex items-center justify-center bg-[#FAFAFA]">
                <Loader2 className="h-8 w-8 animate-spin text-black/60" strokeWidth={1} />
            </main>
        }>
            <ConfirmacionContent />
        </Suspense>
    )
}
