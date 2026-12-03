import "server-only"
import { createHmac, timingSafeEqual } from "crypto"

/**
 * Signed access token for guest orders (confirmation page, receipt, payment session).
 * Guests have no session, so possession of this HMAC over the order UUID is what proves
 * they placed the order. Order numbers (NZ-YYYYMMDD-XXXX) are guessable and never enough.
 */
function getSecret(): string {
    const secret = process.env.ORDER_TOKEN_SECRET || process.env.NEXTAUTH_SECRET
    if (!secret) {
        throw new Error("ORDER_TOKEN_SECRET (o NEXTAUTH_SECRET) no está configurado. Es obligatorio para pedidos de invitados.")
    }
    return secret
}

export function signOrderToken(orderId: string): string {
    return createHmac("sha256", getSecret()).update(orderId).digest("hex").slice(0, 32)
}

export function verifyOrderToken(orderId: string, token: string | null | undefined): boolean {
    if (!token) return false
    const expected = Buffer.from(signOrderToken(orderId), "utf-8")
    const received = Buffer.from(token, "utf-8")
    return expected.length === received.length && timingSafeEqual(expected, received)
}
