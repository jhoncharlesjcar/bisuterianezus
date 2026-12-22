"use client"

import { useState, useEffect } from "react"
import { X, Package, MapPin, Phone, Mail, MessageCircle, Calendar, Hash, CreditCard, ShoppingCart, Truck } from "lucide-react"
import { Button } from "@/components/ui/button"
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select"
import { getAdminContactLink, getWhatsAppLink } from "@/lib/whatsapp"
import { cn } from "@/lib/utils"
import type { Order } from "@/lib/types"
import { ORDER_STATUS_LABELS, adminOrderTransitions, awaitingCardPayment, SHIPPING_CARRIERS, shippingMessage } from "@/lib/order-status"
import { useConfirm } from "@/components/admin/confirm-dialog"
import { OrderHistory } from "@/components/admin/order-history"

export interface OrderUpdate {
    status?: string
    tracking_number?: string | null
    carrier?: string | null
    notify?: boolean
}

interface OrderDetailModalProps {
    order: Order | null
    isOpen: boolean
    onClose: () => void
    /** Resolves to true when saved; the modal keeps the inputs on failure */
    onUpdate: (orderId: string, update: OrderUpdate) => Promise<boolean>
}

const statusOptions = [
    { value: "pending", label: "Pendiente", class: "admin-badge-warning" },
    { value: "processing", label: "En Proceso", class: "admin-badge-gold" },
    { value: "shipped", label: "Enviado", class: "admin-badge-info" },
    { value: "delivered", label: "Entregado", class: "admin-badge-success" },
    { value: "cancelled", label: "Cancelado", class: "admin-badge-error" },
]

const STATUS_HINTS: Record<string, string> = {
    cancelled: "Al cancelar, el stock vuelve a estar disponible. No se puede deshacer.",
    shipped: "Indica la empresa y el número de seguimiento para que el cliente pueda rastrearlo.",
    delivered: "Estado final: el pedido queda cerrado.",
}

