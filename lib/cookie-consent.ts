"use client"

import { useSyncExternalStore } from "react"

/**
 * Consentimiento de cookies de medición y marketing (GA, GTM, Meta, TikTok, Hotjar).
 * Mientras no haya un "accepted" explícito, esos scripts no se cargan (Ley 29733).
 * Las cookies técnicas (sesión, carrito) no dependen de este consentimiento.
 */
export type CookieConsent = "accepted" | "declined"

const STORAGE_KEY = "cookie-consent"
const CHANGE_EVENT = "nezus:cookie-consent-change"
const OPEN_EVENT = "nezus:open-cookie-settings"

export function getCookieConsent(): CookieConsent | null {
    if (typeof window === "undefined") return null
    try {
        const value = window.localStorage.getItem(STORAGE_KEY)
        return value === "accepted" || value === "declined" ? value : null
    } catch {
        return null
    }
}

export function setCookieConsent(value: CookieConsent) {
    const previous = getCookieConsent()
    try {
        window.localStorage.setItem(STORAGE_KEY, value)
    } catch {
        // Private mode without storage: the choice lasts for this page view only
    }
    window.dispatchEvent(new Event(CHANGE_EVENT))
    // Tracking scripts that already ran cannot be unloaded; a reload starts clean without them
    if (previous === "accepted" && value === "declined") window.location.reload()
}

export function openCookieSettings() {
    window.dispatchEvent(new Event(OPEN_EVENT))
}

export function onOpenCookieSettings(callback: () => void) {
    window.addEventListener(OPEN_EVENT, callback)
    return () => window.removeEventListener(OPEN_EVENT, callback)
}

function subscribe(callback: () => void) {
    window.addEventListener(CHANGE_EVENT, callback)
    window.addEventListener("storage", callback) // other tabs
    return () => {
        window.removeEventListener(CHANGE_EVENT, callback)
        window.removeEventListener("storage", callback)
    }
}

/** Current choice; `null` while undecided (and during server rendering). */
export function useCookieConsent(): CookieConsent | null {
    return useSyncExternalStore(subscribe, getCookieConsent, () => null)
}
