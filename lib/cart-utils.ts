import type { Product } from "@/lib/types"

/** Safety cap for pieces without a stock number (and for very large stocks) */
export const MAX_PER_ITEM = 20

/** How many units of a piece can be in the bag: its stock, never more than MAX_PER_ITEM */
export function maxQuantityFor(product: Pick<Product, "stock_quantity" | "in_stock">): number {
    if (product.in_stock === false) return 0
    const stock = Number(product.stock_quantity)
    if (!Number.isFinite(stock) || product.stock_quantity == null) return MAX_PER_ITEM
    return Math.max(0, Math.min(Math.floor(stock), MAX_PER_ITEM))
}

/** Whole number between 0 and the piece's maximum */
export function clampQuantity(product: Pick<Product, "stock_quantity" | "in_stock">, quantity: number): number {
    const q = Number.isFinite(quantity) ? Math.floor(quantity) : 0
    return Math.max(0, Math.min(q, maxQuantityFor(product)))
}
