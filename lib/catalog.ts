/**
 * Catalog navigation shared by the shop, the menus, the sitemap and the breadcrumbs.
 * Categories and collections live in the same `categories` table: a row is a
 * "collection" when products point to it through `collection_id` only.
 */
import type { Category } from "@/lib/types"

/** Categories with their own page (/aretes, /collares…); they are always listed */
export const BASE_CATEGORY_SLUGS = ["aretes", "collares", "pulseras", "carteras"] as const

export const PAGE_SIZE = 24

export const SORT_OPTIONS = [
    { value: "featured", label: "Relevancia" },
    { value: "newest", label: "Novedades" },
    { value: "price-asc", label: "Precio: de menor a mayor" },
    { value: "price-desc", label: "Precio: de mayor a menor" },
] as const

export type SortValue = (typeof SORT_OPTIONS)[number]["value"]

export interface ShopCategory extends Category {
    kind: "category" | "collection"
    product_count: number
}

export function isBaseCategory(slug?: string | null): boolean {
    return !!slug && (BASE_CATEGORY_SLUGS as readonly string[]).includes(slug)
}

/** Where a category or collection lives: its own page, or the shop filtered by it */
export function categoryHref(slug: string): string {
    return isBaseCategory(slug) ? `/${slug}` : `/tienda?category=${encodeURIComponent(slug)}`
}

/**
 * Turns the categories table plus each product's category_id / collection_id into
 * what the store shows: the base categories always, anything else only if it has
 * visible products. Base categories come first in their fixed order, then by name.
 */
export function buildShopCategories(
    categories: Category[],
    products: { category_id?: string | null; collection_id?: string | null }[]
): ShopCategory[] {
    const asCategory = new Map<string, number>()
    const asCollection = new Map<string, number>()
    for (const p of products) {
        if (p.category_id) asCategory.set(p.category_id, (asCategory.get(p.category_id) ?? 0) + 1)
        if (p.collection_id) asCollection.set(p.collection_id, (asCollection.get(p.collection_id) ?? 0) + 1)
    }
    const order = (slug: string) => {
        const i = (BASE_CATEGORY_SLUGS as readonly string[]).indexOf(slug)
        return i === -1 ? BASE_CATEGORY_SLUGS.length : i
    }
    return categories
        .filter((c) => c && c.slug)
        .map((c) => {
            const catCount = asCategory.get(c.id) ?? 0
            const colCount = asCollection.get(c.id) ?? 0
            const kind: ShopCategory["kind"] = isBaseCategory(c.slug) || catCount > 0 || colCount === 0 ? "category" : "collection"
            return { ...c, kind, product_count: catCount + colCount }
        })
        .filter((c) => isBaseCategory(c.slug) || c.product_count > 0)
        .sort((a, b) => order(a.slug) - order(b.slug) || a.name.localeCompare(b.name, "es"))
}

export interface ShopFilters {
    search: string
    category: string
    sort: SortValue
    /** null = no lower / upper bound */
    min: number | null
    max: number | null
}

type ParamsLike = { get(name: string): string | null }

const toBound = (v: string | null): number | null => {
    if (v == null || v.trim() === "") return null
    const n = Number(v)
    return Number.isFinite(n) && n >= 0 ? Math.round(n) : null
}

/** Reads the shop state from the URL; unknown or malformed values fall back to the defaults */
export function parseShopParams(params: ParamsLike, defaultCategory = "todos"): ShopFilters {
    const sort = params.get("sort")
    const min = toBound(params.get("min"))
    const max = toBound(params.get("max"))
    return {
        search: (params.get("search") ?? params.get("q") ?? "").trim().slice(0, 80),
        category: isBaseCategory(defaultCategory) ? defaultCategory : (params.get("category") || defaultCategory).trim(),
        sort: SORT_OPTIONS.some((o) => o.value === sort) ? (sort as SortValue) : "featured",
        min: min && min > 0 ? min : null,
        max: max != null && (min == null || max >= min) ? max : null,
    }
}

/**
 * The URL for a shop state. Base categories keep their own page; everything else is
 * /tienda with only the non-default values, so links stay short and shareable.
 */
export function shopHref(filters: ShopFilters): string {
    const params = new URLSearchParams()
    const base = isBaseCategory(filters.category)
    if (!base && filters.category && filters.category !== "todos") params.set("category", filters.category)
    if (filters.search) params.set("search", filters.search)
    if (filters.sort !== "featured") params.set("sort", filters.sort)
    if (filters.min != null) params.set("min", String(filters.min))
    if (filters.max != null) params.set("max", String(filters.max))
    const qs = params.toString()
    return `${base ? `/${filters.category}` : "/tienda"}${qs ? `?${qs}` : ""}`
}

/**
 * PostgREST `or()` filter for a free-text search over name and description, or null
 * when nothing searchable is left. Characters that would break the filter syntax
 * (commas, parentheses, quotes, backslashes) or act as wildcards are removed.
 */
export function searchFilter(term: string): string | null {
    const clean = term
        .replace(/[,()"'\\%_*:]/g, " ")
        .replace(/\s+/g, " ")
        .trim()
        .slice(0, 80)
    if (!clean) return null
    // "corazon" must find "Corazón": in words of 4+ letters each vowel matches any single
    // character (accented or not); short words stay exact so they do not match everything
    const pattern = clean
        .split(" ")
        .map((w) => (w.length >= 4 ? w.replace(/[aeiouáéíóúü]/gi, "_") : w))
        .join(" ")
    return `name.ilike."%${pattern}%",description.ilike."%${pattern}%",short_description.ilike."%${pattern}%"`
}

/** Menu groups: categories (base pages and any category with products) and collections */
export function splitMenuCategories<T extends Category & { kind?: ShopCategory["kind"] }>(categories: T[]) {
    const valid = categories.filter((c) => c && c.slug)
    const isMain = (c: T) => isBaseCategory(c.slug) || c.kind === "category"
    return { main: valid.filter(isMain), collections: valid.filter((c) => !isMain(c)) }
}
