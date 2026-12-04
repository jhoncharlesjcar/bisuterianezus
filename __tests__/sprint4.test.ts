import { describe, expect, it } from "vitest"
import { normalizeSpecs, specRows, SPEC_FIELDS } from "@/lib/product-specs"
import { cleanGiftMessage, getGiftWrap } from "@/lib/store-settings"

describe("Ficha técnica", () => {
  it("keeps known fields, trimmed, and drops empty or unknown ones", () => {
    expect(
      normalizeSpecs({ material: "  Plata 925 ", finish: "", weight: "   ", color: "rojo", closure: 3 })
    ).toEqual({ material: "Plata 925" })
  })

  it("ignores anything that is not an object", () => {
    expect(normalizeSpecs(null)).toEqual({})
    expect(normalizeSpecs("material")).toEqual({})
    expect(normalizeSpecs(["a"])).toEqual({})
  })

  it("caps each field at its maximum length", () => {
    const max = SPEC_FIELDS.find((f) => f.key === "weight")!.max
    expect(normalizeSpecs({ weight: "x".repeat(max + 50) }).weight).toHaveLength(max)
  })

  it("lists the rows in page order, leaving care for its own section", () => {
    expect(specRows({ care: "Sin agua", dimensions: "4 cm", material: "Acero" })).toEqual([
      { label: "Material", value: "Acero" },
      { label: "Medidas", value: "4 cm" },
    ])
    expect(specRows(undefined)).toEqual([])
  })
})

describe("Empaque de regalo", () => {
  it("is off unless the store turns it on", () => {
    expect(getGiftWrap(null)).toEqual({ enabled: false, price: 0 })
    expect(getGiftWrap({ gift_wrap_enabled: null, gift_wrap_price: "5" }).enabled).toBe(false)
  })

  it("reads the price from text or number and rejects invalid amounts", () => {
    expect(getGiftWrap({ gift_wrap_enabled: true, gift_wrap_price: "7.50" })).toEqual({ enabled: true, price: 7.5 })
    expect(getGiftWrap({ gift_wrap_enabled: true, gift_wrap_price: -3 }).price).toBe(0)
    expect(getGiftWrap({ gift_wrap_enabled: true, gift_wrap_price: "abc" }).price).toBe(0)
  })

  it("cleans the card message: no tags, collapsed blank lines, 200 characters", () => {
    expect(cleanGiftMessage("  <b>Feliz</b> día  ")).toBe("Feliz día")
    expect(cleanGiftMessage("Hola\r\n\r\n\r\n\r\nmamá")).toBe("Hola\n\nmamá")
    expect(cleanGiftMessage("a".repeat(300))).toHaveLength(200)
    expect(cleanGiftMessage(42)).toBe("")
  })
})
