"use client"

import { useEffect, useRef, useState } from "react"
import { Search, ShoppingCart, Calendar, Eye, Archive, ArchiveRestore, Package, AlertCircle, Filter, Truck } from "lucide-react"
import { Button } from "@/components/ui/button"
import { OrderDetailModal, type OrderUpdate } from "@/components/admin/order-detail-modal"
import { canArchive } from "@/lib/order-status"
import { toast } from "sonner"
import { cn } from "@/lib/utils"
import type { Order } from "@/lib/types"
import { Badge } from "@/components/ui/badge"
import { useConfirm } from "@/components/admin/confirm-dialog"

const statusOptions = [
    { value: "all", label: "Todos", class: "admin-badge-info" },
    { value: "pending", label: "Pendiente", class: "admin-badge-warning" },
    { value: "processing", label: "En Proceso", class: "admin-badge-gold" },
    { value: "shipped", label: "Enviado", class: "admin-badge-info" },
    { value: "delivered", label: "Entregado", class: "admin-badge-success" },
    { value: "cancelled", label: "Cancelado", class: "admin-badge-error" },
]

async function errorFrom(res: Response, fallback: string) {
    const data = await res.json().catch(() => ({}))
    return data.error || fallback
}

export default function AdminOrders() {
    const [confirm, confirmDialog] = useConfirm()
    const [orders, setOrders] = useState<Order[]>([])
    const [loading, setLoading] = useState(true)
    const [selectedOrder, setSelectedOrder] = useState<Order | null>(null)
    const [isModalOpen, setIsModalOpen] = useState(false)
    const [searchQuery, setSearchQuery] = useState("")
    const [statusFilter, setStatusFilter] = useState("all")
    const [showArchived, setShowArchived] = useState(false)
    const showArchivedRef = useRef(false)
    showArchivedRef.current = showArchived

    useEffect(() => {
        setLoading(true)
        fetchOrders()
    }, [showArchived])

    useEffect(() => {
        let cancelled = false
        const setupRealtime = async () => {
            const { createClient } = await import("@/lib/supabase/client")
            if (cancelled) return () => {}
            const supabase = createClient()

            // One channel per mount: the client is shared, and reusing a name returns the
            // channel that is still subscribed (remount, React dev mode), which then throws
            const channel = supabase
                .channel(`admin-orders-${Math.random().toString(36).slice(2)}`)
                .on(
                    'postgres_changes',
                    { event: 'INSERT', schema: 'public', table: 'orders' },
                    (payload) => {
                        toast.success(`¡Nuevo pedido recibido! Orden #${payload.new.order_number}`)
                        fetchOrders()
                    }
                )
                .on(
                    'postgres_changes',
                    { event: 'UPDATE', schema: 'public', table: 'orders' },
                    (payload) => {
                        fetchOrders()
                    }
                )
                .subscribe()

            return () => {
                supabase.removeChannel(channel)
            }
        }
        
        const cleanup = setupRealtime()
        return () => {
            cancelled = true
            cleanup.then(fn => fn())
        }
    }, [])

    const fetchOrders = async () => {
        try {
            const res = await fetch(`/api/admin/orders${showArchivedRef.current ? "?archived=1" : ""}`)
            if (res.ok) {
                const data = await res.json()
                setOrders(data.orders || [])
                if (data.needsMigration) toast.error("Para archivar pedidos ejecuta la migración 20261206_order_fulfillment.sql en Supabase.")
            } else {
                toast.error(await errorFrom(res, "No se pudieron cargar los pedidos"))
            }
        } catch (error) {
            console.error("Error fetching orders:", error)
        } finally {
            setLoading(false)
        }
    }

    const handleUpdate = async (orderId: string, update: OrderUpdate): Promise<boolean> => {
        try {
            const res = await fetch("/api/admin/orders", {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ id: orderId, ...update }),
            })

            if (!res.ok) {
                toast.error(await errorFrom(res, "No se pudo actualizar el pedido"))
                return false
            }
            const { order: saved, notification } = await res.json()
            setOrders((prev) => prev.map((o) => (o.id === orderId ? { ...o, ...saved } : o)))
            setSelectedOrder((prev) => (prev?.id === orderId ? { ...prev, ...saved } : prev))

            if (update.status === "shipped") {
                if (notification === "sent") toast.success("Pedido enviado. Avisamos al cliente por WhatsApp.")
                else if (notification === "mock") toast.success("Pedido enviado. WhatsApp no está configurado: usa \"Enviar seguimiento por WhatsApp\".")
                else if (notification === "failed") toast.warning("Pedido enviado, pero WhatsApp no entregó el aviso. Usa \"Enviar seguimiento por WhatsApp\".")
                else toast.success("Pedido marcado como enviado")
            } else {
                toast.success(update.status ? "Estado actualizado" : "Seguimiento guardado")
            }
            return true
        } catch {
            toast.error("Error de conexión")
            return false
        }
    }

    const handleArchive = async (order: Order, restore = false) => {
        if (!restore && !(await confirm({ title: `¿Archivar el pedido #${order.order_number || order.id.substring(0, 8)}?`, description: 'Dejará de verse en la lista, pero se conserva y puedes restaurarlo desde "Archivados".', confirmLabel: "Archivar pedido" }))) return

        try {
            const res = await fetch(`/api/admin/orders?id=${order.id}${restore ? "&restore=1" : ""}`, { method: "DELETE" })
            if (res.ok) {
                setOrders((prev) => prev.filter((o) => o.id !== order.id))
                toast.success(restore ? "Pedido restaurado" : "Pedido archivado")
            } else {
                toast.error(await errorFrom(res, restore ? "No se pudo restaurar" : "No se pudo archivar"))
            }
        } catch {
            toast.error("Error de conexión")
        }
    }

    const filteredOrders = orders.filter(order => {
        const matchesSearch = 
            order.shipping_full_name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
            order.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
            order.order_number?.toString().includes(searchQuery)
        
        const matchesStatus = statusFilter === "all" || order.status === statusFilter
        
        return matchesSearch && matchesStatus
    })

    return (
        <div className="space-y-8 admin-animate-in">
            {/* Header Section */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-serif font-light text-black uppercase tracking-tighter">Gestión <span className="font-bold">de Pedidos</span></h1>
                    <p className="text-[10px] text-black/60 uppercase tracking-[0.3em] font-bold mt-1">Control logístico y seguimiento de ventas</p>
                </div>
                <div className="flex items-center gap-3">
                    <div className="bg-white border border-black/5 px-6 py-4 rounded-none shadow-sm flex items-center gap-3">
                        <ShoppingCart className="h-4 w-4 text-black" />
                        <span className="text-xs font-bold text-black">{orders.length}</span>
                        <span className="text-[9px] text-black/60 uppercase tracking-widest font-bold">Total Pedidos</span>
                    </div>
                </div>
            </div>

            {/* Filters & Search */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="md:col-span-2 relative">
                    <Search className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-black/40" />
                    <input
                        placeholder="Buscar por cliente, ID o número de pedido..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="admin-input pl-12 h-14"
                    />
                </div>
                <div className="relative">
                    <Filter className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-black/40" />
                    <select 
                        value={statusFilter}
                        onChange={(e) => setStatusFilter(e.target.value)}
                        className="admin-input pl-12 h-14 appearance-none cursor-pointer"
                    >
                        {statusOptions.map(opt => (
                            <option key={opt.value} value={opt.value} className="bg-white text-black">{opt.label}</option>
                        ))}
                    </select>
                </div>
            </div>
            <label className="inline-flex items-center gap-2 text-[11px] text-black/60 cursor-pointer">
                <input type="checkbox" checked={showArchived} onChange={(e) => setShowArchived(e.target.checked)} className="accent-black" />
                Ver pedidos archivados
            </label>

            {/* Orders List */}
            <div className="bg-white border border-black/5 rounded-none shadow-sm overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full">
                        <thead>
                            <tr className="bg-[#F9FAFB] border-b border-black/5">
                                <th className="px-6 py-5 text-left text-[9px] font-bold text-black/60 uppercase tracking-[0.2em]">Pedido</th>
                                <th className="px-6 py-5 text-left text-[9px] font-bold text-black/60 uppercase tracking-[0.2em]">Cliente</th>
                                <th className="px-6 py-5 text-left text-[9px] font-bold text-black/60 uppercase tracking-[0.2em]">Fecha</th>
                                <th className="px-6 py-5 text-left text-[9px] font-bold text-black/60 uppercase tracking-[0.2em]">Total</th>
                                <th className="px-6 py-5 text-left text-[9px] font-bold text-black/60 uppercase tracking-[0.2em]">Estado</th>
                                <th className="px-6 py-5 text-right text-[9px] font-bold text-black/60 uppercase tracking-[0.2em]">Acciones</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-black/5">
                            {loading ? (
                                Array(5).fill(0).map((_, i) => (
                                    <tr key={i} className="animate-pulse">
                                        <td colSpan={6} className="px-6 py-10">
                                            <div className="h-10 bg-black/5 rounded-none w-full" />
                                        </td>
                                    </tr>
                                ))
                            ) : filteredOrders.length === 0 ? (
                                <tr>
                                    <td colSpan={6} className="px-6 py-24 text-center">
                                        <AlertCircle className="h-14 w-14 text-black/5 mx-auto mb-6" strokeWidth={1} />
                                        <p className="text-[10px] text-black/60 uppercase tracking-[0.3em] font-bold">{showArchived ? "No hay pedidos archivados" : "No se encontraron pedidos"}</p>
                                    </td>
                                </tr>
                            ) : (
                                filteredOrders.map((order) => {
                                    const currentStatus = statusOptions.find(s => s.value === order.status) || statusOptions[1]
                                    return (
                                        <tr key={order.id} className="admin-table-row group">
                                            <td className="px-6 py-6">
                                                <div className="flex items-center gap-4">
                                                    <div className="h-12 w-12 bg-black/5 flex items-center justify-center border border-black/5 rounded-none group-hover:border-black/10 transition-all">
                                                        <Package className="h-5 w-5 text-black/30" />
                                                    </div>
                                                    <div>
                                                        <p className="text-sm font-bold text-black uppercase tracking-tight">
                                                            #{order.order_number || order.id.substring(0, 8)}
                                                        </p>
                                                        <p className="text-[9px] text-black/60 uppercase tracking-[0.2em] font-bold mt-1">Ref: {order.id.substring(0, 8)}</p>
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="px-6 py-6">
                                                <div className="space-y-1">
                                                    <p className="text-sm font-bold text-black uppercase tracking-tight">{order.shipping_full_name || "Cliente General"}</p>
                                                    <p className="text-[9px] text-black/60 font-bold uppercase tracking-widest">{order.shipping_phone || "Sin teléfono"}</p>
                                                </div>
                                            </td>
                                            <td className="px-6 py-6">
                                                <div className="flex items-center gap-2 text-[11px] font-bold text-black/60 uppercase tracking-tight">
                                                    <Calendar className="h-3.5 w-3.5 text-black/40" />
                                                    {new Date(order.created_at).toLocaleDateString()}
                                                </div>
                                            </td>
                                            <td className="px-6 py-6">
                                                <p className="text-sm font-bold text-black">S/ {order.total?.toFixed(2)}</p>
                                            </td>
                                            <td className="px-6 py-4">
                                                <Badge className={cn("text-[9px] uppercase tracking-tighter", currentStatus.class)}>
                                                    {currentStatus.label}
                                                </Badge>
                                                {order.status === "shipped" && order.tracking_number && (
                                                    <p className="mt-1 flex items-center gap-1 text-[10px] text-black/60 font-mono">
                                                        <Truck className="h-3 w-3" aria-hidden="true" /> {order.tracking_number}
                                                    </p>
                                                )}
                                            </td>
                                            <td className="px-6 py-6 text-right">
                                                <div className="flex items-center justify-end gap-3">
                                                    <Button
                                                        variant="ghost"
                                                        size="icon"
                                                        onClick={() => { setSelectedOrder(order); setIsModalOpen(true); }}
                                                        aria-label={`Ver pedido ${order.order_number || order.id.substring(0, 8)}`}
                                                        title="Ver detalle"
                                                        className="h-10 w-10 rounded-none bg-black/5 border border-black/5 hover:bg-black hover:text-white text-black/60 transition-all"
                                                    >
                                                        <Eye className="h-4 w-4" strokeWidth={1.5} />
                                                    </Button>
                                                    {showArchived ? (
                                                        <Button
                                                            variant="ghost"
                                                            size="icon"
                                                            onClick={() => handleArchive(order, true)}
                                                            aria-label={`Restaurar pedido ${order.order_number || order.id.substring(0, 8)}`}
                                                            title="Restaurar"
                                                            className="h-10 w-10 rounded-none bg-black/5 border border-black/5 hover:bg-black hover:text-white text-black/60 transition-all"
                                                        >
                                                            <ArchiveRestore className="h-4 w-4" strokeWidth={1.5} />
                                                        </Button>
                                                    ) : canArchive(order.status) ? (
                                                        <Button
                                                            variant="ghost"
                                                            size="icon"
                                                            onClick={() => handleArchive(order)}
                                                            aria-label={`Archivar pedido ${order.order_number || order.id.substring(0, 8)}`}
                                                            title="Archivar"
                                                            className="h-10 w-10 rounded-none bg-black/5 border border-black/5 hover:bg-black hover:text-white text-black/60 transition-all"
                                                        >
                                                            <Archive className="h-4 w-4" strokeWidth={1.5} />
                                                        </Button>
                                                    ) : null}
                                                </div>
                                            </td>
                                        </tr>
                                    )
                                })
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            {selectedOrder && (
                <OrderDetailModal
                    order={selectedOrder}
                    isOpen={isModalOpen}
                    onClose={() => { setIsModalOpen(false); setSelectedOrder(null); }}
                    onUpdate={handleUpdate}
                />
            )}
            {confirmDialog}
        </div>
    )
}
