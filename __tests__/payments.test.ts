// @vitest-environment node
import { createHmac } from "crypto"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"

vi.mock("server-only", () => ({}))

import { signOrderToken, verifyOrderToken } from "@/lib/order-token"
import { getIzypayHashKey, verifyIzypaySignature, type IzypayConfig } from "@/lib/izypay"

describe("order tokens", () => {
  const original = { ...process.env }

  beforeEach(() => {
    process.env.ORDER_TOKEN_SECRET = "test-secret"
  })

  afterEach(() => {
    process.env = { ...original }
  })

  it("accepts the token issued for the same order", () => {
    const id = "6f1c2c1e-5b3a-4c1d-9a7e-2f1b3c4d5e6f"
    expect(verifyOrderToken(id, signOrderToken(id))).toBe(true)
  })

  it("rejects a token issued for another order, or a missing token", () => {
    const token = signOrderToken("order-a")
    expect(verifyOrderToken("order-b", token)).toBe(false)
    expect(verifyOrderToken("order-a", null)).toBe(false)
    expect(verifyOrderToken("order-a", "short")).toBe(false)
  })

  it("refuses to sign without a configured secret", () => {
    delete process.env.ORDER_TOKEN_SECRET
    delete process.env.NEXTAUTH_SECRET
    expect(() => signOrderToken("order-a")).toThrow()
  })
})

describe("izypay signatures", () => {
  const config: IzypayConfig = {
    merchantId: "123",
    publicKey: "pub",
    clientSecret: "rest-password",
    hmacKey: "hmac-key",
    apiUrl: "https://api.micuentaweb.pe",
  }

  it("picks the key according to kr-hash-key", () => {
    expect(getIzypayHashKey("password", config)).toBe("rest-password")
    expect(getIzypayHashKey("sha256_hmac", config)).toBe("hmac-key")
    expect(getIzypayHashKey("unknown", config)).toBeNull()
    expect(getIzypayHashKey("sha256_hmac", { ...config, hmacKey: null })).toBeNull()
  })

  it("verifies a kr-answer signed with the right key only", () => {
    const answer = JSON.stringify({ orderStatus: "PAID", orderDetails: { orderId: "NZ-1", orderTotalAmount: 5000 } })
    const hash = createHmac("sha256", "hmac-key").update(answer).digest("hex")
    expect(verifyIzypaySignature(answer, hash, "hmac-key")).toBe(true)
    expect(verifyIzypaySignature(answer, hash, "rest-password")).toBe(false)
    expect(verifyIzypaySignature(answer.replace("5000", "1"), hash, "hmac-key")).toBe(false)
  })
})
