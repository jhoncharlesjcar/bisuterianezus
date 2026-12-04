/**
 * Product variants (largo, talla, baño, color…): one option per row with its own stock,
 * SKU and, optionally, price. Pure helpers shared by the store, the bag, the order API
 * and the panel.
 */
import type { CartItem, Product, ProductVariant } from "@/lib/types"

/** Names the panel suggests for the option; any other text is allowed */
export const VARIANT_LABELS = ["Largo", "Talla", "Baño", "Color", "Medida", "Modelo"] as const

export const MAX_VARIANTS = 30

/** Active options in their panel order */
export function activeVariants(product: Pick<Product, "variants">): ProductVariant[] {
    return (product.variants ?? [])
        .filter((v) => v.is_active !== false)
        .sort((a, b) => (a.position ?? 0) - (b.position ?? 0) || a.name.localeCompare(b.name, "es"))
}

export const hasVariants = (product: Pick<Product, "variants" | "has_variants">) =>
    activeVariants(product).length > 0 || (product.has_variants === true && !product.variants)

export const variantPrice = (product: Pick<Product, "price">, variant?: Pick<ProductVariant, "price"> | null) =>
    Number(variant?.price ?? product.price) || 0

/** First option with stock, so the product page starts on something that can be bought */
export function defaultVariant(product: Pick<Product, "variants">): ProductVariant | null {
    const list = activeVariants(product)
    return list.find((v) => v.stock_quantity > 0) ?? list[0] ?? null
}

/** "S/ 45.00" or "S/ 45.00 – S/ 60.00" when options cost different */
export function priceRange(product: Pick<Product, "price" | "variants">): { min: number; max: number } {
    const list = activeVariants(product)
    if (list.length === 0) return { min: Number(product.price), max: Number(product.price) }
    const prices = list.map((v) => variantPrice(product, v))
    return { min: Math.min(...prices), max: Math.max(...prices) }
}

export const lineName = (productName: string, variantName?: string | null) =>
    variantName ? `${productName} — ${variantName}` : productName

// ---------------------------------------------------------------------------
// Bag lines: the same piece in two lengths is two lines
// ---------------------------------------------------------------------------

export const cartLineKey = (item: Pick<CartItem, "product" | "variant">) =>
    item.variant ? `${item.product.id}:${item.variant.id}` : item.product.id

export const cartLinePrice = (item: Pick<CartItem, "product" | "variant">) => variantPrice(item.product, item.variant)

export const cartLineName = (item: Pick<CartItem, "product" | "variant">) => lineName(item.product.name, item.variant?.name)

/** What limits the quantity of a line: the option's stock, or the piece's */
export function cartLineStock(item: Pick<CartItem, "product" | "variant">): Pick<Product, "stock_quantity" | "in_stock"> {
    if (item.variant) {
        return { stock_quantity: item.variant.stock_quantity, in_stock: item.variant.stock_quantity > 0 && item.variant.is_active !== false }
    }
    return item.product
}

// ---------------------------------------------------------------------------
// Panel input
// ---------------------------------------------------------------------------

export interface VariantInput {
    id?: string
    name: string
    sku?: string | null
    price?: number | null
    stock_quantity: number
    is_active?: boolean
}

/** Checks the options typed in the panel. Returns the cleaned list or an error message. */
export function cleanVariantsInput(
    raw: unknown,
    productPrice: number,
): { variants: (VariantInput & { position: number })[] } | { error: string } {
    if (!Array.isArray(raw)) return { variants: [] }
    if (raw.length > MAX_VARIANTS) return { error: `Máximo ${MAX_VARIANTS} opciones por pieza.` }
    const seen = new Set<string>()
    const skus = new Set<string>()
    const out: (VariantInput & { position: number })[] = []
    for (const [i, item] of raw.entries()) {
        const v = (item ?? {}) as Record<string, unknown>
        const name = String(v.name ?? "").trim().replace(/\s+/g, " ")
        if (!name) return { error: `La opción ${i + 1} no tiene nombre.` }
        if (name.length > 60) return { error: `"${name.slice(0, 20)}…" es demasiado largo (máx. 60).` }
        const key = name.toLowerCase()
        if (seen.has(key)) return { error: `La opción "${name}" está repetida.` }
        seen.add(key)

        const sku = String(v.sku ?? "").trim() || null
        if (sku) {
            if (skus.has(sku.toLowerCase())) return { error: `El SKU ${sku} está repetido.` }
            skus.add(sku.toLowerCase())
        }

        const rawPrice = v.price
        const price = rawPrice === null || rawPrice === undefined || rawPrice === "" ? null : Number(rawPrice)
        if (price !== null && (!Number.isFinite(price) || price <= 0 || price > 100000)) {
            return { error: `Precio no válido en "${name}".` }
        }

        const stock = Number(v.stock_quantity ?? 0)
        if (!Number.isInteger(stock) || stock < 0 || stock > 100000) return { error: `Stock no válido en "${name}" (número entero, 0 o más).` }

        out.push({
            id: typeof v.id === "string" && /^[0-9a-f-]{36}$/i.test(v.id) ? v.id : undefined,
            name,
            sku,
            // Same price as the piece = no override, so changing the piece's price moves it too
            price: price !== null && price !== Number(productPrice) ? Math.round(price * 100) / 100 : null,
            stock_quantity: stock,
            is_active: v.is_active !== false,
            position: i,
        })
    }
    return { variants: out }
}
