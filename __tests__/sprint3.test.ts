import { describe, expect, it } from "vitest"
import { decodeEntities, sanitizeObject, sanitizeString } from "@/features/studio/lib/sanitizer"
import { canArchive, canTransition, shippingMessage } from "@/lib/order-status"
import { generateCSSVariables } from "@/features/studio/lib/css-variables"
import { DEFAULT_STUDIO_CONFIG } from "@/features/studio/lib/config-defaults"

describe("Studio sanitizer", () => {
  it("keeps text as typed: React escapes it when rendering", () => {
    expect(sanitizeString("Joyas & Más \"únicas\" de O'Brien")).toBe("Joyas & Más \"únicas\" de O'Brien")
  })

  it("repairs text escaped by earlier publishes, however many times", () => {
    expect(decodeEntities("Joyas &amp;amp;amp; Más")).toBe("Joyas & Más")
    expect(sanitizeString("https://x.com/?a=1&amp;b=2")).toBe("https://x.com/?a=1&b=2")
  })

  it("is idempotent", () => {
    const once = sanitizeString("<b>Hola</b> & adiós")
    expect(sanitizeString(once)).toBe(once)
  })

  it("removes markup and script URLs", () => {
    expect(sanitizeString('<img src=x onerror="alert(1)">Collar')).toBe("Collar")
    expect(sanitizeString("<script>alert(1)</script>")).toBe("alert(1)")
    expect(sanitizeString("javascript:alert(1)")).toBe("alert(1)")
    expect(sanitizeString("2 < 3")).toBe("2  3")
  })

  it("walks nested objects and arrays", () => {
    expect(sanitizeObject({ a: ["x &amp; y", { b: "<i>z</i>" }], n: 3 })).toEqual({ a: ["x & y", { b: "z" }], n: 3 })
  })
})

describe("Theme CSS variables", () => {
  it("keeps a valid easing curve (parentheses used to be stripped)", () => {
    expect(generateCSSVariables(DEFAULT_STUDIO_CONFIG)).toContain("--studio-ease-luxury: cubic-bezier(0.16, 1, 0.3, 1);")
  })

  it("applies the accent to the storefront and rejects non-hex values", () => {
    const css = generateCSSVariables({
      ...DEFAULT_STUDIO_CONFIG,
      theme: { ...DEFAULT_STUDIO_CONFIG.theme, colors: { ...DEFAULT_STUDIO_CONFIG.theme.colors, accent: "red;}body{display:none" } },
    })
    expect(css).toContain("--accent: #C9A84C;")
    expect(css).not.toContain("display:none")
  })
})

describe("Order status rules", () => {
  it("allows the normal flow and cancelling before shipping", () => {
    expect(canTransition("pending", "processing")).toBe(true)
    expect(canTransition("processing", "shipped")).toBe(true)
    expect(canTransition("shipped", "delivered")).toBe(true)
    expect(canTransition("pending", "cancelled")).toBe(true)
    expect(canTransition("processing", "cancelled")).toBe(true)
  })

  it("blocks reopening, skipping steps and cancelling shipped goods", () => {
    expect(canTransition("cancelled", "processing")).toBe(false)
    expect(canTransition("delivered", "pending")).toBe(false)
    expect(canTransition("pending", "delivered")).toBe(false)
    expect(canTransition("shipped", "cancelled")).toBe(false)
    expect(canTransition("pending", "refunded")).toBe(false)
  })

  it("archives only finished orders", () => {
    expect(canArchive("delivered")).toBe(true)
    expect(canArchive("cancelled")).toBe(true)
    expect(canArchive("processing")).toBe(false)
  })

  it("builds the shipping notice with carrier and tracking", () => {
    const text = shippingMessage({ id: "abc12345-x", order_number: "NZ-1001", shipping_full_name: "Ana Pérez", carrier: "Olva Courier", tracking_number: "OL123" })
    expect(text).toContain("Hola Ana")
    expect(text).toContain("NZ-1001")
    expect(text).toContain("Olva Courier")
    expect(text).toContain("OL123")
  })
})
