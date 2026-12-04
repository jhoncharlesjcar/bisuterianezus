/**
 * Reglas comerciales editables desde Panel → Configuración → Envíos y pagos.
 * Los valores por defecto se usan mientras la migración 20261203_store_settings.sql
 * no se haya ejecutado o el campo esté vacío.
 */
export const DEFAULT_FREE_SHIPPING_THRESHOLD = 100
export const DEFAULT_SHIPPING_COST = 10

export interface ShippingRules {
    freeShippingThreshold: number
    shippingCost: number
}

type ConfigLike = {
    free_shipping_threshold?: number | string | null
    shipping_cost?: number | string | null
    gift_wrap_enabled?: boolean | null
    gift_wrap_price?: number | string | null
} | null | undefined

function toAmount(value: unknown, fallback: number): number {
    const n = typeof value === "string" ? Number(value) : value
    return typeof n === "number" && Number.isFinite(n) && n >= 0 ? n : fallback
}

export function getShippingRules(config: ConfigLike): ShippingRules {
    return {
        freeShippingThreshold: toAmount(config?.free_shipping_threshold, DEFAULT_FREE_SHIPPING_THRESHOLD),
        shippingCost: toAmount(config?.shipping_cost, DEFAULT_SHIPPING_COST),
    }
}

export function calculateShipping(subtotal: number, rules: ShippingRules): number {
    return subtotal >= rules.freeShippingThreshold ? 0 : rules.shippingCost
}

/** "S/100" or "S/99.90" for copy such as "Envío gratis desde S/100". */
export function formatThreshold(amount: number): string {
    return `S/${Number.isInteger(amount) ? amount : amount.toFixed(2)}`
}

export interface GiftWrapRules {
    enabled: boolean
    price: number
}

/** Empaque de regalo: off until the store turns it on in Configuración → Envíos y pagos */
export function getGiftWrap(config: ConfigLike): GiftWrapRules {
    return {
        enabled: config?.gift_wrap_enabled === true,
        price: toAmount(config?.gift_wrap_price, 0),
    }
}

/** Gift message for the card: plain text, one paragraph per line, at most 200 characters */
export function cleanGiftMessage(input: unknown): string {
    if (typeof input !== "string") return ""
    return input.replace(/<[^>]*>/g, "").replace(/[<>]/g, "").replace(/\r/g, "").replace(/\n{3,}/g, "\n\n").trim().slice(0, 200)
}
