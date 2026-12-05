"use client"

import { useEffect, useState } from "react"
import { Button } from "@/components/ui/button"
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select"
import { Star, Check, X, Trash2, MessageSquare, User, Package, Calendar, ShieldCheck, Sparkles } from "lucide-react"
import { toast } from "sonner"
import Image from "next/image"
import { cn } from "@/lib/utils"
import { useConfirm } from "@/components/admin/confirm-dialog"

interface Review {
    id: string
    rating: number
    title?: string
    comment?: string
    status: "pending" | "approved" | "rejected"
    created_at: string
    product?: {
        id: string
        name: string
        slug: string
        image_url?: string
    }
    user?: {
        id: string
        full_name?: string
        avatar_url?: string
    }
}

const statusOptions = [
    { value: "all", label: "Todas", class: "admin-badge-info" },
    { value: "pending", label: "Pendientes", class: "admin-badge-warning" },
    { value: "approved", label: "Aprobadas", class: "admin-badge-success" },
    { value: "rejected", label: "Rechazadas", class: "admin-badge-error" },
]

export default function AdminReviewsPage() {
    const [confirm, confirmDialog] = useConfirm()
    const [reviews, setReviews] = useState<Review[]>([])
    const [loading, setLoading] = useState(true)
    const [statusFilter, setStatusFilter] = useState("all")

    useEffect(() => {
        fetchReviews()
    }, [statusFilter])

    const fetchReviews = async () => {
        setLoading(true)
        try {
            const params = new URLSearchParams()
            if (statusFilter !== "all") params.set("status", statusFilter)

            const response = await fetch(`/api/admin/reviews?${params}`)
            if (response.ok) {
                const data = await response.json()
                setReviews(data.reviews || [])
            }
        } catch (error) {
            console.error("Error fetching reviews:", error)
        } finally {
            setLoading(false)
        }
    }

    const updateStatus = async (id: string, status: "approved" | "rejected") => {
        try {
            const response = await fetch("/api/admin/reviews", {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ id, status }),
            })

            if (response.ok) {
                setReviews(
                    reviews.map((r) => (r.id === id ? { ...r, status } : r))
                )
                toast.success(status === "approved" ? "Reseña aprobada" : "Reseña rechazada")
            } else {
                toast.error("Error al actualizar")
            }
        } catch {
            toast.error("Error de conexión")
        }
    }

    const handleDelete = async (id: string) => {
        if (!(await confirm({ title: "¿Eliminar esta reseña?", description: "Dejará de mostrarse en la tienda. Esta acción no se puede deshacer.", confirmLabel: "Eliminar reseña", tone: "danger" }))) return

        try {
            const response = await fetch(`/api/admin/reviews?id=${id}`, {
                method: "DELETE",
            })

            if (response.ok) {
                setReviews(reviews.filter((r) => r.id !== id))
                toast.success("Reseña eliminada")
            } else {
                toast.error("Error al eliminar")
            }
        } catch {
            toast.error("Error de conexión")
        }
    }

    const renderStars = (rating: number) => {
        return (
            <div className="flex gap-0.5">
                {[1, 2, 3, 4, 5].map((star) => (
                    <Star
                        key={star}
                        className={cn(
                            "h-3.5 w-3.5 transition-all duration-300",
                            star <= rating ? "fill-amber-500 text-amber-500 scale-110" : "text-black/10"
                        )}
                    />
                ))}
            </div>
        )
    }

    return (
        <div className="space-y-8 admin-animate-in">
            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-light text-black uppercase tracking-tighter">Moderación <span className="text-amber-500 italic">de Reseñas</span></h1>
                    <p className="text-[10px] text-black/60 uppercase tracking-[0.3em] font-light mt-1">Garantiza la calidad del feedback</p>
                </div>
                <div className="flex items-center gap-3">
                    <p className="text-[10px] uppercase tracking-widest text-black/60 font-medium">Filtrar:</p>
                    <Select value={statusFilter} onValueChange={setStatusFilter}>
                        <SelectTrigger className="admin-input w-[160px] h-10 border-black/10 bg-white">
                            <SelectValue placeholder="Estado" />
                        </SelectTrigger>
                        <SelectContent className="bg-white border-black/10 text-black">
                            {statusOptions.map((s) => (
                                <SelectItem key={s.value} value={s.value} className="focus:bg-black/5">
                                    {s.label}
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                </div>
            </div>

            {/* List */}
            <div className="space-y-4">
                {loading ? (
                    Array(3).fill(0).map((_, i) => (
                        <div key={i} className="admin-glass p-6 rounded-2xl animate-pulse h-40" />
                    ))
                ) : reviews.length === 0 ? (
                    <div className="admin-glass p-20 rounded-2xl text-center">
                        <Sparkles className="h-12 w-12 text-black/10 mx-auto mb-4" />
                        <p className="text-sm text-black/40 uppercase tracking-widest font-medium">No hay reseñas que mostrar</p>
                    </div>
                ) : (
                    reviews.map((review) => {
                        const currentStatus = statusOptions.find(s => s.value === review.status) || statusOptions[0]
                        return (
                            <div key={review.id} className="admin-glass rounded-2xl overflow-hidden bg-white group border border-black/5 hover:border-black/10 transition-all duration-500">
                                <div className="p-6">
                                    <div className="flex flex-col md:flex-row md:items-start justify-between gap-6">
                                        <div className="flex items-start gap-4">
                                            {/* Product Image */}
                                            <div className="relative h-16 w-16 rounded-xl bg-black/5 border border-black/5 overflow-hidden shrink-0 group-hover:border-amber-500/30 transition-colors">
                                                {review.product?.image_url ? (
                                                    <Image src={review.product.image_url} alt="" fill className="object-cover opacity-80 group-hover:opacity-100 transition-opacity" sizes="64px" />
                                                ) : (
                                                    <Package className="h-6 w-6 text-black/30 m-auto absolute inset-0" />
                                                )}
                                            </div>
                                            
                                            <div className="space-y-1">
                                                <div className="flex items-center gap-2">
                                                    <h3 className="text-sm font-medium text-black group-hover:text-amber-500 transition-colors">{review.product?.name || "Producto desconocido"}</h3>
                                                    <span className={cn("admin-badge text-[8px]", currentStatus.class)}>{currentStatus.label}</span>
                                                </div>
                                                <div className="flex items-center gap-3">
                                                    <div className="flex items-center gap-1.5 text-[10px] text-black/50 uppercase tracking-widest font-light">
                                                        <User className="h-3 w-3" />
                                                        {review.user?.full_name || "Cliente"}
                                                    </div>
                                                    <div className="flex items-center gap-1.5 text-[10px] text-black/50 uppercase tracking-widest font-light">
                                                        <Calendar className="h-3 w-3" />
                                                        {new Date(review.created_at).toLocaleDateString()}
                                                    </div>
                                                </div>
                                                <div className="pt-2">{renderStars(review.rating)}</div>
                                            </div>
                                        </div>

                                        <div className="flex items-center gap-2">
                                            {review.status === "pending" && (
                                                <>
                                                    <Button
                                                        onClick={() => updateStatus(review.id, "approved")}
                                                        className="h-10 px-4 bg-emerald-500/10 hover:bg-emerald-500 text-emerald-600 hover:text-white border border-emerald-500/20 rounded-xl text-[10px] uppercase font-medium tracking-widest transition-all duration-300"
                                                    >
                                                        <ShieldCheck className="mr-2 h-4 w-4" /> Aprobar
                                                    </Button>
                                                    <Button
                                                        onClick={() => updateStatus(review.id, "rejected")}
                                                        className="h-10 px-4 bg-red-500/10 hover:bg-red-500 text-red-600 hover:text-white border border-red-500/20 rounded-xl text-[10px] uppercase font-medium tracking-widest transition-all duration-300"
                                                    >
                                                        <X className="mr-2 h-4 w-4" /> Rechazar
                                                    </Button>
                                                </>
                                            )}
                                            <Button
                                                variant="ghost"
                                                size="icon"
                                                onClick={() => handleDelete(review.id)}
                                                aria-label="Eliminar reseña"
                                                title="Eliminar"
                                                className="h-10 w-10 rounded-full hover:bg-black/5 text-black/40 hover:text-red-500"
                                            >
                                                <Trash2 className="h-4 w-4" />
                                            </Button>
                                        </div>
                                    </div>

                                    <div className="mt-6 p-4 border border-black/5 rounded-xl bg-black/1">
                                        {review.title && <p className="text-sm font-medium text-black mb-2">{review.title}</p>}
                                        <p className="text-sm text-black/70 italic leading-relaxed">
                                            "{review.comment || "Sin comentarios adicionales."}"
                                        </p>
                                    </div>
                                </div>
                            </div>
                        )
                    })
                )}
            </div>
            {confirmDialog}
        </div>
    )
}
