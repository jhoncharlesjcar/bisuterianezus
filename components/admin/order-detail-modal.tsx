"use client"

import { useState, useEffect } from "react"
import { X, Package, MapPin, Phone, Mail, MessageCircle, Calendar, Hash, CreditCard, ShoppingCart } from "lucide-react"
import { Button } from "@/components/ui/button"
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select"
import { getAdminContactLink } from "@/lib/whatsapp"
import { cn } from "@/lib/utils"
import type { Order } from "@/lib/types"

interface OrderDetailModalProps {
    order: Order | null
    isOpen: boolean
    onClose: () => void
    onStatusChange: (orderId: string, status: string) => Promise<void>
}

const statusOptions = [
    { value: "pending", label: "Pendiente", class: "admin-badge-warning" },
    { value: "processing", label: "En Proceso", class: "admin-badge-gold" },
    { value: "shipped", label: "Enviado", class: "admin-badge-info" },
    { value: "delivered", label: "Entregado", class: "admin-badge-success" },
    { value: "cancelled", label: "Cancelado", class: "admin-badge-error" },
]

export function OrderDetailModal({ order, isOpen, onClose, onStatusChange }: OrderDetailModalProps) {
    const [localStatus, setLocalStatus] = useState<string>(order?.status || "pending")
    const [isUpdating, setIsUpdating] = useState(false)

    useEffect(() => {
        if (order) setLocalStatus(order.status)
    }, [order])

    if (!isOpen || !order) return null

    const currentStatus = statusOptions.find(s => s.value === order.status) || statusOptions[0]

    const handleSave = async () => {
        setIsUpdating(true)
        try {
            await onStatusChange(order.id, localStatus)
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

    return (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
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
                                <h2 className="text-xl font-serif font-light text-black uppercase tracking-tight">Pedido <span className="font-bold">#{order.id.substring(0, 8)}</span></h2>
                                <span className={cn("admin-badge text-[9px]", currentStatus.class)}>{currentStatus.label}</span>
                            </div>
                            <p className="text-[9px] text-black/40 uppercase tracking-[0.3em] font-bold flex items-center gap-2 mt-1">
                                <Calendar className="h-3 w-3" /> {new Date(order.created_at).toLocaleString("es-PE")}
                            </p>
                        </div>
                    </div>
                    <Button variant="ghost" size="icon" onClick={onClose} className="h-10 w-10 rounded-none hover:bg-black/5 text-black/40 hover:text-black transition-colors">
                        <X className="h-5 w-5" />
                    </Button>
                </div>

                <div className="flex-1 overflow-y-auto p-8 space-y-8 custom-scrollbar">
                    {/* Quick Management */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                        <div className="bg-[#F9FAFB] border border-black/5 p-8 rounded-none space-y-6">
                            <p className="text-[9px] uppercase tracking-[0.2em] text-black/40 font-bold">Gestión de Estado</p>
                            <div className="flex gap-3">
                                <Select
                                    value={localStatus}
                                    onValueChange={setLocalStatus}
                                >
                                    <SelectTrigger className="admin-input h-12 border-black/10 bg-white hover:border-black transition-colors flex-1">
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent className="bg-white border-black/10 text-black">
                                        {statusOptions.map((status) => (
                                            <SelectItem key={status.value} value={status.value} className="focus:bg-black focus:text-white uppercase text-[10px] font-bold tracking-widest">
                                                {status.label}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                                <Button 
                                    onClick={handleSave} 
                                    disabled={isUpdating || localStatus === order.status}
                                    className="admin-btn-primary h-12 px-6"
                                >
                                    {isUpdating ? "..." : "Actualizar"}
                                </Button>
                            </div>
                        </div>

                        <div className="bg-[#F9FAFB] border border-black/5 p-8 rounded-none space-y-6 flex flex-col justify-center">
                            <p className="text-[9px] uppercase tracking-[0.2em] text-black/40 font-bold">Atención Directa</p>
                            {order.shipping_phone ? (
                                <Button onClick={handleWhatsApp} className="admin-btn-primary w-full h-12 gap-3">
                                    <MessageCircle className="h-4 w-4" /> Contactar vía WhatsApp
                                </Button>
                            ) : (
                                <div className="text-[10px] text-black/40 uppercase tracking-widest italic font-bold">No se proporcionó número.</div>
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
                                    <span className="text-sm text-black/40 font-bold uppercase tracking-widest">{order.shipping_phone || "N/A"}</span>
                                </div>
                                <div className="flex items-center gap-4">
                                    <div className="h-10 w-10 bg-black/5 flex items-center justify-center border border-black/5">
                                        <Mail className="h-4 w-4 text-black/20" />
                                    </div>
                                    <span className="text-[10px] text-black/40 font-bold uppercase tracking-widest">Usuario Registrado</span>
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
                                        <span className="text-[10px] text-black/40 uppercase tracking-[0.2em] font-bold mt-1">{order.shipping_city}, {order.shipping_country}</span>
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
                                                        <p className="text-[9px] text-black/40 uppercase tracking-widest font-bold">{item.quantity} Unidad(es)</p>
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="p-5 text-right">
                                                <p className="text-[10px] text-black/40 font-bold uppercase tracking-widest">S/ {item.unit_price.toFixed(2)}</p>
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
                            <div className="flex justify-between text-[10px] text-black/40 uppercase font-bold tracking-widest">
                                <span>Subtotal</span>
                                <span>S/ {order.subtotal?.toFixed(2) || order.total.toFixed(2)}</span>
                            </div>
                            {order.shipping_cost > 0 && (
                                <div className="flex justify-between text-[10px] text-black/40 uppercase font-bold tracking-widest">
                                    <span>Envío</span>
                                    <span>S/ {order.shipping_cost.toFixed(2)}</span>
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
                                <span className="text-[10px] uppercase tracking-[0.4em] font-bold text-black/40">Total</span>
                                <span className="text-3xl font-serif font-light text-black tracking-tighter">S/ {order.total.toFixed(2)}</span>
                            </div>
                        </div>
                    </div>

                    {/* Notes */}
                    {order.notes && (
                        <div className="bg-black/5 border border-black/5 rounded-none p-8">
                            <p className="text-[9px] font-bold uppercase tracking-[0.3em] text-black/40 mb-3">Notas del Cliente:</p>
                            <p className="text-sm text-black leading-relaxed italic font-light">"{order.notes}"</p>
                        </div>
                    )}
                </div>

                <div className="p-8 border-t border-black/5 bg-[#F9FAFB]">
                    <Button variant="ghost" onClick={onClose} className="w-full h-12 uppercase tracking-[0.3em] text-[10px] font-bold text-black/40 hover:text-black hover:bg-black/5 transition-all">
                        Cerrar Detalles
                    </Button>
                </div>
            </div>
        </div>
    )
}
