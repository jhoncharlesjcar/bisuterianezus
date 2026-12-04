import { describe, expect, it } from "vitest"
import {
  activeVariants,
  cartLineKey,
  cartLineName,
  cartLinePrice,
  cartLineStock,
  cleanVariantsInput,
  defaultVariant,
  hasVariants,
  lineName,
  priceRange,
  variantPrice,
} from "@/lib/variants"
import { planProductImport } from "@/lib/product-admin"
import { maxQuantityFor } from "@/lib/cart-utils"
import type { Product, ProductVariant } from "@/lib/types"

const v = (id: string, over: Partial<ProductVariant> = {}): ProductVariant => ({
  id,
  product_id: "p1",
  name: id,
  stock_quantity: 3,
  position: 0,
  is_active: true,
  ...over,
})

const product = (over: Record<string, unknown> = {}) =>
  ({
    id: "p1",
    name: "Collar Perla",
    slug: "collar-perla",
    price: 50,
    stock_quantity: 6,
    in_stock: true,
    low_stock_threshold: 5,
    ...over,
  }) as unknown as Product

describe("Options of a piece", () => {
  const variants = [
    v("50 cm", { position: 2, stock_quantity: 0 }),
    v("40 cm", { position: 0, stock_quantity: 0 }),
    v("45 cm", { position: 1, price: 60 }),
    v("oculta", { position: 3, is_active: false }),
  ]

  it("lists active options in panel order", () => {
    expect(activeVariants(product({ variants })).map((x) => x.name)).toEqual(["40 cm", "45 cm", "50 cm"])
    expect(hasVariants(product({ variants }))).toBe(true)
    expect(hasVariants(product())).toBe(false)
    expect(hasVariants(product({ has_variants: true }))).toBe(true)
  })

  it("starts on the first option that can be bought", () => {
    expect(defaultVariant(product({ variants }))?.name).toBe("45 cm")
    expect(defaultVariant(product({ variants: [v("a", { stock_quantity: 0 })] }))?.name).toBe("a")
    expect(defaultVariant(product())).toBeNull()
  })

  it("uses the option's price, or the piece's when it has none", () => {
    const p = product({ variants })
    expect(variantPrice(p, variants[2])).toBe(60)
    expect(variantPrice(p, variants[0])).toBe(50)
    expect(variantPrice(p, null)).toBe(50)
    expect(priceRange(p)).toEqual({ min: 50, max: 60 })
    expect(priceRange(product())).toEqual({ min: 50, max: 50 })
  })
})

describe("Bag lines", () => {
  const p = product({ variant_label: "Largo" })
  const short = v("40", { name: "40 cm", stock_quantity: 2 })
  const long = v("45", { name: "45 cm", price: 60, stock_quantity: 0 })

  it("keeps the same piece in two options as two lines", () => {
    expect(cartLineKey({ product: p })).toBe("p1")
    expect(cartLineKey({ product: p, variant: short })).toBe("p1:40")
    expect(cartLineKey({ product: p, variant: long })).not.toBe(cartLineKey({ product: p, variant: short }))
  })

  it("prices, names and limits each line by its option", () => {
    expect(cartLinePrice({ product: p, variant: long })).toBe(60)
    expect(cartLineName({ product: p, variant: short })).toBe("Collar Perla — 40 cm")
    expect(lineName("Aro", null)).toBe("Aro")
    expect(maxQuantityFor(cartLineStock({ product: p, variant: short }))).toBe(2)
    expect(maxQuantityFor(cartLineStock({ product: p, variant: long }))).toBe(0)
    expect(maxQuantityFor(cartLineStock({ product: p }))).toBe(6)
  })
})

describe("Options typed in the panel", () => {
  it("cleans names, keeps order and drops a price equal to the piece's", () => {
    const res = cleanVariantsInput(
      [
        { name: "  45   cm ", stock_quantity: 2, price: 50 },
        { name: "50 cm", stock_quantity: 0, price: "62.5", sku: " COL-50 ", is_active: false },
      ],
      50,
    )
    expect("variants" in res && res.variants).toEqual([
      { id: undefined, name: "45 cm", sku: null, price: null, stock_quantity: 2, is_active: true, position: 0 },
      { id: undefined, name: "50 cm", sku: "COL-50", price: 62.5, stock_quantity: 0, is_active: false, position: 1 },
    ])
  })

  it("rejects empty, repeated or invalid options", () => {
    const err = (raw: unknown[]) => {
      const r = cleanVariantsInput(raw, 50)
      return "error" in r ? r.error : null
    }
    expect(err([{ name: "", stock_quantity: 1 }])).toContain("no tiene nombre")
    expect(err([{ name: "S", stock_quantity: 1 }, { name: "s", stock_quantity: 1 }])).toContain("repetida")
    expect(err([{ name: "S", stock_quantity: -1 }])).toContain("Stock no válido")
    expect(err([{ name: "S", stock_quantity: 1.5 }])).toContain("Stock no válido")
    expect(err([{ name: "S", stock_quantity: 1, price: 0 }])).toContain("Precio no válido")
    expect(err([{ name: "A", sku: "x1", stock_quantity: 1 }, { name: "B", sku: "X1", stock_quantity: 1 }])).toContain("SKU")
    expect(err(Array.from({ length: 31 }, (_, i) => ({ name: `o${i}`, stock_quantity: 1 })))).toContain("Máximo")
  })

  it("keeps the id of an existing option and ignores anything else", () => {
    const id = "123e4567-e89b-42d3-a456-426614174000"
    const res = cleanVariantsInput([{ id, name: "S", stock_quantity: 1 }, { id: "hack", name: "M", stock_quantity: 1 }], 50)
    expect("variants" in res && res.variants.map((x) => x.id)).toEqual([id, undefined])
    expect(cleanVariantsInput(null, 50)).toEqual({ variants: [] })
  })
})

describe("Stock import with options", () => {
  it("asks to change each option's stock instead of the piece's total", () => {
    const plan = planProductImport(
      [
        ["ID", "Stock"],
        ["p1", "9"],
      ],
      [product({ has_variants: true })],
    )
    expect(plan.errors[0].message).toContain("cada opción")
  })
})
