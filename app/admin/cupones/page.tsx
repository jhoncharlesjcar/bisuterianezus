"use client"

import { useEffect, useState } from "react"
import { Button } from "@/components/ui/button"
import { Switch } from "@/components/ui/switch"
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select"
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog"
import { Label } from "@/components/ui/label"
import { Plus, Trash2, Pencil, Tag, Percent, Calendar, Settings2, Sparkles } from "lucide-react"
import { toast } from "sonner"
import { cn } from "@/lib/utils"
import { useConfirm } from "@/components/admin/confirm-dialog"

interface Coupon {
    id: string
    code: string
    discount_type: "percentage" | "fixed"
    discount_value: number
    min_purchase?: number
    max_uses?: number
    current_uses: number
    expires_at?: string
    is_active: boolean
    created_at: string
}

export default function AdminCouponsPage() {
    const [confirm, confirmDialog] = useConfirm()
    const [coupons, setCoupons] = useState<Coupon[]>([])
    const [loading, setLoading] = useState(true)
    const [dialogOpen, setDialogOpen] = useState(false)
    const [editingCoupon, setEditingCoupon] = useState<Coupon | null>(null)

    const [formData, setFormData] = useState({
        code: "",
        discount_type: "percentage" as "percentage" | "fixed",
        discount_value: "",
        min_purchase: "",
        max_uses: "",
        expires_at: "",
        is_active: true,
    })

    useEffect(() => {
        fetchCoupons()
    }, [])

    const fetchCoupons = async () => {
        try {
            const response = await fetch("/api/admin/coupons")
            if (response.ok) {
                const data = await response.json()
                setCoupons(data.coupons || [])
            }
        } catch (error) {
            console.error("Error fetching coupons:", error)
        } finally {
            setLoading(false)
        }
    }

    const resetForm = () => {
        setFormData({
            code: "",
            discount_type: "percentage",
            discount_value: "",
            min_purchase: "",
            max_uses: "",
            expires_at: "",
            is_active: true,
        })
        setEditingCoupon(null)
    }

    const openEditDialog = (coupon: Coupon) => {
        setEditingCoupon(coupon)
        setFormData({
            code: coupon.code,
            discount_type: coupon.discount_type,
            discount_value: coupon.discount_value.toString(),
            min_purchase: coupon.min_purchase?.toString() || "",
            max_uses: coupon.max_uses?.toString() || "",
            expires_at: coupon.expires_at
                ? new Date(coupon.expires_at).toLocaleDateString("en-CA", { timeZone: "America/Lima" })
                : "",
            is_active: coupon.is_active,
        })
        setDialogOpen(true)
    }

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()

        try {
            const method = editingCoupon ? "PUT" : "POST"
            const body = editingCoupon
                ? { id: editingCoupon.id, ...formData }
                : formData

            const response = await fetch("/api/admin/coupons", {
                method,
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(body),
            })

            if (response.ok) {
                toast.success(editingCoupon ? "Cupón actualizado" : "Cupón creado")
                setDialogOpen(false)
                resetForm()
                fetchCoupons()
            } else {
                const error = await response.json()
                toast.error(error.error || "Error al guardar")
            }
        } catch {
            toast.error("Error de conexión")
        }
    }

    const handleDelete = async (id: string) => {
        if (!(await confirm({ title: "¿Eliminar este cupón?", description: "Los clientes ya no podrán usarlo. Esta acción no se puede deshacer.", confirmLabel: "Eliminar cupón", tone: "danger" }))) return

        try {
            const response = await fetch(`/api/admin/coupons?id=${id}`, {
                method: "DELETE",
            })

            if (response.ok) {
                setCoupons(coupons.filter((c) => c.id !== id))
                toast.success("Cupón eliminado")
            } else {
                toast.error("Error al eliminar")
            }
        } catch {
            toast.error("Error de conexión")
        }
    }

    const toggleActive = async (coupon: Coupon) => {
        try {
            const response = await fetch("/api/admin/coupons", {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ id: coupon.id, is_active: !coupon.is_active }),
            })

            if (response.ok) {
                setCoupons(
                    coupons.map((c) =>
                        c.id === coupon.id ? { ...c, is_active: !c.is_active } : c
                    )
                )
                toast.success("Estado actualizado")
            }
        } catch {
            toast.error("Error al actualizar")
        }
    }

    return (
        <div className="space-y-8 admin-animate-in">
            {/* Header section */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-light text-black uppercase tracking-tighter">Marketing <span className="text-amber-500 italic">& Cupones</span></h1>
                    <p className="text-[10px] text-black/60 uppercase tracking-[0.3em] font-light mt-1">Gestión de incentivos y promociones</p>
                </div>
                <Dialog open={dialogOpen} onOpenChange={(open) => { setDialogOpen(open); if (!open) resetForm() }}>
                    <DialogTrigger asChild>
                        <Button className="admin-btn-primary h-12 px-6 gap-2">
                            <Plus className="h-4 w-4" />
                            Nuevo Cupón
                        </Button>
                    </DialogTrigger>
                    <DialogContent className="bg-white border-black/10 text-black max-w-md">
                        <DialogHeader>
                            <DialogTitle className="text-xl font-bold uppercase tracking-tight text-black">
                                {editingCoupon ? "Editar" : "Nuevo"} <span className="text-amber-500">Cupón</span>
                            </DialogTitle>
                        </DialogHeader>
                        <form onSubmit={handleSubmit} className="space-y-6 pt-4">
                            <div className="space-y-2">
                                <Label htmlFor="cupon-codigo-del-cupon" className="text-[10px] uppercase tracking-widest text-black/60 font-medium">Código del Cupón</Label>
                                <input id="cupon-codigo-del-cupon"
                                    value={formData.code}
                                    onChange={(e) => setFormData({ ...formData, code: e.target.value.toUpperCase() })}
                                    placeholder="DESCUENTO20"
                                    required
                                    className="admin-input h-12 uppercase font-mono"
                                />
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <Label htmlFor="cupon-tipo" className="text-[10px] uppercase tracking-widest text-black/60 font-medium">Tipo</Label>
                                    <Select
                                        value={formData.discount_type}
                                        onValueChange={(v) => setFormData({ ...formData, discount_type: v as "percentage" | "fixed" })}
                                    >
                                        <SelectTrigger id="cupon-tipo" className="admin-input h-12 border-black/10 bg-white">
                                            <SelectValue />
                                        </SelectTrigger>
                                        <SelectContent className="bg-white border-black/10 text-black">
                                            <SelectItem value="percentage" className="focus:bg-black/5">Porcentaje (%)</SelectItem>
                                            <SelectItem value="fixed" className="focus:bg-black/5">Monto fijo (S/)</SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="cupon-valor" className="text-[10px] uppercase tracking-widest text-black/60 font-medium">Valor</Label>
                                    <input id="cupon-valor"
                                        type="number"
                                        value={formData.discount_value}
                                        onChange={(e) => setFormData({ ...formData, discount_value: e.target.value })}
                                        placeholder={formData.discount_type === "percentage" ? "20" : "10.00"}
                                        required
                                        className="admin-input h-12 font-mono"
                                    />
                                </div>
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <Label htmlFor="cupon-compra-minima" className="text-[10px] uppercase tracking-widest text-black/60 font-medium">Compra Mínima</Label>
                                    <input id="cupon-compra-minima"
                                        type="number"
                                        value={formData.min_purchase}
                                        onChange={(e) => setFormData({ ...formData, min_purchase: e.target.value })}
                                        placeholder="50.00"
                                        className="admin-input h-12 font-mono"
                                    />
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="cupon-usos-maximos" className="text-[10px] uppercase tracking-widest text-black/60 font-medium">Usos Máximos</Label>
                                    <input id="cupon-usos-maximos"
                                        type="number"
                                        value={formData.max_uses}
                                        onChange={(e) => setFormData({ ...formData, max_uses: e.target.value })}
                                        placeholder="100"
                                        className="admin-input h-12 font-mono"
                                    />
                                </div>
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="cupon-fecha-de-expiracion" className="text-[10px] uppercase tracking-widest text-black/60 font-medium">Fecha de Expiración</Label>
                                <input id="cupon-fecha-de-expiracion"
                                    type="date"
                                    value={formData.expires_at}
                                    onChange={(e) => setFormData({ ...formData, expires_at: e.target.value })}
                                    className="admin-input h-12"
                                />
                            </div>

                            <div className="flex items-center gap-3 p-4 border border-black/10 rounded-xl bg-black/[0.01]">
                                <Switch
                                    id="cupon-activo"
                                    checked={formData.is_active}
                                    onCheckedChange={(checked) => setFormData({ ...formData, is_active: checked })}
                                    className="data-[state=checked]:bg-black"
                                />
                                <Label htmlFor="cupon-activo" className="text-xs font-bold uppercase tracking-wider text-black/60 cursor-pointer">Cupón Activo</Label>
                            </div>

                            <Button type="submit" className="admin-btn-primary w-full h-12 text-xs uppercase tracking-widest font-bold">
                                {editingCoupon ? "Actualizar" : "Crear Cupón"}
                            </Button>
                        </form>
                    </DialogContent>
                </Dialog>
            </div>

            {/* List Section */}
            <div className="admin-glass rounded-2xl overflow-hidden">
                <div className="p-6 border-b border-black/5 bg-black/[0.01] flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <div className="h-8 w-8 rounded-lg bg-amber-500/10 flex items-center justify-center border border-amber-500/20">
                            <Tag className="h-4 w-4 text-amber-500" />
                        </div>
                        <h2 className="text-sm font-medium text-black uppercase tracking-wider">Cupones Disponibles</h2>
                    </div>
                    <div className="flex items-center gap-2">
                        <div className="h-2 w-2 rounded-full bg-amber-500 animate-pulse" />
                        <span className="text-[10px] font-bold text-black/60 uppercase tracking-widest">{coupons.length} Registrados</span>
                    </div>
                </div>

                <div className="overflow-x-auto">
                    <table className="w-full">
                        <thead>
                            <tr className="bg-black/[0.01] border-b border-black/5">
                                <th className="px-6 py-4 text-left text-[10px] font-medium text-black/60 uppercase tracking-widest">Código</th>
                                <th className="px-6 py-4 text-left text-[10px] font-medium text-black/60 uppercase tracking-widest">Descuento</th>
                                <th className="px-6 py-4 text-left text-[10px] font-medium text-black/60 uppercase tracking-widest">Condiciones</th>
                                <th className="px-6 py-4 text-left text-[10px] font-medium text-black/60 uppercase tracking-widest">Estado</th>
                                <th className="px-6 py-4 text-right text-[10px] font-medium text-black/60 uppercase tracking-widest">Acciones</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-black/5">
                            {loading ? (
                                Array(3).fill(0).map((_, i) => (
                                    <tr key={i} className="animate-pulse">
                                        <td colSpan={5} className="px-6 py-8">
                                            <div className="h-8 bg-black/5 rounded-lg w-full" />
                                        </td>
                                    </tr>
                                ))
                            ) : coupons.length === 0 ? (
                                <tr>
                                    <td colSpan={5} className="px-6 py-12 text-center">
                                        <Sparkles className="h-12 w-12 text-black/10 mx-auto mb-4" />
                                        <p className="text-sm text-black/60 uppercase tracking-widest font-bold">No se encontraron cupones</p>
                                    </td>
                                </tr>
                            ) : (
                                coupons.map((coupon) => (
                                    <tr key={coupon.id} className="admin-table-row group">
                                        <td className="px-6 py-4">
                                            <div className="flex items-center gap-3">
                                                <div className="h-10 w-10 rounded-xl bg-black/5 flex items-center justify-center border border-black/5 group-hover:border-amber-500/30 transition-colors">
                                                    <Percent className="h-5 w-5 text-black/40 group-hover:text-amber-500 transition-colors" />
                                                </div>
                                                <span className="font-mono font-medium text-black text-base tracking-tighter">
                                                    {coupon.code}
                                                </span>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4">
                                            <div className="space-y-1">
                                                <p className="text-sm font-bold text-black">
                                                    {coupon.discount_type === "percentage"
                                                        ? `${coupon.discount_value}%`
                                                        : `S/ ${coupon.discount_value}`}
                                                </p>
                                                <p className="text-[10px] text-black/60 uppercase tracking-wider font-light">
                                                    Dcto. {coupon.discount_type === "percentage" ? "Relativo" : "Fijo"}
                                                </p>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4">
                                            <div className="space-y-1">
                                                <div className="flex items-center gap-2 text-[10px] text-black/60 uppercase tracking-wider">
                                                    <Calendar className="h-3 w-3" />
                                                    Exp: {coupon.expires_at ? new Date(coupon.expires_at).toLocaleDateString("es-PE", { timeZone: "America/Lima" }) : "Indefinido"}
                                                </div>
                                                <div className="flex items-center gap-2 text-[10px] text-black/60 uppercase tracking-wider">
                                                    <Settings2 className="h-3 w-3" />
                                                    {coupon.min_purchase ? `Min: S/ ${coupon.min_purchase}` : "Sin mínimo"}
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4">
                                            <div className="flex items-center gap-3">
                                                <Switch
                                                    checked={coupon.is_active}
                                                    onCheckedChange={() => toggleActive(coupon)}
                                                    className="data-[state=checked]:bg-black"
                                                />
                                                <span className={cn(
                                                    "admin-badge text-[9px]",
                                                    coupon.is_active ? "admin-badge-success" : "admin-badge-error"
                                                )}>
                                                    {coupon.is_active ? "Activo" : "Inactivo"}
                                                </span>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 text-right">
                                            <div className="flex items-center justify-end gap-1">
                                                <Button
                                                    variant="ghost"
                                                    size="icon"
                                                    onClick={() => openEditDialog(coupon)}
                                                    aria-label={`Editar el cupón ${coupon.code}`}
                                                    title="Editar"
                                                    className="h-8 w-8 rounded-full hover:bg-black/5 text-black/60 hover:text-amber-500"
                                                >
                                                    <Pencil className="h-3.5 w-3.5" />
                                                </Button>
                                                <Button
                                                    variant="ghost"
                                                    size="icon"
                                                    onClick={() => handleDelete(coupon.id)}
                                                    aria-label={`Eliminar el cupón ${coupon.code}`}
                                                    title="Eliminar"
                                                    className="h-8 w-8 rounded-full hover:bg-black/5 text-black/60 hover:text-red-500"
                                                >
                                                    <Trash2 className="h-3.5 w-3.5" />
                                                </Button>
                                            </div>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
            {confirmDialog}
        </div>
    )
}
