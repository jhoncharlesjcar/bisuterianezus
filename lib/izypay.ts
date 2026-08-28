import crypto from "crypto"

export interface IzypayConfig {
  merchantId: string
  publicKey: string
  clientSecret: string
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
  const apiUrl = process.env.IZYPAY_API_URL || "https://api.micuentaweb.pe"

  if (!merchantId || !publicKey || !clientSecret) {
    throw new Error(
      "Izypay credentials are not configured. Set IZYPAY_MERCHANT_ID, IZYPAY_PUBLIC_KEY, and IZYPAY_CLIENT_SECRET."
    )
  }

  return { merchantId, publicKey, clientSecret, apiUrl }
}

/**
 * Generates the Basic Auth header value for Izypay REST API requests.
 */
export function getIzypayAuthHeader(config: IzypayConfig): string {
  const credentials = `${config.merchantId}:${config.clientSecret}`
  return `Basic ${Buffer.from(credentials).toString("base64")}`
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
