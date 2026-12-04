/**
 * Catalog tools of the admin panel that do not touch the database: list filters and
 * sorting, the product CSV layout, and the plan for a price/stock import.
 */
import type { Product, ProductStatus } from "@/lib/types"
import { cleanCell } from "@/lib/csv"

export type AdminView = "all" | "active" | "draft" | "archived"
export type StockFilter = "all" | "low" | "out"
export type AdminSort = "recent" | "name" | "price-asc" | "price-desc" | "stock-asc"

export const ADMIN_PAGE_SIZE = 25

export const ADMIN_SORTS: { value: AdminSort; label: string }[] = [
    { value: "recent", label: "Más recientes" },
    { value: "name", label: "Nombre (A–Z)" },
    { value: "price-asc", label: "Precio: menor a mayor" },
    { value: "price-desc", label: "Precio: mayor a menor" },
    { value: "stock-asc", label: "Stock: menor a mayor" },
]

/** Products saved before migration 20261204 have no status: they are live */
export const statusOf = (p: Pick<Product, "is_deleted" | "status">): ProductStatus =>
    p.is_deleted ? "archived" : p.status ?? "active"

export const isLowStock = (p: Pick<Product, "stock_quantity" | "low_stock_threshold">) =>
    p.stock_quantity <= (p.low_stock_threshold ?? 5)

/** Lowercase without accents, for searching "anillo dorado" in "Anillo Dorádo" */
export const foldText = (s: string | null | undefined) =>
    (s ?? "").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase()

export interface AdminFilters {
    view: AdminView
    q: string
    /** category or collection id; "" = any; "none" = without category */
    category: string
    stock: StockFilter
    sort: AdminSort
}

type ListedProduct = Product & { category?: { id: string; name: string } | null; collection?: { id: string; name: string } | null }

export function filterAdminProducts<T extends ListedProduct>(products: T[], f: AdminFilters): T[] {
    const q = foldText(f.q.trim())
    const list = products.filter((p) => {
        const status = statusOf(p)
        if (f.view === "active" && status !== "active") return false
        if (f.view === "draft" && status !== "draft") return false
        if (f.category === "none" && p.category_id) return false
        if (f.category && f.category !== "none" && p.category_id !== f.category && p.collection_id !== f.category) return false
        if (f.stock === "out" && p.stock_quantity > 0) return false
        if (f.stock === "low" && !(p.stock_quantity > 0 && isLowStock(p))) return false
        if (!q) return true
        return foldText(p.name).includes(q) || foldText(p.sku).includes(q) || foldText(p.slug).includes(q)
    })
    const byNumber = (get: (p: T) => number, dir: 1 | -1) => (a: T, b: T) => (get(a) - get(b)) * dir
    switch (f.sort) {
        case "name":
            return list.sort((a, b) => a.name.localeCompare(b.name, "es"))
        case "price-asc":
            return list.sort(byNumber((p) => Number(p.price), 1))
        case "price-desc":
            return list.sort(byNumber((p) => Number(p.price), -1))
        case "stock-asc":
            return list.sort(byNumber((p) => Number(p.stock_quantity), 1))
        default:
            return list
    }
}

// ---------------------------------------------------------------------------
// CSV
// ---------------------------------------------------------------------------

export const PRODUCT_CSV_HEADER = [
    "ID", "SKU", "Nombre", "Enlace", "Estado", "Categoría", "Colección",
    "Precio", "Precio antes", "Stock", "Aviso stock bajo", "Destacado", "Descripción corta", "Imagen",
] as const

const STATUS_LABEL: Record<ProductStatus, string> = { active: "Activo", draft: "Borrador", archived: "Archivado" }

export function productCsvRow(p: ListedProduct): unknown[] {
    return [
        p.id,
        p.sku ?? "",
        p.name,
        p.slug,
        STATUS_LABEL[statusOf(p)],
        p.category?.name ?? "",
        p.collection?.name ?? "",
        Number(p.price).toFixed(2),
        p.compare_at_price ? Number(p.compare_at_price).toFixed(2) : "",
        p.stock_quantity,
        p.low_stock_threshold ?? 5,
        p.featured ? "Sí" : "No",
        p.short_description ?? "",
        p.image_url ?? "",
    ]
}

/** "50", "50.5", "50,50" and "S/ 1,234.50" → number; "" → null; anything else → NaN */
export function parseMoney(raw: string): number | null {
    const v = raw.replace(/s\/\.?/i, "").replace(/\s/g, "")
    if (v === "") return null
    let normalized = v
    if (v.includes(",") && v.includes(".")) normalized = v.lastIndexOf(",") > v.lastIndexOf(".") ? v.replace(/\./g, "").replace(",", ".") : v.replace(/,/g, "")
    else if (v.includes(",")) normalized = /,\d{1,2}$/.test(v) ? v.replace(",", ".") : v.replace(/,/g, "")
    return /^\d+(\.\d+)?$/.test(normalized) ? Number(normalized) : NaN
}

export interface ImportChange {
    id: string
    name: string
    line: number
    changes: { field: "price" | "compare_at_price" | "stock_quantity" | "status"; label: string; from: string; to: string }[]
    update: { price?: number; compare_at_price?: number | null; stock_quantity?: number; status?: ProductStatus }
}

export interface ImportPlan {
    changes: ImportChange[]
    unchanged: number
    errors: { line: number; message: string }[]
}

