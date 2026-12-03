"use client"

import { useEffect, useState } from "react"
import { 
    Plus, 
    Search, 
    Pencil, 
    Trash2, 
    Filter,
    Download,
    Package,
    AlertTriangle,
    Eye
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { ProductModal } from "@/components/admin/product-modal"
import { toast } from "sonner"
import { cn } from "@/lib/utils"
import type { Product } from "@/lib/types"
import { Badge } from "@/components/ui/badge"
import { Switch } from "@/components/ui/switch"
import Image from "next/image"

export default function AdminProducts() {
    const [products, setProducts] = useState<Product[]>([])
    const [loading, setLoading] = useState(true)
    const [isModalOpen, setIsModalOpen] = useState(false)
    const [editingProduct, setEditingProduct] = useState<Product | null>(null)
    const [searchQuery, setSearchQuery] = useState("")

    useEffect(() => {
        fetchProducts()
    }, [])

    const fetchProducts = async () => {
        try {
            const res = await fetch("/api/admin/products")
            if (res.ok) {
                const data = await res.json()
                setProducts(data.products || [])
            }
        } catch (error) {
            console.error("Error fetching products:", error)
        } finally {
            setLoading(false)
        }
    }

    const handleSave = async (formData: Partial<Product>) => {
        try {
            const method = formData.id ? "PUT" : "POST"
            const res = await fetch("/api/admin/products", {
                method,
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(formData),
            })

            if (res.ok) {
                toast.success(formData.id ? "Producto actualizado" : "Producto creado")
                fetchProducts()
                setIsModalOpen(false)
            } else {
                const data = await res.json().catch(() => ({}))
                throw new Error(data.error || "No se pudo guardar el producto")
            }
        } catch (error) {
            toast.error(error instanceof Error ? error.message : "No se pudo guardar el producto")
            throw error // keeps the modal open with everything the admin typed
        }
    }

    const handleDelete = async (id: string) => {
        if (!confirm("¿Eliminar este producto? Dejará de mostrarse en la tienda; los pedidos que lo incluyen conservan su historial.")) return

        try {
            const res = await fetch(`/api/admin/products?id=${id}`, {
                method: "DELETE",
            })

            if (res.ok) {
                setProducts(products.filter((p) => p.id !== id))
                toast.success("Producto eliminado de la tienda")
            } else {
                toast.error("No se pudo eliminar el producto")
            }
        } catch (error) {
            console.error("Error deleting product:", error)
            toast.error("Error de conexión")
        }
    }

    const handleToggleStock = async (product: Product) => {
        try {
            const response = await fetch("/api/admin/products", {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ id: product.id, in_stock: !product.in_stock }),
            })

            if (response.ok) {
                setProducts(
                    products.map((p) =>
                        p.id === product.id ? { ...p, in_stock: !p.in_stock } : p
                    )
                )
                toast.success(product.in_stock ? "Producto desactivado" : "Producto activado")
            }
        } catch (error) {
            toast.error("Error al actualizar")
        }
    }

    const filteredProducts = products.filter((p) =>
        p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        p.sku?.toLowerCase().includes(searchQuery.toLowerCase())
    )

    return (
        <div className="space-y-8 admin-animate-in">
            {/* Header Section */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-serif font-light text-black uppercase tracking-tighter">Inventario <span className="font-bold">de Productos</span></h1>
                    <p className="text-[10px] text-black/40 uppercase tracking-[0.3em] font-bold mt-1">Gestión de stock y catálogo comercial</p>
                </div>
                <div className="flex items-center gap-3">
                    <Button 
                        onClick={() => { setEditingProduct(null); setIsModalOpen(true); }}
                        className="admin-btn-primary h-12 px-6 gap-2"
                    >
                        <Plus className="h-4 w-4" />
                        Nuevo Producto
                    </Button>
                </div>
            </div>

            {/* Search and Filters */}
            <div className="relative max-w-md">
                <Search className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-black/40" />
                <input
                    placeholder="Buscar por nombre o SKU..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="admin-input pl-12 h-14"
                />
            </div>

            {/* Products Table */}
            <div className="bg-white border border-black/5 rounded-none shadow-sm overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full">
                        <thead>
                            <tr className="bg-[#F9FAFB] border-b border-black/5">
                                <th className="px-6 py-5 text-left text-[9px] font-bold text-black/40 uppercase tracking-[0.2em]">Producto</th>
                                <th className="px-6 py-5 text-left text-[9px] font-bold text-black/40 uppercase tracking-[0.2em]">Precio</th>
                                <th className="px-6 py-5 text-left text-[9px] font-bold text-black/40 uppercase tracking-[0.2em]">Stock</th>
                                <th className="px-6 py-5 text-left text-[9px] font-bold text-black/40 uppercase tracking-[0.2em]">Estado</th>
                                <th className="px-6 py-5 text-right text-[9px] font-bold text-black/40 uppercase tracking-[0.2em]">Acciones</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-black/5">
                            {loading ? (
                                Array(5).fill(0).map((_, i) => (
                                    <tr key={i} className="animate-pulse">
                                        <td colSpan={5} className="px-6 py-8">
                                            <div className="h-12 bg-black/5 rounded-none w-full" />
                                        </td>
                                    </tr>
                                ))
                            ) : filteredProducts.length === 0 ? (
                                <tr>
                                    <td colSpan={5} className="px-6 py-24 text-center">
                                        <Package className="h-14 w-14 text-black/5 mx-auto mb-6" strokeWidth={1} />
                                        <p className="text-[10px] text-black/40 uppercase tracking-[0.3em] font-bold">No se encontraron productos</p>
                                    </td>
                                </tr>
                            ) : (
                                filteredProducts.map((product) => (
                                    <tr key={product.id} className="admin-table-row group">
                                        <td className="px-6 py-6">
                                            <div className="flex items-center gap-5">
                                                <div className="relative h-16 w-16 bg-black/5 border border-black/5 rounded-none overflow-hidden shrink-0 group-hover:border-black/10 transition-all">
                                                    {product.image_url ? (
                                                        <Image src={product.image_url} alt="" fill className="object-cover transition-transform duration-500 group-hover:scale-110" sizes="64px" />
                                                    ) : (
                                                        <Package className="h-6 w-6 text-black/20 m-auto absolute inset-0" />
                                                    )}
                                                </div>
                                                <div>
                                                    <p className="text-sm font-bold text-black uppercase tracking-tight">{product.name}</p>
                                                    <p className="text-[9px] text-black/40 uppercase tracking-[0.2em] font-bold mt-1">SKU: {product.sku || '—'}</p>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-6 py-6">
                                            <p className="text-sm font-bold text-black">S/ {product.price?.toFixed(2)}</p>
                                        </td>
                                        <td className="px-6 py-6">
                                            <div className="flex items-center gap-2">
                                                <span className={cn(
                                                    "text-sm font-bold",
                                                    product.stock_quantity <= 5 ? "text-red-600" : "text-black"
                                                )}>
                                                    {product.stock_quantity}
                                                </span>
                                                {product.stock_quantity <= 5 && <AlertTriangle className="h-3 w-3 text-red-600 animate-pulse" />}
                                            </div>
                                        </td>
                                        <td className="px-6 py-4">
                                            <div className="flex items-center gap-3">
                                                <Switch 
                                                    checked={product.in_stock}
                                                    onCheckedChange={() => handleToggleStock(product)}
                                                />
                                                <span className={cn(
                                                    "admin-badge text-[9px]",
                                                    product.in_stock ? "admin-badge-success" : "admin-badge-error"
                                                )}>
                                                    {product.in_stock ? 'Activo' : 'Inactivo'}
                                                </span>
                                            </div>
                                        </td>
                                        <td className="px-6 py-6 text-right">
                                            <div className="flex items-center justify-end gap-3">
                                                <Button
                                                    variant="ghost"
                                                    size="icon"
                                                    onClick={() => { setEditingProduct(product); setIsModalOpen(true); }}
                                                    className="h-10 w-10 rounded-none bg-black/5 border border-black/5 hover:bg-black hover:text-white text-black/60 transition-all"
                                                >
                                                    <Pencil className="h-4 w-4" strokeWidth={1.5} />
                                                </Button>
                                                <Button
                                                    variant="ghost"
                                                    size="icon"
                                                    onClick={() => handleDelete(product.id)}
                                                    className="h-10 w-10 rounded-none bg-red-50 border border-red-100 hover:bg-red-600 hover:text-white text-red-600 transition-all"
                                                >
                                                    <Trash2 className="h-4 w-4" strokeWidth={1.5} />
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

            {isModalOpen && (
                <ProductModal
                    product={editingProduct}
                    isOpen={isModalOpen}
                    onClose={() => { setIsModalOpen(false); setEditingProduct(null); }}
                    onSave={handleSave}
                />
            )}
        </div>
    )
}
