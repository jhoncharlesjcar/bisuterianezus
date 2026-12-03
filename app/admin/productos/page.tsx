"use client"

import { useEffect, useState } from "react"
import {
    Plus,
    Search,
    Pencil,
    Archive,
    ArchiveRestore,
    Package,
    AlertTriangle,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { ProductModal } from "@/components/admin/product-modal"
import { toast } from "sonner"
import { cn } from "@/lib/utils"
import type { Product, ProductStatus } from "@/lib/types"
import { Switch } from "@/components/ui/switch"
import Image from "next/image"

type View = "all" | "active" | "draft" | "archived"

const VIEWS: { id: View; label: string }[] = [
    { id: "all", label: "Todos" },
    { id: "active", label: "Activos" },
    { id: "draft", label: "Borradores" },
    { id: "archived", label: "Archivados" },
]

/** Products saved before migration 20261204 have no status: they are live. */
const statusOf = (p: Product): ProductStatus => (p.is_deleted ? "archived" : p.status ?? "active")

const isLowStock = (p: Product) => p.stock_quantity <= (p.low_stock_threshold ?? 5)

async function errorFrom(res: Response, fallback: string) {
    const data = await res.json().catch(() => ({}))
    return data.error || fallback
}

export default function AdminProducts() {
    const [products, setProducts] = useState<Product[]>([])
    const [archived, setArchived] = useState<Product[] | null>(null)
    const [loading, setLoading] = useState(true)
    const [isModalOpen, setIsModalOpen] = useState(false)
    const [editingProduct, setEditingProduct] = useState<Product | null>(null)
    const [searchQuery, setSearchQuery] = useState("")
    const [view, setView] = useState<View>("all")
    const [busyId, setBusyId] = useState<string | null>(null)

    useEffect(() => {
        fetchProducts()
    }, [])

    useEffect(() => {
        if (view === "archived" && archived === null) fetchArchived()
    }, [view, archived])

    const fetchProducts = async () => {
        try {
            const res = await fetch("/api/admin/products")
            if (res.ok) {
                const data = await res.json()
                setProducts(data.products || [])
            } else {
                toast.error(await errorFrom(res, "No se pudieron cargar los productos"))
            }
        } catch (error) {
            console.error("Error fetching products:", error)
            toast.error("Error de conexión al cargar los productos")
        } finally {
            setLoading(false)
        }
    }

    const fetchArchived = async () => {
        try {
            const res = await fetch("/api/admin/products?view=archived")
            if (res.ok) {
                const data = await res.json()
                setArchived(data.products || [])
            } else {
                setArchived([])
                toast.error(await errorFrom(res, "No se pudieron cargar los archivados"))
            }
        } catch {
            setArchived([])
            toast.error("Error de conexión al cargar los archivados")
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
                const isDraft = formData.status === "draft"
                toast.success(
                    formData.id
                        ? "Cambios guardados"
                        : isDraft ? "Borrador creado: no se muestra en la tienda" : "Producto publicado en la tienda"
                )
                fetchProducts()
                setIsModalOpen(false)
            } else {
                throw new Error(await errorFrom(res, "No se pudo guardar el producto"))
            }
        } catch (error) {
            toast.error(error instanceof Error ? error.message : "No se pudo guardar el producto")
            throw error // keeps the modal open with everything the admin typed
        }
    }

    const handleArchive = async (product: Product) => {
        if (!confirm(`¿Archivar "${product.name}"? Dejará de mostrarse en la tienda. Podrás restaurarlo desde "Archivados" y los pedidos conservan su historial.`)) return

        setBusyId(product.id)
        try {
            const res = await fetch(`/api/admin/products?id=${product.id}`, { method: "DELETE" })
            if (res.ok) {
                setProducts((prev) => prev.filter((p) => p.id !== product.id))
                setArchived(null) // reload when the archived view opens
                toast.success("Producto archivado")
            } else {
                toast.error(await errorFrom(res, "No se pudo archivar el producto"))
            }
        } catch (error) {
            console.error("Error archiving product:", error)
            toast.error("Error de conexión")
        } finally {
            setBusyId(null)
        }
    }

    const handleRestore = async (product: Product) => {
        setBusyId(product.id)
        try {
            // Back as a draft so it can be reviewed before it shows in the store again
            const res = await fetch("/api/admin/products", {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ id: product.id, status: "draft" }),
            })
            if (res.ok) {
                setArchived((prev) => (prev || []).filter((p) => p.id !== product.id))
                await fetchProducts()
                toast.success("Restaurado como borrador. Actívalo cuando esté listo.")
            } else {
                toast.error(await errorFrom(res, "No se pudo restaurar el producto"))
            }
        } catch {
            toast.error("Error de conexión")
        } finally {
            setBusyId(null)
        }
    }

    const handleToggleVisibility = async (product: Product) => {
        const next: ProductStatus = statusOf(product) === "active" ? "draft" : "active"
        setBusyId(product.id)
        try {
            const res = await fetch("/api/admin/products", {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ id: product.id, status: next }),
            })
            if (res.ok) {
                setProducts((prev) => prev.map((p) => (p.id === product.id ? { ...p, status: next } : p)))
                toast.success(next === "active" ? "Visible en la tienda" : "Pasado a borrador: oculto en la tienda")
            } else {
                toast.error(await errorFrom(res, "No se pudo cambiar el estado"))
            }
        } catch {
            toast.error("Error de conexión")
        } finally {
            setBusyId(null)
        }
    }

    const term = searchQuery.trim().toLowerCase()
    const source = view === "archived" ? archived || [] : products
    const filteredProducts = source.filter((p) => {
        if (view === "active" && statusOf(p) !== "active") return false
        if (view === "draft" && statusOf(p) !== "draft") return false
        return !term || p.name.toLowerCase().includes(term) || p.sku?.toLowerCase().includes(term)
    })

    const counts: Record<View, number | null> = {
        all: products.length,
        active: products.filter((p) => statusOf(p) === "active").length,
        draft: products.filter((p) => statusOf(p) === "draft").length,
        archived: archived ? archived.length : null,
    }

    const listLoading = loading || (view === "archived" && archived === null)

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

            {/* Views and search */}
            <div className="flex flex-col lg:flex-row lg:items-center gap-4 justify-between">
                <div role="tablist" aria-label="Filtrar por estado" className="flex flex-wrap gap-2">
                    {VIEWS.map((v) => (
                        <button
                            key={v.id}
                            type="button"
                            role="tab"
                            aria-selected={view === v.id}
                            onClick={() => setView(v.id)}
                            className={cn(
                                "h-10 px-4 text-[10px] uppercase tracking-[0.2em] font-bold border transition-colors",
                                view === v.id ? "bg-black text-white border-black" : "bg-white text-black/60 border-black/10 hover:border-black"
                            )}
                        >
                            {v.label}{counts[v.id] !== null && <span className="ml-2 opacity-60">{counts[v.id]}</span>}
                        </button>
                    ))}
                </div>
                <div className="relative w-full max-w-md">
                    <Search className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-black/40" aria-hidden="true" />
                    <input
                        aria-label="Buscar por nombre o SKU"
                        placeholder="Buscar por nombre o SKU..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="admin-input pl-12 h-12"
                    />
                </div>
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
                            {listLoading ? (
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
                                        <p className="text-[10px] text-black/40 uppercase tracking-[0.3em] font-bold">
                                            {term ? "No se encontraron productos" : view === "archived" ? "No hay productos archivados" : view === "draft" ? "No hay borradores" : "No hay productos"}
                                        </p>
                                    </td>
                                </tr>
                            ) : (
                                filteredProducts.map((product) => {
                                    const status = statusOf(product)
                                    const low = isLowStock(product)
                                    const busy = busyId === product.id
                                    return (
                                        <tr key={product.id} className={cn("admin-table-row group", status !== "active" && "bg-black/1")}>
                                            <td className="px-6 py-6">
                                                <div className="flex items-center gap-5">
                                                    <div className={cn("relative h-16 w-16 bg-black/5 border border-black/5 rounded-none overflow-hidden shrink-0 group-hover:border-black/10 transition-all", status === "archived" && "opacity-50")}>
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
                                                <p className="text-sm font-bold text-black">S/ {Number(product.price).toFixed(2)}</p>
                                                {product.compare_at_price ? (
                                                    Number(product.compare_at_price) > Number(product.price) ? (
                                                        <p className="text-[11px] text-black/40 line-through">S/ {Number(product.compare_at_price).toFixed(2)}</p>
                                                    ) : (
                                                        // Older data: the store ignores it, and saving asks to fix it
                                                        <p className="text-[10px] text-amber-700 font-bold" title="El precio antes de la oferta debe ser mayor que el precio. La tienda no muestra esta oferta.">
                                                            Revisar oferta (S/ {Number(product.compare_at_price).toFixed(2)})
                                                        </p>
                                                    )
                                                ) : null}
                                            </td>
                                            <td className="px-6 py-6">
                                                <div className="flex items-center gap-2">
                                                    <span className={cn("text-sm font-bold", low ? "text-red-600" : "text-black")}>
                                                        {product.stock_quantity}
                                                    </span>
                                                    {low && (
                                                        <span className="inline-flex items-center gap-1 text-[9px] uppercase tracking-widest font-bold text-red-600" title={`Aviso a partir de ${product.low_stock_threshold ?? 5} unidades`}>
                                                            <AlertTriangle className="h-3 w-3" aria-hidden="true" />
                                                            {product.stock_quantity === 0 ? "Agotado" : "Stock bajo"}
                                                        </span>
                                                    )}
                                                </div>
                                            </td>
                                            <td className="px-6 py-4">
                                                {status === "archived" ? (
                                                    <span className="admin-badge text-[9px] bg-black/5 text-black/50">Archivado</span>
                                                ) : (
                                                    <div className="flex items-center gap-3">
                                                        <Switch
                                                            checked={status === "active"}
                                                            disabled={busy}
                                                            onCheckedChange={() => handleToggleVisibility(product)}
                                                            aria-label={status === "active" ? `Ocultar ${product.name} de la tienda` : `Publicar ${product.name} en la tienda`}
                                                        />
                                                        <span className={cn("admin-badge text-[9px]", status === "active" ? "admin-badge-success" : "admin-badge-warning")}>
                                                            {status === "active" ? "Activo" : "Borrador"}
                                                        </span>
                                                    </div>
                                                )}
                                            </td>
                                            <td className="px-6 py-6 text-right">
                                                <div className="flex items-center justify-end gap-3">
                                                    {status === "archived" ? (
                                                        <Button
                                                            variant="ghost"
                                                            disabled={busy}
                                                            onClick={() => handleRestore(product)}
                                                            className="h-10 px-4 gap-2 rounded-none bg-black/5 border border-black/5 hover:bg-black hover:text-white text-black/70 text-[10px] uppercase tracking-widest font-bold"
                                                        >
                                                            <ArchiveRestore className="h-4 w-4" strokeWidth={1.5} />
                                                            Restaurar
                                                        </Button>
                                                    ) : (
                                                        <>
                                                            <Button
                                                                variant="ghost"
                                                                size="icon"
                                                                onClick={() => { setEditingProduct(product); setIsModalOpen(true); }}
                                                                aria-label={`Editar ${product.name}`}
                                                                title="Editar"
                                                                className="h-10 w-10 rounded-none bg-black/5 border border-black/5 hover:bg-black hover:text-white text-black/60 transition-all"
                                                            >
                                                                <Pencil className="h-4 w-4" strokeWidth={1.5} />
                                                            </Button>
                                                            <Button
                                                                variant="ghost"
                                                                size="icon"
                                                                disabled={busy}
                                                                onClick={() => handleArchive(product)}
                                                                aria-label={`Archivar ${product.name}`}
                                                                title="Archivar"
                                                                className="h-10 w-10 rounded-none bg-red-50 border border-red-100 hover:bg-red-600 hover:text-white text-red-600 transition-all"
                                                            >
                                                                <Archive className="h-4 w-4" strokeWidth={1.5} />
                                                            </Button>
                                                        </>
                                                    )}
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
