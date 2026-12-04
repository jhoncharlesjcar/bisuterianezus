/**
 * Cash on delivery is only offered where the store delivers by hand: Lima Metropolitana
 * (province 1501). Shared by the checkout (to grey out the option) and the order API.
 */
export const CASH_ON_DELIVERY_PROVINCES = ["1501"]

export const CASH_ON_DELIVERY_AREA_LABEL = "Lima Metropolitana"

/** District UBIGEO (6 digits) inside the cash-on-delivery area */
export function isCashOnDeliveryUbigeo(ubigeo: unknown): boolean {
    return typeof ubigeo === "string" && /^\d{6}$/.test(ubigeo) && CASH_ON_DELIVERY_PROVINCES.includes(ubigeo.slice(0, 4))
}

/**
 * While the address is being filled: unknown yet → still offered; a province or district
 * outside the area → not offered.
 */
export function cashOnDeliveryAvailable(input: { provinceCode?: string | null; ubigeo?: string | null; regionKey?: string | null }): boolean {
    if (input.ubigeo) return isCashOnDeliveryUbigeo(input.ubigeo)
    if (input.provinceCode) return CASH_ON_DELIVERY_PROVINCES.includes(input.provinceCode)
    if (input.regionKey) return input.regionKey === "lima"
    return true
}