const norm = (s: string) => foldText(s).replace(/[^a-z]/g, "")
const HEADER_ALIASES: Record<string, string[]> = {
    id: ["id"],
    sku: ["sku", "codigo"],
    price: ["precio", "price"],
    compare: ["precioantes", "preciodecomparacion", "compareatprice", "precioanterior"],
    stock: ["stock", "inventario", "cantidad"],
    status: ["estado", "status"],
}

/**
 * Compares a price/stock spreadsheet with the catalog. Rows are matched by ID, or by SKU
 * when there is no ID. Only the columns present are changed; nothing is written here.
 */
export function planProductImport(rows: string[][], products: Product[]): ImportPlan {
    const plan: ImportPlan = { changes: [], unchanged: 0, errors: [] }
    if (rows.length < 2) {
        plan.errors.push({ line: 1, message: "El archivo no tiene filas de productos." })
        return plan
    }
    const header = rows[0].map(norm)
    const col = (key: string) => header.findIndex((h) => HEADER_ALIASES[key].includes(h))
    const idx = { id: col("id"), sku: col("sku"), price: col("price"), compare: col("compare"), stock: col("stock"), status: col("status") }
    if (idx.id < 0 && idx.sku < 0) {
        plan.errors.push({ line: 1, message: 'Falta la columna "ID" o "SKU" para identificar cada producto.' })
        return plan
    }
    if (idx.price < 0 && idx.compare < 0 && idx.stock < 0 && idx.status < 0) {
        plan.errors.push({ line: 1, message: 'No hay columnas para actualizar: usa "Precio", "Precio antes", "Stock" o "Estado".' })
        return plan
    }

    const byId = new Map(products.map((p) => [p.id, p]))
    const bySku = new Map(products.filter((p) => p.sku).map((p) => [p.sku!.trim().toLowerCase(), p]))
    const seen = new Set<string>()

    rows.slice(1).forEach((r, i) => {
        const line = i + 2
        const cell = (n: number) => (n >= 0 ? cleanCell(r[n]) : "")
        const id = cell(idx.id)
        const sku = cell(idx.sku)
        const product = (id && byId.get(id)) || (sku && bySku.get(sku.toLowerCase())) || undefined
        if (!product) {
            plan.errors.push({ line, message: id || sku ? `No existe un producto con ${id ? `ID ${id}` : `SKU ${sku}`} (o está archivado).` : "Fila sin ID ni SKU." })
            return
        }
        if (seen.has(product.id)) {
            plan.errors.push({ line, message: `"${product.name}" aparece más de una vez; se usa la primera fila.` })
            return
        }
        seen.add(product.id)

        const change: ImportChange = { id: product.id, name: product.name, line, changes: [], update: {} }
        const rowErrors: string[] = []

        let price = Number(product.price)
        if (idx.price >= 0 && cell(idx.price) !== "") {
            const v = parseMoney(cell(idx.price))
            if (v == null || Number.isNaN(v) || v <= 0 || v > 100000) rowErrors.push(`precio "${cell(idx.price)}" no válido`)
            else if (v !== price) {
                change.changes.push({ field: "price", label: "Precio", from: price.toFixed(2), to: v.toFixed(2) })
                change.update.price = v
                price = v
            }
        }
        if (idx.compare >= 0) {
            const raw = cell(idx.compare)
            const v = parseMoney(raw)
            const current = product.compare_at_price ? Number(product.compare_at_price) : null
            if (v !== null && (Number.isNaN(v) || v <= 0)) rowErrors.push(`precio antes "${raw}" no válido`)
            else if (v !== null && v <= price) rowErrors.push(`el precio antes (${v.toFixed(2)}) debe ser mayor que el precio (${price.toFixed(2)})`)
            else if (v !== current) {
                change.changes.push({ field: "compare_at_price", label: "Precio antes", from: current?.toFixed(2) ?? "—", to: v?.toFixed(2) ?? "—" })
                change.update.compare_at_price = v
            }
        }
        if (idx.compare < 0 && change.update.price !== undefined && product.compare_at_price && Number(product.compare_at_price) <= price) {
            rowErrors.push(`con el nuevo precio, su precio antes (${Number(product.compare_at_price).toFixed(2)}) dejaría de ser una oferta: añade la columna "Precio antes" o vacíala`)
        }
        if (idx.stock >= 0 && cell(idx.stock) !== "") {
            const raw = cell(idx.stock)
            const v = Number(raw)
            if (!/^\d+$/.test(raw) || v > 100000) rowErrors.push(`stock "${raw}" no válido (número entero, 0 o más)`)
            else if (v !== product.stock_quantity && product.has_variants) {
                rowErrors.push("tiene opciones (variantes): cambia el stock de cada opción en el panel")
            } else if (v !== product.stock_quantity) {
                change.changes.push({ field: "stock_quantity", label: "Stock", from: String(product.stock_quantity), to: String(v) })
                change.update.stock_quantity = v
            }
        }
        if (idx.status >= 0 && cell(idx.status) !== "") {
            const raw = foldText(cell(idx.status))
            const v: ProductStatus | null = raw === "activo" || raw === "active" ? "active" : raw === "borrador" || raw === "draft" ? "draft" : null
            if (!v) rowErrors.push(`estado "${cell(idx.status)}" no válido (Activo o Borrador)`)
            else if (v !== statusOf(product)) {
                change.changes.push({ field: "status", label: "Estado", from: STATUS_LABEL[statusOf(product)], to: STATUS_LABEL[v] })
                change.update.status = v
            }
        }

        if (rowErrors.length) plan.errors.push({ line, message: `${product.name}: ${rowErrors.join("; ")}.` })
        else if (change.changes.length) plan.changes.push(change)
        else plan.unchanged++
    })
    return plan
}
