"use client"

import { Suspense, useCallback, useEffect, useMemo, useRef, useState } from "react"
import { usePathname, useRouter, useSearchParams } from "next/navigation"
import {
    Plus,
    Search,
    Pencil,
    Archive,
    ArchiveRestore,
    Package,
    AlertTriangle,
    Copy,
    Download,
    Upload,
    Star,
    ChevronLeft,
    ChevronRight,
    X,
    Loader2,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { ProductModal } from "@/components/admin/product-modal"
import { ProductImportDialog } from "@/components/admin/product-import-dialog"
import { useConfirm } from "@/components/admin/confirm-dialog"
import { toast } from "sonner"
import { cn } from "@/lib/utils"
import type { Category, Product, ProductStatus } from "@/lib/types"
import { Switch } from "@/components/ui/switch"
import Image from "next/image"
import { isBaseCategory } from "@/lib/catalog"
import {
    ADMIN_PAGE_SIZE,
    ADMIN_SORTS,
    filterAdminProducts,
    isLowStock,
    statusOf,
    type AdminFilters,
    type AdminSort,
    type AdminView,
    type StockFilter,
} from "@/lib/product-admin"

type Ref = { id: string; name: string; slug?: string } | null
type Row = Product & { category?: Ref; collection?: Ref }
type AdminCategory = Category & { as_category: number; as_collection: number }
type BulkAction = "publish" | "draft" | "archive" | "restore" | "feature" | "unfeature" | "set_category" | "set_collection"

const VIEWS: { id: AdminView; label: string }[] = [
    { id: "all", label: "Todos" },
    { id: "active", label: "Activos" },
    { id: "draft", label: "Borradores" },
    { id: "archived", label: "Archivados" },
]

const STOCK_FILTERS: { value: StockFilter; label: string }[] = [
    { value: "all", label: "Todo el stock" },
    { value: "low", label: "Stock bajo" },
    { value: "out", label: "Agotados" },
]

const MAX_BULK = 200

const isView = (v: string | null): v is AdminView => VIEWS.some((x) => x.id === v)
const isSort = (v: string | null): v is AdminSort => ADMIN_SORTS.some((x) => x.value === v)
const isStock = (v: string | null): v is StockFilter => STOCK_FILTERS.some((x) => x.value === v)

async function errorFrom(res: Response, fallback: string) {
    const data = await res.json().catch(() => ({}))
    return data.error || fallback
}

const selectClass =
    "h-12 bg-white border border-black/10 px-4 text-[11px] uppercase tracking-[0.15em] font-bold text-black/80 hover:border-black focus:border-black focus:outline-none focus-visible:ring-2 focus-visible:ring-black/20"

export default function AdminProductsPage() {
    return (
        <Suspense fallback={<div className="h-96 bg-black/5 animate-pulse" aria-label="Cargando productos" />}>
            <AdminProducts />
        </Suspense>
    )
}

function AdminProducts() {
    const router = useRouter()
    const pathname = usePathname()
    const searchParams = useSearchParams()

    // ---- URL state: shareable, and Back restores the list the admin was looking at ----
    const view: AdminView = isView(searchParams.get("view")) ? (searchParams.get("view") as AdminView) : "all"
    const category = searchParams.get("cat") ?? ""
    const stock: StockFilter = isStock(searchParams.get("stock")) ? (searchParams.get("stock") as StockFilter) : "all"
    const sort: AdminSort = isSort(searchParams.get("sort")) ? (searchParams.get("sort") as AdminSort) : "recent"
    const pageParam = Math.max(1, Number.parseInt(searchParams.get("page") ?? "1", 10) || 1)
    const [query, setQuery] = useState(searchParams.get("q") ?? "")

    const setParams = useCallback(
        (patch: Record<string, string | number | null>) => {
            const next = new URLSearchParams(searchParams.toString())
            for (const [key, value] of Object.entries(patch)) {
                const defaults: Record<string, string> = { view: "all", stock: "all", sort: "recent", page: "1" }
                if (value === null || value === "" || String(value) === defaults[key]) next.delete(key)
                else next.set(key, String(value))
            }
            if (!("page" in patch)) next.delete("page")
            const qs = next.toString()
            router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false })
        },
        [pathname, router, searchParams],
    )

    // Search filters instantly; the URL follows a moment later
    useEffect(() => {
        const current = searchParams.get("q") ?? ""
        if (query.trim() === current) return
        const t = setTimeout(() => setParams({ q: query.trim() || null }), 300)
        return () => clearTimeout(t)
    }, [query, searchParams, setParams])

    // ---- Data ----
    const [products, setProducts] = useState<Row[]>([])
    const [archived, setArchived] = useState<Row[] | null>(null)
    const [categories, setCategories] = useState<AdminCategory[]>([])
    const [loading, setLoading] = useState(true)
    const [isModalOpen, setIsModalOpen] = useState(false)
    const [editingProduct, setEditingProduct] = useState<Product | null>(null)
    const [importOpen, setImportOpen] = useState(false)
    const [busyId, setBusyId] = useState<string | null>(null)
    const [selected, setSelected] = useState<Set<string>>(new Set())
    const [bulkBusy, setBulkBusy] = useState(false)
    const [confirm, confirmDialog] = useConfirm()

    const fetchProducts = useCallback(async () => {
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
    }, [])

    const fetchArchived = useCallback(async () => {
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
    }, [])

    const fetchCategories = useCallback(async () => {
        try {
            const res = await fetch("/api/admin/categories")
            if (res.ok) setCategories((await res.json()).categories || [])
        } catch {
            // the filter just shows fewer options
        }
    }, [])

    useEffect(() => {
        fetchProducts()
        fetchCategories()
    }, [fetchProducts, fetchCategories])

    useEffect(() => {
        if (view === "archived" && archived === null) fetchArchived()
    }, [view, archived, fetchArchived])

    const reloadAll = useCallback(async () => {
        setArchived(null)
        await Promise.all([fetchProducts(), fetchCategories()])
    }, [fetchProducts, fetchCategories])

    // Selection belongs to one view
    const viewRef = useRef(view)
    useEffect(() => {
        if (viewRef.current !== view) {
            viewRef.current = view
            setSelected(new Set())
        }
    }, [view])

    // ---- Category options ----
    const filterGroups = useMemo(() => {
        const cats = categories.filter((c) => isBaseCategory(c.slug) || c.as_category > 0)
        const cols = categories.filter((c) => !isBaseCategory(c.slug) && c.as_category === 0 && c.as_collection > 0)
        return { cats, cols }
    }, [categories])
    const assignable = useMemo(
        () => ({
            cats: categories.filter((c) => isBaseCategory(c.slug) || c.as_collection === 0),
            cols: categories.filter((c) => !isBaseCategory(c.slug) && c.as_category === 0),
        }),
        [categories],
    )

    // ---- Filtered list ----
    const filters: AdminFilters = { view, q: query, category, stock, sort }
    const source = view === "archived" ? archived || [] : products
    const filtered = useMemo(
        () => filterAdminProducts([...source], filters),
        // eslint-disable-next-line react-hooks/exhaustive-deps
        [source, view, query, category, stock, sort],
    )
    const totalPages = Math.max(1, Math.ceil(filtered.length / ADMIN_PAGE_SIZE))
    const page = Math.min(pageParam, totalPages)
    const pageRows = filtered.slice((page - 1) * ADMIN_PAGE_SIZE, page * ADMIN_PAGE_SIZE)
    const hasFilters = Boolean(query.trim() || category || stock !== "all")

    const counts: Record<AdminView, number | null> = {
        all: products.length,
        active: products.filter((p) => statusOf(p) === "active").length,
        draft: products.filter((p) => statusOf(p) === "draft").length,
        archived: archived ? archived.length : null,
    }
    const listLoading = loading || (view === "archived" && archived === null)

    // ---- Selection ----
    const visibleIds = new Set(filtered.map((p) => p.id))
    const selectedIds = [...selected].filter((id) => visibleIds.has(id))
    const pageAllSelected = pageRows.length > 0 && pageRows.every((p) => selected.has(p.id))
    const pageSomeSelected = pageRows.some((p) => selected.has(p.id))

    const toggleOne = (id: string) =>
        setSelected((prev) => {
            const next = new Set(prev)
            if (next.has(id)) next.delete(id)
            else next.add(id)
            return next
        })
    const togglePage = () =>
        setSelected((prev) => {
            const next = new Set(prev)
            if (pageAllSelected) pageRows.forEach((p) => next.delete(p.id))
            else pageRows.forEach((p) => next.add(p.id))
            return next
        })
    const selectAllFiltered = () => setSelected(new Set(filtered.slice(0, MAX_BULK).map((p) => p.id)))

    // ---- Actions ----
    const handleSave = async (formData: Partial<Product>) => {
        try {
            const method = formData.id ? "PUT" : "POST"
            const res = await fetch("/api/admin/products", {
                method,
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(formData),
            })

            if (res.status === 207) {
                // Saved, but something (the options) was not: keep the admin informed
                toast.warning(await errorFrom(res, "Producto guardado con avisos"))
                fetchProducts()
                fetchCategories()
                setIsModalOpen(false)
            } else if (res.ok) {
                const isDraft = formData.status === "draft"
                toast.success(
                    formData.id
                        ? "Cambios guardados"
                        : isDraft ? "Borrador creado: no se muestra en la tienda" : "Producto publicado en la tienda"
                )
                fetchProducts()
                fetchCategories()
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
        const ok = await confirm({
            title: `¿Archivar "${product.name}"?`,
            description: 'Dejará de mostrarse en la tienda. Podrás restaurarlo desde "Archivados" y los pedidos conservan su historial.',
            confirmLabel: "Archivar",
            tone: "danger",
        })
        if (!ok) return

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

    const handleDuplicate = async (product: Product) => {
        setBusyId(product.id)
        try {
            const res = await fetch("/api/admin/products/duplicate", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ id: product.id }),
            })
            if (!res.ok) {
                toast.error(await errorFrom(res, "No se pudo duplicar el producto"))
                return
            }
            const { product: copy } = (await res.json()) as { product: Product }
            await fetchProducts()
            toast.success(`Creado "${copy.name}" como borrador`, {
                description: "Cambia el nombre, el SKU y las fotos antes de publicarlo.",
                action: { label: "Editar", onClick: () => { setEditingProduct(copy); setIsModalOpen(true) } },
            })
        } catch {
            toast.error("Error de conexión")
        } finally {
            setBusyId(null)
        }
    }

    const runBulk = async (action: BulkAction, value?: string | null) => {
        const ids = selectedIds.slice(0, MAX_BULK)
        if (ids.length === 0) return
        const n = ids.length
        const plural = n === 1 ? "producto" : "productos"
        if (
            action === "archive" &&
            !(await confirm({
                title: `¿Archivar ${n} ${plural}?`,
                description: 'Dejarán de mostrarse en la tienda. Podrás restaurarlos desde "Archivados".',
                confirmLabel: `Archivar ${n}`,
                tone: "danger",
            }))
        ) return
        if (
            action === "publish" &&
            !(await confirm({ title: `¿Publicar ${n} ${plural} en la tienda?`, description: "Se verán en la tienda en unos segundos.", confirmLabel: `Publicar ${n}` }))
        ) return

        setBulkBusy(true)
        try {
            const res = await fetch("/api/admin/products/bulk", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ ids, action, value }),
            })
            if (!res.ok) {
                toast.error(await errorFrom(res, "No se pudo aplicar la acción"))
                return
            }
            const { updated, skipped } = (await res.json()) as { updated: number; skipped: number }
            const done: Record<BulkAction, string> = {
                publish: "publicados",
                draft: "pasados a borrador",
                archive: "archivados",
                restore: "restaurados como borrador",
                feature: "destacados",
                unfeature: "sin destacar",
                set_category: "con la nueva categoría",
                set_collection: value ? "con la nueva colección" : "sin colección",
            }
            toast.success(`${updated} ${updated === 1 ? "producto" : "productos"} ${done[action]}`, {
                description: skipped ? `${skipped} no se pudieron cambiar.` : undefined,
            })
            setSelected(new Set())
            await reloadAll()
            if (view === "archived") fetchArchived()
        } catch {
            toast.error("Error de conexión")
        } finally {
            setBulkBusy(false)
        }
    }

    const clearFilters = () => {
        setQuery("")
        setParams({ q: null, cat: null, stock: null })
    }

    const from = filtered.length === 0 ? 0 : (page - 1) * ADMIN_PAGE_SIZE + 1
    const to = Math.min(page * ADMIN_PAGE_SIZE, filtered.length)

    return (
        <div className="space-y-8 admin-animate-in">
            {/* Header Section */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-serif font-light text-black uppercase tracking-tighter">Inventario <span className="font-bold">de Productos</span></h1>
                    <p className="text-[10px] text-black/60 uppercase tracking-[0.3em] font-bold mt-1">Gestión de stock y catálogo comercial</p>
                </div>
                <div className="flex flex-wrap items-center gap-3">
                    <Button asChild variant="outline" className="h-12 px-5 gap-2 rounded-none border-black/15 text-[10px] uppercase tracking-widest font-bold">
                        <a href="/api/admin/products/export" download>
                            <Download className="h-4 w-4" aria-hidden="true" />
                            Exportar CSV
                        </a>
                    </Button>
                    <Button
                        variant="outline"
                        onClick={() => setImportOpen(true)}
                        className="h-12 px-5 gap-2 rounded-none border-black/15 text-[10px] uppercase tracking-widest font-bold"
                    >
                        <Upload className="h-4 w-4" aria-hidden="true" />
                        Importar precios y stock
                    </Button>
                    <Button
                        onClick={() => { setEditingProduct(null); setIsModalOpen(true); }}
                        className="admin-btn-primary h-12 px-6 gap-2"
                    >
                        <Plus className="h-4 w-4" aria-hidden="true" />
                        Nuevo Producto
                    </Button>
                </div>
            </div>

            {/* Views */}
            <div role="tablist" aria-label="Filtrar por estado" className="flex flex-wrap gap-2">
                {VIEWS.map((v) => (
                    <button
                        key={v.id}
                        type="button"
                        role="tab"
                        aria-selected={view === v.id}
                        onClick={() => setParams({ view: v.id })}
                        className={cn(
                            "h-10 px-4 text-[10px] uppercase tracking-[0.2em] font-bold border transition-colors",
                            view === v.id ? "bg-black text-white border-black" : "bg-white text-black/70 border-black/10 hover:border-black"
                        )}
                    >
                        {v.label}{counts[v.id] !== null && <span className="ml-2 opacity-60">{counts[v.id]}</span>}
                    </button>
                ))}
            </div>

            {/* Search and filters */}
            <div className="flex flex-col xl:flex-row xl:items-center gap-3">
                <div className="relative w-full xl:max-w-sm">
                    <Search className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-black/50" aria-hidden="true" />
                    <input
                        type="search"
                        aria-label="Buscar por nombre, SKU o enlace"
                        placeholder="Buscar por nombre o SKU..."
                        value={query}
                        onChange={(e) => setQuery(e.target.value)}
                        className="admin-input pl-12 h-12"
                    />
                </div>
                <div className="flex flex-wrap items-center gap-3">
                    <select
                        aria-label="Filtrar por categoría o colección"
                        value={category}
                        onChange={(e) => setParams({ cat: e.target.value || null })}
                        className={selectClass}
                    >
                        <option value="">Todas las categorías</option>
                        <option value="none">Sin categoría</option>
                        {filterGroups.cats.length > 0 && (
                            <optgroup label="Categorías">
                                {filterGroups.cats.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                            </optgroup>
                        )}
                        {filterGroups.cols.length > 0 && (
                            <optgroup label="Colecciones">
                                {filterGroups.cols.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                            </optgroup>
                        )}
                    </select>
                    <select
                        aria-label="Filtrar por stock"
                        value={stock}
                        onChange={(e) => setParams({ stock: e.target.value })}
                        className={selectClass}
                    >
                        {STOCK_FILTERS.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
                    </select>
                    <select
                        aria-label="Ordenar"
                        value={sort}
                        onChange={(e) => setParams({ sort: e.target.value })}
                        className={selectClass}
                    >
                        {ADMIN_SORTS.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
                    </select>
                    {hasFilters && (
                        <button
                            type="button"
                            onClick={clearFilters}
                            className="h-12 px-3 inline-flex items-center gap-1.5 text-[10px] uppercase tracking-widest font-bold text-black/70 hover:text-black underline underline-offset-4"
                        >
                            <X className="h-3.5 w-3.5" aria-hidden="true" /> Limpiar filtros
                        </button>
                    )}
                </div>
            </div>

            {/* Bulk action bar */}
            {selectedIds.length > 0 && (
                <div
                    role="region"
                    aria-label="Acciones para los productos seleccionados"
                    className="sticky top-2 z-20 flex flex-wrap items-center gap-2 bg-black text-white px-4 py-3 shadow-xl"
                >
                    <p className="text-[11px] uppercase tracking-widest font-bold mr-2" aria-live="polite">
                        {selectedIds.length} {selectedIds.length === 1 ? "seleccionado" : "seleccionados"}
                    </p>
                    {pageAllSelected && filtered.length > pageRows.length && selectedIds.length < Math.min(filtered.length, MAX_BULK) && (
                        <button type="button" onClick={selectAllFiltered} className="text-[11px] underline underline-offset-4 mr-2 hover:opacity-80">
                            Seleccionar los {Math.min(filtered.length, MAX_BULK)} filtrados
                        </button>
                    )}
                    <span className="flex-1" />
                    {bulkBusy && <Loader2 className="h-4 w-4 animate-spin" aria-label="Aplicando" />}
                    {view === "archived" ? (
                        <BulkButton disabled={bulkBusy} onClick={() => runBulk("restore")}>Restaurar</BulkButton>
                    ) : (
                        <>
                            <BulkButton disabled={bulkBusy} onClick={() => runBulk("publish")}>Publicar</BulkButton>
                            <BulkButton disabled={bulkBusy} onClick={() => runBulk("draft")}>Borrador</BulkButton>
                            <BulkButton disabled={bulkBusy} onClick={() => runBulk("feature")}>Destacar</BulkButton>
                            <BulkButton disabled={bulkBusy} onClick={() => runBulk("unfeature")}>Quitar destacado</BulkButton>
                            <select
                                aria-label="Asignar categoría a los seleccionados"
                                value=""
                                disabled={bulkBusy}
                                onChange={(e) => e.target.value && runBulk("set_category", e.target.value)}
                                className="h-9 bg-white/10 border border-white/20 px-2 text-[10px] uppercase tracking-widest font-bold text-white [&>option]:text-black"
                            >
                                <option value="">Categoría…</option>
                                {assignable.cats.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                            </select>
                            <select
                                aria-label="Asignar colección a los seleccionados"
                                value=""
                                disabled={bulkBusy}
                                onChange={(e) => {
                                    const v = e.target.value
                                    if (v) runBulk("set_collection", v === "none" ? null : v)
                                }}
                                className="h-9 bg-white/10 border border-white/20 px-2 text-[10px] uppercase tracking-widest font-bold text-white [&>option]:text-black"
                            >
                                <option value="">Colección…</option>
                                <option value="none">Sin colección</option>
                                {assignable.cols.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                            </select>
                            <BulkButton disabled={bulkBusy} onClick={() => runBulk("archive")} danger>Archivar</BulkButton>
                        </>
                    )}
                    <button
                        type="button"
                        onClick={() => setSelected(new Set())}
                        aria-label="Quitar la selección"
                        className="h-9 w-9 inline-flex items-center justify-center hover:bg-white/10"
                    >
                        <X className="h-4 w-4" aria-hidden="true" />
                    </button>
                </div>
            )}

            {/* Products Table */}
            <div className="bg-white border border-black/5 rounded-none shadow-sm overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full">
                        <caption className="sr-only">Productos del catálogo</caption>
                        <thead>
                            <tr className="bg-[#F9FAFB] border-b border-black/5">
                                <th scope="col" className="pl-6 pr-2 py-5 w-10">
                                    <input
                                        type="checkbox"
                                        aria-label="Seleccionar los productos de esta página"
                                        checked={pageAllSelected}
                                        ref={(el) => { if (el) el.indeterminate = !pageAllSelected && pageSomeSelected }}
                                        onChange={togglePage}
                                        disabled={listLoading || pageRows.length === 0}
                                        className="h-4 w-4 accent-black cursor-pointer"
                                    />
                                </th>
                                <th scope="col" className="px-4 py-5 text-left text-[9px] font-bold text-black/60 uppercase tracking-[0.2em]">Producto</th>
                                <th scope="col" className="px-4 py-5 text-left text-[9px] font-bold text-black/60 uppercase tracking-[0.2em]">Categoría</th>
                                <th scope="col" className="px-4 py-5 text-left text-[9px] font-bold text-black/60 uppercase tracking-[0.2em]">Precio</th>
                                <th scope="col" className="px-4 py-5 text-left text-[9px] font-bold text-black/60 uppercase tracking-[0.2em]">Stock</th>
                                <th scope="col" className="px-4 py-5 text-left text-[9px] font-bold text-black/60 uppercase tracking-[0.2em]">Estado</th>
                                <th scope="col" className="px-6 py-5 text-right text-[9px] font-bold text-black/60 uppercase tracking-[0.2em]">Acciones</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-black/5">
                            {listLoading ? (
                                Array(5).fill(0).map((_, i) => (
                                    <tr key={i} className="animate-pulse">
                                        <td colSpan={7} className="px-6 py-8">
                                            <div className="h-12 bg-black/5 rounded-none w-full" />
                                        </td>
                                    </tr>
                                ))
                            ) : pageRows.length === 0 ? (
                                <tr>
                                    <td colSpan={7} className="px-6 py-24 text-center">
                                        <Package className="h-14 w-14 text-black/10 mx-auto mb-6" strokeWidth={1} aria-hidden="true" />
                                        <p className="text-[10px] text-black/60 uppercase tracking-[0.3em] font-bold">
                                            {hasFilters ? "Ningún producto coincide con los filtros" : view === "archived" ? "No hay productos archivados" : view === "draft" ? "No hay borradores" : "No hay productos"}
                                        </p>
                                        {hasFilters && (
                                            <button type="button" onClick={clearFilters} className="mt-4 text-xs underline underline-offset-4 text-black/70 hover:text-black">
                                                Limpiar filtros
                                            </button>
                                        )}
                                    </td>
                                </tr>
                            ) : (
                                pageRows.map((product) => {
                                    const status = statusOf(product)
                                    const low = isLowStock(product)
                                    const busy = busyId === product.id
                                    const isSelected = selected.has(product.id)
                                    return (
                                        <tr key={product.id} className={cn("admin-table-row group", status !== "active" && "bg-black/1", isSelected && "bg-sand/30")}>
                                            <td className="pl-6 pr-2 py-6">
                                                <input
                                                    type="checkbox"
                                                    aria-label={`Seleccionar ${product.name}`}
                                                    checked={isSelected}
                                                    onChange={() => toggleOne(product.id)}
                                                    className="h-4 w-4 accent-black cursor-pointer"
                                                />
                                            </td>
                                            <td className="px-4 py-6">
                                                <div className="flex items-center gap-5">
                                                    <div className={cn("relative h-16 w-16 bg-black/5 border border-black/5 rounded-none overflow-hidden shrink-0 group-hover:border-black/10 transition-all", status === "archived" && "opacity-50")}>
                                                        {product.image_url ? (
                                                            <Image src={product.image_url} alt="" fill className="object-cover transition-transform duration-500 group-hover:scale-110" sizes="64px" />
                                                        ) : (
                                                            <Package className="h-6 w-6 text-black/20 m-auto absolute inset-0" aria-hidden="true" />
                                                        )}
                                                    </div>
                                                    <div>
                                                        <p className="text-sm font-bold text-black uppercase tracking-tight flex items-center gap-2">
                                                            {product.name}
                                                            {product.featured && (
                                                                <Star className="h-3.5 w-3.5 fill-current text-amber-600 shrink-0" aria-label="Destacado" />
                                                            )}
                                                        </p>
                                                        <p className="text-[9px] text-black/60 uppercase tracking-[0.2em] font-bold mt-1">SKU: {product.sku || '—'}</p>
                                                        {(product.variants?.length ?? 0) > 0 && (
                                                            <p className="text-[10px] text-black/70 mt-1">
                                                                {product.variants!.length} {product.variants!.length === 1 ? "opción" : "opciones"}
                                                                {product.variant_label ? ` de ${product.variant_label.toLowerCase()}` : ""}
                                                            </p>
                                                        )}
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="px-4 py-6">
                                                <p className="text-xs text-black">{product.category?.name ?? <span className="text-black/50">Sin categoría</span>}</p>
                                                {product.collection?.name && (
                                                    <p className="text-[10px] text-black/60 mt-0.5">{product.collection.name}</p>
                                                )}
                                            </td>
                                            <td className="px-4 py-6">
                                                <p className="text-sm font-bold text-black whitespace-nowrap">S/ {Number(product.price).toFixed(2)}</p>
                                                {product.compare_at_price ? (
                                                    Number(product.compare_at_price) > Number(product.price) ? (
                                                        <p className="text-[11px] text-black/50 line-through">S/ {Number(product.compare_at_price).toFixed(2)}</p>
                                                    ) : (
                                                        // Older data: the store ignores it, and saving asks to fix it
                                                        <p className="text-[10px] text-amber-700 font-bold" title="El precio antes de la oferta debe ser mayor que el precio. La tienda no muestra esta oferta.">
                                                            Revisar oferta (S/ {Number(product.compare_at_price).toFixed(2)})
                                                        </p>
                                                    )
                                                ) : null}
                                            </td>
                                            <td className="px-4 py-6">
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
                                            <td className="px-4 py-4">
                                                {status === "archived" ? (
                                                    <span className="admin-badge text-[9px] bg-black/5 text-black/60">Archivado</span>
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
                                                <div className="flex items-center justify-end gap-2">
                                                    {status === "archived" ? (
                                                        <Button
                                                            variant="ghost"
                                                            disabled={busy}
                                                            onClick={() => handleRestore(product)}
                                                            className="h-10 px-4 gap-2 rounded-none bg-black/5 border border-black/5 hover:bg-black hover:text-white text-black/70 text-[10px] uppercase tracking-widest font-bold"
                                                        >
                                                            <ArchiveRestore className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
                                                            Restaurar
                                                        </Button>
                                                    ) : (
                                                        <>
                                                            <RowButton label={`Editar ${product.name}`} title="Editar" onClick={() => { setEditingProduct(product); setIsModalOpen(true); }}>
                                                                <Pencil className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
                                                            </RowButton>
                                                            <RowButton label={`Duplicar ${product.name}`} title="Duplicar como borrador" disabled={busy} onClick={() => handleDuplicate(product)}>
                                                                {busy ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : <Copy className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />}
                                                            </RowButton>
                                                            <Button
                                                                variant="ghost"
                                                                size="icon"
                                                                disabled={busy}
                                                                onClick={() => handleArchive(product)}
                                                                aria-label={`Archivar ${product.name}`}
                                                                title="Archivar"
                                                                className="h-10 w-10 rounded-none bg-red-50 border border-red-100 hover:bg-red-600 hover:text-white text-red-600 transition-all"
                                                            >
                                                                <Archive className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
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

                {/* Pagination */}
                {!listLoading && filtered.length > 0 && (
                    <nav aria-label="Páginas de productos" className="flex flex-wrap items-center justify-between gap-3 px-6 py-4 border-t border-black/5">
                        <p className="text-[11px] text-black/70">
                            Mostrando <strong>{from}–{to}</strong> de <strong>{filtered.length}</strong>
                        </p>
                        {totalPages > 1 && (
                            <div className="flex items-center gap-2">
                                <button
                                    type="button"
                                    onClick={() => setParams({ page: page - 1 })}
                                    disabled={page <= 1}
                                    aria-label="Página anterior"
                                    className="h-9 w-9 inline-flex items-center justify-center border border-black/10 hover:border-black disabled:opacity-30 disabled:pointer-events-none"
                                >
                                    <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                                </button>
                                <span className="text-[11px] text-black/70 px-2" aria-current="page">
                                    Página {page} de {totalPages}
                                </span>
                                <button
                                    type="button"
                                    onClick={() => setParams({ page: page + 1 })}
                                    disabled={page >= totalPages}
                                    aria-label="Página siguiente"
                                    className="h-9 w-9 inline-flex items-center justify-center border border-black/10 hover:border-black disabled:opacity-30 disabled:pointer-events-none"
                                >
                                    <ChevronRight className="h-4 w-4" aria-hidden="true" />
                                </button>
                            </div>
                        )}
                    </nav>
                )}
            </div>

            {isModalOpen && (
                <ProductModal
                    product={editingProduct}
                    isOpen={isModalOpen}
                    onClose={() => { setIsModalOpen(false); setEditingProduct(null); }}
                    onSave={handleSave}
                />
            )}

            {confirmDialog}
            <ProductImportDialog open={importOpen} onOpenChange={setImportOpen} onApplied={reloadAll} />
        </div>
    )
}

function BulkButton({ children, onClick, disabled, danger }: { children: React.ReactNode; onClick: () => void; disabled?: boolean; danger?: boolean }) {
    return (
        <button
            type="button"
            onClick={onClick}
            disabled={disabled}
            className={cn(
                "h-9 px-3 text-[10px] uppercase tracking-widest font-bold border transition-colors disabled:opacity-40",
                danger ? "border-red-400/60 text-red-200 hover:bg-red-600 hover:text-white hover:border-red-600" : "border-white/25 hover:bg-white hover:text-black",
            )}
        >
            {children}
        </button>
    )
}

function RowButton({ children, label, title, onClick, disabled }: { children: React.ReactNode; label: string; title: string; onClick: () => void; disabled?: boolean }) {
    return (
        <Button
            variant="ghost"
            size="icon"
            disabled={disabled}
            onClick={onClick}
            aria-label={label}
            title={title}
            className="h-10 w-10 rounded-none bg-black/5 border border-black/5 hover:bg-black hover:text-white text-black/60 transition-all"
        >
            {children}
        </Button>
    )
}
