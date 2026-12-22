import crypto from "crypto"

export interface IzypayConfig {
  merchantId: string
  publicKey: string
  clientSecret: string
  /** HMAC-SHA-256 key from the Back Office; signs the browser return (kr-hash-key = sha256_hmac) */
  hmacKey: string | null
  apiUrl: string
}

/**
 * Retrieves Izypay API configurations from environment variables.
 * Throws if required credentials are missing (no silent demo fallback).
 */
export function getIzypayConfig(): IzypayConfig {
  const merchantId = process.env.IZYPAY_MERCHANT_ID
  const publicKey = process.env.IZYPAY_PUBLIC_KEY
  const clientSecret = process.env.IZYPAY_CLIENT_SECRET
  const hmacKey = process.env.IZYPAY_HMAC_KEY || null
  const apiUrl = process.env.IZYPAY_API_URL || "https://api.micuentaweb.pe"

  if (!merchantId || !publicKey || !clientSecret) {
    throw new Error(
      "Izypay credentials are not configured. Set IZYPAY_MERCHANT_ID, IZYPAY_PUBLIC_KEY, and IZYPAY_CLIENT_SECRET."
    )
  }

  return { merchantId, publicKey, clientSecret, hmacKey, apiUrl }
}

// The IPN can still confirm earlier payments using the REST password alone.
// New checkout sessions need both channels before reserving inventory.
export function getIzypayCheckoutConfig(): IzypayConfig | null {
  try {
    const config = getIzypayConfig()
    return config.hmacKey?.trim() ? config : null
  } catch {
    return null
  }
}

export const CARD_UNAVAILABLE = "El pago con tarjeta no está disponible en este momento. Elige otro método de pago."

/**
 * Generates the Basic Auth header value for Izypay REST API requests.
 */
export function getIzypayAuthHeader(config: IzypayConfig): string {
  const credentials = `${config.merchantId}:${config.clientSecret}`
  return `Basic ${Buffer.from(credentials).toString("base64")}`
}

/**
 * Izypay signs with a different key depending on the channel (kr-hash-key):
 * - "password"    → IPN server-to-server notification, signed with the REST password
 * - "sha256_hmac" → browser return (kr-post-url-success), signed with the HMAC-SHA-256 key
 */
export function getIzypayHashKey(krHashKey: string | null | undefined, config: IzypayConfig): string | null {
  if (krHashKey === "password") return config.clientSecret
  if (krHashKey === "sha256_hmac") return config.hmacKey
  return null
}

/**
 * Computes the HMAC-SHA256 signature for verification.
 */
export function computeIzypaySignature(payload: string, key: string): string {
  return crypto
    .createHmac("sha256", key)
    .update(payload)
    .digest("hex")
}

/**
 * Verifies if the returned signature (kr-hash) matches the computed hash.
 * Uses timing-safe comparison to prevent timing attacks.
 */
export function verifyIzypaySignature(krAnswer: string, krHash: string, clientSecret: string): boolean {
  const calculatedHash = computeIzypaySignature(krAnswer, clientSecret)

  // Both must be the same length for timingSafeEqual
  const calcBuffer = Buffer.from(calculatedHash, "utf-8")
  const hashBuffer = Buffer.from(krHash, "utf-8")

  if (calcBuffer.length !== hashBuffer.length) {
    return false
  }

  return crypto.timingSafeEqual(calcBuffer, hashBuffer)
}