export function OrderDetailModal({ order, isOpen, onClose, onUpdate }: OrderDetailModalProps) {
    const [confirm, confirmDialog] = useConfirm()
    const [localStatus, setLocalStatus] = useState<string>(order?.status || "pending")
    const [carrier, setCarrier] = useState(order?.carrier || "")
    const [tracking, setTracking] = useState(order?.tracking_number || "")
    const [notify, setNotify] = useState(true)
    const [isUpdating, setIsUpdating] = useState(false)

    useEffect(() => {
        if (order) {
            setLocalStatus(order.status)
            setCarrier(order.carrier || "")
            setTracking(order.tracking_number || "")
        }
    }, [order])

    if (!isOpen || !order) return null

    const currentStatus = statusOptions.find(s => s.value === order.status) || statusOptions[0]
    const nextStatuses = adminOrderTransitions(order)
    const isFinal = nextStatuses.length === 0
    const showShipping = localStatus === "shipped" || order.status === "shipped"
    const trackingChanged = (carrier || "") !== (order.carrier || "") || (tracking || "") !== (order.tracking_number || "")
    const canSave = localStatus !== order.status || (showShipping && trackingChanged)

    const handleSave = async () => {
        if (localStatus === "cancelled" && !(await confirm({ title: "¿Cancelar este pedido?", description: "El stock volverá a estar disponible. No se puede deshacer.", confirmLabel: "Cancelar pedido", cancelLabel: "Volver", tone: "danger" }))) return
        setIsUpdating(true)
        try {
            const update: OrderUpdate = {}
            if (localStatus !== order.status) update.status = localStatus
            if (showShipping) {
                update.carrier = carrier.trim() || null
                update.tracking_number = tracking.trim() || null
                update.notify = notify
            }
            await onUpdate(order.id, update)
        } finally {
            setIsUpdating(false)
        }
    }

    const handleWhatsApp = () => {
        if (order.shipping_phone) {
            const link = getAdminContactLink(order.shipping_phone, {
                id: order.id,
                customer_name: order.shipping_full_name || "",
                status: order.status,
            })
            window.open(link, "_blank")
        }
    }

    // Same text as the automatic notice, for when the WhatsApp API cannot deliver it
    const shippingChatLink = order.shipping_phone && order.status === "shipped"
        ? getWhatsAppLink(order.shipping_phone, shippingMessage(order))
        : null

    return (
        <div role="dialog" aria-modal="true" aria-labelledby="order-detail-title" className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={onClose} />
            
            <div className="relative w-full max-w-3xl bg-white border border-black/5 rounded-none shadow-2xl overflow-hidden admin-animate-in max-h-[95vh] flex flex-col">
                {/* Header */}
                <div className="p-8 border-b border-black/5 flex items-center justify-between bg-[#F9FAFB]">
                    <div className="flex items-center gap-5">
                        <div className="h-12 w-12 bg-black flex items-center justify-center">
                            <ShoppingCart className="h-6 w-6 text-white" strokeWidth={1.5} />
                        </div>
                        <div>
                            <div className="flex items-center gap-3">
                                <h2 id="order-detail-title" className="text-xl font-serif font-light text-black uppercase tracking-tight">Pedido <span className="font-bold">#{order.order_number || order.id.substring(0, 8)}</span></h2>
                                <span className={cn("admin-badge text-[9px]", currentStatus.class)}>{currentStatus.label}</span>
                            </div>
                            <p className="text-[9px] text-black/60 uppercase tracking-[0.3em] font-bold flex items-center gap-2 mt-1">
                                <Calendar className="h-3 w-3" /> {new Date(order.created_at).toLocaleString("es-PE")}
                            </p>
                        </div>
                    </div>
                    <Button variant="ghost" size="icon" onClick={onClose} aria-label="Cerrar" className="h-10 w-10 rounded-none hover:bg-black/5 text-black/60 hover:text-black transition-colors">
                        <X className="h-5 w-5" />
                    </Button>
                </div>

                <div className="flex-1 overflow-y-auto p-8 space-y-8 custom-scrollbar">
                    {/* Quick Management */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                        <div className="bg-[#F9FAFB] border border-black/5 p-8 rounded-none space-y-6">
                            <p className="text-[9px] uppercase tracking-[0.2em] text-black/60 font-bold">Gestión de Estado</p>
                            {isFinal ? (
                                <p className="text-[11px] text-black/60">
                                    Pedido {currentStatus.label.toLowerCase()}: es un estado final.
                                    {order.status === "delivered" && order.delivered_at && ` Entregado el ${new Date(order.delivered_at).toLocaleDateString("es-PE")}.`}
                                </p>
                            ) : (
                                <div className="space-y-2">
                                    <label htmlFor="order-next-status" className="sr-only">Nuevo estado</label>
                                    {awaitingCardPayment(order) && (
                                        <p className="text-sm text-black/70">Pago con tarjeta sin confirmar. Espera la confirmación de Izipay antes de preparar el envío.</p>
                                    )}
                                    <Select value={localStatus} onValueChange={setLocalStatus}>
                                        <SelectTrigger id="order-next-status" className="admin-input h-12 border-black/10 bg-white hover:border-black transition-colors">
                                            <SelectValue />
                                        </SelectTrigger>
                                        <SelectContent className="bg-white border-black/10 text-black z-200">
                                            <SelectItem value={order.status} className="focus:bg-black focus:text-white uppercase text-[10px] font-bold tracking-widest">
                                                {currentStatus.label} (actual)
                                            </SelectItem>
                                            {nextStatuses.map((value) => (
                                                <SelectItem key={value} value={value} className="focus:bg-black focus:text-white uppercase text-[10px] font-bold tracking-widest">
                                                    → {ORDER_STATUS_LABELS[value]}
                                                </SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                    {STATUS_HINTS[localStatus] && localStatus !== order.status && (
                                        <p className="text-[10px] text-black/60">{STATUS_HINTS[localStatus]}</p>
                                    )}
                                </div>
                            )}

                            {showShipping && (
                                <div className="space-y-3 pt-2 border-t border-black/5">
                                    <div className="space-y-1">
                                        <label htmlFor="order-carrier" className="text-[9px] uppercase tracking-[0.2em] text-black/60 font-bold">Empresa de envío</label>
                                        <input
                                            id="order-carrier"
                                            list="order-carrier-options"
                                            value={carrier}
                                            onChange={(e) => setCarrier(e.target.value)}
                                            maxLength={80}
                                            className="admin-input h-11 text-sm"
                                            placeholder="Olva Courier, Shalom…"
                                        />
                                        <datalist id="order-carrier-options">
                                            {SHIPPING_CARRIERS.map((c) => <option key={c} value={c} />)}
                                        </datalist>
                                    </div>
                                    <div className="space-y-1">
                                        <label htmlFor="order-tracking" className="text-[9px] uppercase tracking-[0.2em] text-black/60 font-bold">Número de seguimiento</label>
                                        <input
                                            id="order-tracking"
                                            value={tracking}
                                            onChange={(e) => setTracking(e.target.value)}
                                            maxLength={100}
                                            className="admin-input h-11 text-sm font-mono"
                                            placeholder="Opcional en delivery propio"
                                        />
                                    </div>
                                    {localStatus === "shipped" && order.status !== "shipped" && (
                                        <label className="flex items-center gap-2 text-[11px] text-black/70">
                                            <input type="checkbox" checked={notify} onChange={(e) => setNotify(e.target.checked)} className="accent-black" />
                                            Avisar al cliente por WhatsApp
                                        </label>
                                    )}
                                </div>
                            )}

                            {(!isFinal || showShipping) && (
                                <Button
                                    onClick={handleSave}
                                    disabled={isUpdating || !canSave}
                                    className="admin-btn-primary h-12 px-6 w-full"
                                >
                                    {isUpdating ? "Guardando…" : localStatus !== order.status ? `Pasar a ${ORDER_STATUS_LABELS[localStatus as keyof typeof ORDER_STATUS_LABELS] || localStatus}` : "Guardar seguimiento"}
                                </Button>
                            )}
                        </div>

                        <div className="bg-[#F9FAFB] border border-black/5 p-8 rounded-none space-y-6 flex flex-col justify-center">
                            <p className="text-[9px] uppercase tracking-[0.2em] text-black/60 font-bold">Atención Directa</p>
                            {order.shipping_phone ? (
                                <>
                                    <Button onClick={handleWhatsApp} className="admin-btn-primary w-full h-12 gap-3">
                                        <MessageCircle className="h-4 w-4" /> Contactar vía WhatsApp
                                    </Button>
                                    {shippingChatLink && (
                                        <a
                                            href={shippingChatLink}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="w-full h-12 inline-flex items-center justify-center gap-3 border border-black text-black text-[10px] uppercase tracking-[0.2em] font-bold hover:bg-black hover:text-white transition-colors"
                                        >
                                            <Truck className="h-4 w-4" /> Enviar seguimiento por WhatsApp
                                        </a>
                                    )}
                                </>
                            ) : (
                                <div className="text-[10px] text-black/60 uppercase tracking-widest italic font-bold">No se proporcionó número.</div>
                            )}
                        </div>
                    </div>

                    {/* Customer & Shipping Info */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
                        <div className="space-y-6">
                            <h3 className="text-[10px] font-bold uppercase tracking-[0.3em] text-black/60 border-l-2 border-black pl-4">Datos del Cliente</h3>
                            <div className="space-y-4 px-1">
                                <div className="flex items-center gap-4">
                                    <div className="h-10 w-10 bg-black/5 flex items-center justify-center border border-black/5">
                                        <Package className="h-4 w-4 text-black/20" />
                                    </div>
                                    <span className="text-sm text-black font-bold uppercase">{order.shipping_full_name || "Nombre no disponible"}</span>
                                </div>
                                <div className="flex items-center gap-4">
                                    <div className="h-10 w-10 bg-black/5 flex items-center justify-center border border-black/5">
                                        <Phone className="h-4 w-4 text-black/20" />
                                    </div>
                                    <span className="text-sm text-black/60 font-bold uppercase tracking-widest">{order.shipping_phone || "N/A"}</span>
                                </div>
                                <div className="flex items-center gap-4">
                                    <div className="h-10 w-10 bg-black/5 flex items-center justify-center border border-black/5">
                                        <Mail className="h-4 w-4 text-black/20" />
                                    </div>
                                    <span className="text-[10px] text-black/60 font-bold uppercase tracking-widest">Usuario Registrado</span>
                                </div>
                            </div>
                        </div>

                        <div className="space-y-6">
                            <h3 className="text-[10px] font-bold uppercase tracking-[0.3em] text-black/60 border-l-2 border-black pl-4">Logística de Envío</h3>
                            <div className="space-y-4 px-1">
                                <div className="flex items-start gap-4">
                                    <div className="h-10 w-10 bg-black/5 flex items-center justify-center border border-black/5 mt-0.5">
                                        <MapPin className="h-4 w-4 text-black/20" />
                                    </div>
                                    <div className="flex flex-col">
                                        <span className="text-sm text-black font-bold uppercase">{order.shipping_address_line1}</span>
                                        <span className="text-[10px] text-black/60 uppercase tracking-[0.2em] font-bold mt-1">{order.shipping_city}, {order.shipping_country}</span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Order Items */}
                    <div className="space-y-6">
                        <h3 className="text-[10px] font-bold uppercase tracking-[0.3em] text-black/60 border-l-2 border-black pl-4">Artículos del Pedido</h3>
                        <div className="bg-white border border-black/5 rounded-none overflow-hidden shadow-sm">
                            <table className="w-full">
                                <tbody className="divide-y divide-black/5">
                                    {order.items?.map((item) => (
                                        <tr key={item.id} className="admin-table-row">
                                            <td className="p-5">
                                                <div className="flex items-center gap-5">
                                                    <div className="h-14 w-14 bg-black/5 border border-black/5 rounded-none overflow-hidden">
                                                        {item.product_image && <img src={item.product_image} className="h-full w-full object-cover" />}
                                                    </div>
                                                    <div>
                                                        <p className="text-sm font-bold text-black uppercase tracking-tight">{item.product_name}</p>
                                                        <p className="text-[9px] text-black/60 uppercase tracking-widest font-bold">{item.quantity} Unidad(es)</p>
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="p-5 text-right">
                                                <p className="text-[10px] text-black/60 font-bold uppercase tracking-widest">S/ {item.unit_price.toFixed(2)}</p>
                                                <p className="text-sm font-bold text-black mt-1">S/ {item.total_price.toFixed(2)}</p>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>

                    {/* Summary */}
                    <div className="flex justify-end">
                        <div className="w-full max-w-xs space-y-4 bg-[#F9FAFB] border border-black/5 p-8 rounded-none shadow-sm">
                            <div className="flex justify-between text-[10px] text-black/60 uppercase font-bold tracking-widest">
                                <span>Subtotal</span>
                                <span>S/ {order.subtotal?.toFixed(2) || order.total.toFixed(2)}</span>
                            </div>
                            {order.shipping_cost > 0 && (
                                <div className="flex justify-between text-[10px] text-black/60 uppercase font-bold tracking-widest">
                                    <span>Envío</span>
                                    <span>S/ {order.shipping_cost.toFixed(2)}</span>
                                </div>
                            )}
                            {order.gift_wrap && Number(order.gift_wrap_price) > 0 && (
                                <div className="flex justify-between text-[10px] text-black/60 uppercase font-bold tracking-widest">
                                    <span>Empaque de regalo</span>
                                    <span>S/ {Number(order.gift_wrap_price).toFixed(2)}</span>
                                </div>
                            )}
                            {order.discount_amount > 0 && (
                                <div className="flex justify-between text-[10px] text-emerald-700 uppercase font-bold tracking-widest">
                                    <span>Descuento</span>
                                    <span>-S/ {order.discount_amount.toFixed(2)}</span>
                                </div>
                            )}
                            <div className="h-[1px] bg-black/5 my-2" />
                            <div className="flex justify-between items-center">
                                <span className="text-[10px] uppercase tracking-[0.4em] font-bold text-black/60">Total</span>
                                <span className="text-3xl font-serif font-light text-black tracking-tighter">S/ {order.total.toFixed(2)}</span>
                            </div>
                        </div>
                    </div>

                    {/* Gift wrap */}
                    {order.gift_wrap && (
                        <div className="border border-black/10 rounded-none p-8">
                            <p className="text-[9px] font-bold uppercase tracking-[0.3em] text-black/60 mb-3">Empaque de regalo</p>
                            {order.gift_message ? (
                                <>
                                    <p className="text-[10px] text-black/60 mb-1">Mensaje para la tarjeta:</p>
                                    <p className="text-sm text-black leading-relaxed whitespace-pre-line">{order.gift_message}</p>
                                </>
                            ) : (
                                <p className="text-sm text-black/70">Sin mensaje para la tarjeta.</p>
                            )}
                        </div>
                    )}

                    {/* Notes */}
                    {order.notes && (
                        <div className="bg-black/5 border border-black/5 rounded-none p-8">
                            <p className="text-[9px] font-bold uppercase tracking-[0.3em] text-black/60 mb-3">Notas del pedido</p>
                            <p className="text-sm text-black leading-relaxed whitespace-pre-line">{order.notes}</p>
                        </div>
                    )}

                    <OrderHistory
                        orderId={order.id}
                        refreshKey={[order.status, order.carrier, order.tracking_number, order.archived_at].join("|")}
                    />
                </div>

                <div className="p-8 border-t border-black/5 bg-[#F9FAFB]">
                    <Button variant="ghost" onClick={onClose} className="w-full h-12 uppercase tracking-[0.3em] text-[10px] font-bold text-black/60 hover:text-black hover:bg-black/5 transition-all">
                        Cerrar Detalles
                    </Button>
                </div>
            </div>
            {confirmDialog}
        </div>
    )
}
