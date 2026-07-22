import crypto from "crypto"

export interface IzypayConfig {
  merchantId: string
  publicKey: string
  clientSecret: string
  apiUrl: string
}

/**
 * Retrieves Izypay API configurations from environment variables.
 * Fallbacks to standard demo credentials for development.
 */
export function getIzypayConfig(): IzypayConfig {
  return {
    merchantId: process.env.IZYPAY_MERCHANT_ID || "80103138",
    publicKey: process.env.IZYPAY_PUBLIC_KEY || "80103138:publickey_DEMOPUBLICKEY__dummy__",
    clientSecret: process.env.IZYPAY_CLIENT_SECRET || "demo-client-secret-12345",
    apiUrl: process.env.IZYPAY_API_URL || "https://api.micuentaweb.pe",
  }
}

/**
 * Generates the Basic Auth header value for Izypay REST API requests.
 */
export function getIzypayAuthHeader(config: IzypayConfig): string {
  // Authentication requires username = merchantId, password = clientSecret (or testPassword in Sandbox)
  const credentials = `${config.merchantId}:${config.clientSecret}`
  return `Basic ${Buffer.from(credentials).toString("base64")}`
}

/**
 * Computes the HMAC-SHA256 signature for verification.
 * The payload is the string representation of 'kr-answer' (or webhook answer).
 */
export function computeIzypaySignature(payload: string, key: string): string {
  return crypto
    .createHmac("sha256", key)
    .update(payload)
    .digest("hex")
}

/**
 * Verifies if the returned signature (kr-hash) matches the computed hash.
 */
export function verifyIzypaySignature(krAnswer: string, krHash: string, clientSecret: string): boolean {
  const calculatedHash = computeIzypaySignature(krAnswer, clientSecret)
  return calculatedHash === krHash
}
