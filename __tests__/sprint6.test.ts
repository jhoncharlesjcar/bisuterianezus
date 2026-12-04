import { describe, expect, it } from "vitest"
import { cleanCell, csvCell, parseCsv, toCsv } from "@/lib/csv"
import {
  filterAdminProducts,
  parseMoney,
  planProductImport,
  productCsvRow,
  PRODUCT_CSV_HEADER,
  type AdminFilters,
} from "@/lib/product-admin"
import type { Product } from "@/lib/types"

const product = (over: Record<string, unknown>): Product =>
  ({
    id: "p1",
    name: "Aretes Luna",
    slug: "aretes-luna",
    sku: "AR-001",
    price: 50,
    compare_at_price: null,
    stock_quantity: 10,
    low_stock_threshold: 5,
    status: "active",
    is_deleted: false,
    featured: false,
    category_id: "cat-a",
    collection_id: null,
    ...over,
  }) as unknown as Product

const filters = (over: Partial<AdminFilters> = {}): AdminFilters => ({
  view: "all",
  q: "",
  category: "",
  stock: "all",
  sort: "recent",
  ...over,
})

describe("CSV", () => {
  it("quotes cells and neutralises formulas", () => {
    expect(csvCell('Collar "Sol"')).toBe('"Collar ""Sol"""')
    expect(csvCell("=HYPERLINK(1)")).toBe(`"'=HYPERLINK(1)"`)
    expect(csvCell(null)).toBe('""')
    expect(cleanCell("'-5")).toBe("-5")
    expect(cleanCell("  50 ")).toBe("50")
  })

  it("round-trips what it writes, with BOM, quotes and line breaks", () => {
    const text = toCsv([
      ["ID", "Nombre", "Descripción"],
      ["p1", "Aretes; Luna", 'Dos líneas\ny "comillas"'],
    ])
    expect(text.charCodeAt(0)).toBe(0xfeff)
    expect(parseCsv(text)).toEqual([
      ["ID", "Nombre", "Descripción"],
      ["p1", "Aretes; Luna", 'Dos líneas\ny "comillas"'],
    ])
  })

  it("detects comma and tab separators and drops blank lines", () => {
    expect(parseCsv("ID,Precio\r\np1,50\r\n\r\n")).toEqual([["ID", "Precio"], ["p1", "50"]])
    expect(parseCsv("ID\tStock\np1\t3")).toEqual([["ID", "Stock"], ["p1", "3"]])
  })

  it("exports one row per product in header order", () => {
    const row = productCsvRow({ ...product({ featured: true, compare_at_price: 70 }), category: { id: "cat-a", name: "Aretes", slug: "aretes", created_at: "" } })
    expect(row).toHaveLength(PRODUCT_CSV_HEADER.length)
    expect(row.slice(4, 12)).toEqual(["Activo", "Aretes", "", "50.00", "70.00", 10, 5, "Sí"])
  })
})

describe("parseMoney", () => {
  it("reads the formats people type in Peru", () => {
    expect(parseMoney("50")).toBe(50)
    expect(parseMoney("50,50")).toBe(50.5)
    expect(parseMoney("S/ 1,234.50")).toBe(1234.5)
    expect(parseMoney("1.234,50")).toBe(1234.5)
    expect(parseMoney("S/. 89.90")).toBe(89.9)
    expect(parseMoney("")).toBeNull()
    expect(parseMoney("gratis")).toBeNaN()
    expect(parseMoney("-5")).toBeNaN()
  })
})

describe("Price and stock import plan", () => {
  const catalog = [
    product({}),
    product({ id: "p2", name: "Collar Sol", slug: "collar-sol", sku: "CO-002", price: 80, compare_at_price: 100, stock_quantity: 2 }),
    product({ id: "p3", name: "Pulsera Mar", slug: "pulsera-mar", sku: null, price: 40, status: "draft" }),
  ]

  it("lists only real changes, matching by ID or SKU", () => {
    const plan = planProductImport(
      [
        ["ID", "SKU", "Precio", "Stock", "Estado"],
        ["", "ar-001", "55", "10", "Activo"],
        ["p2", "", "80", "5", "activo"],
        ["p3", "", "40,00", "10", "Borrador"],
      ],
      catalog,
    )
    expect(plan.errors).toEqual([])
    expect(plan.unchanged).toBe(1)
    expect(plan.changes.map((c) => [c.id, c.update])).toEqual([
      ["p1", { price: 55 }],
      ["p2", { stock_quantity: 5 }],
    ])
    expect(plan.changes[0].changes[0]).toMatchObject({ label: "Precio", from: "50.00", to: "55.00" })
  })

  it("rejects invalid values row by row without stopping the rest", () => {
    const plan = planProductImport(
      [
        ["ID", "Precio", "Stock", "Estado"],
        ["p1", "0", "", ""],
        ["p2", "", "-1", ""],
        ["p3", "", "", "Archivado"],
        ["nope", "10", "", ""],
        ["p1", "60", "", ""],
      ],
      catalog,
    )
    expect(plan.changes).toEqual([])
    expect(plan.errors.map((e) => e.line)).toEqual([2, 3, 4, 5, 6])
    expect(plan.errors[4].message).toContain("más de una vez")
  })

  it("keeps offers coherent: compare-at must stay above the price", () => {
    const withoutColumn = planProductImport([["ID", "Precio"], ["p2", "120"]], catalog)
    expect(withoutColumn.errors[0].message).toContain("Precio antes")

    const fixed = planProductImport([["ID", "Precio", "Precio antes"], ["p2", "120", ""]], catalog)
    expect(fixed.errors).toEqual([])
    expect(fixed.changes[0].update).toEqual({ price: 120, compare_at_price: null })

    const bad = planProductImport([["ID", "Precio", "Precio antes"], ["p1", "50", "40"]], catalog)
    expect(bad.errors[0].message).toContain("debe ser mayor")
  })

  it("needs an identifier column and something to update", () => {
    expect(planProductImport([["Nombre", "Precio"], ["x", "1"]], catalog).errors[0].message).toContain("ID")
    expect(planProductImport([["ID", "Nombre"], ["p1", "x"]], catalog).errors[0].message).toContain("No hay columnas")
    expect(planProductImport([["ID", "Precio"]], catalog).errors[0].message).toContain("no tiene filas")
  })

  it("accepts the exported file unchanged as a no-op", () => {
    const rows = parseCsv(toCsv([[...PRODUCT_CSV_HEADER], ...catalog.map((p) => productCsvRow(p))]))
    const plan = planProductImport(rows, catalog)
    expect(plan).toEqual({ changes: [], unchanged: 3, errors: [] })
  })
})

describe("Admin product list", () => {
  const list = [
    product({ id: "a", name: "Corazón Dorado", price: 30, stock_quantity: 0 }),
    product({ id: "b", name: "Aretes Luna", price: 90, stock_quantity: 3, status: "draft", collection_id: "col-x" }),
    product({ id: "c", name: "Bolso Noche", price: 60, stock_quantity: 40, category_id: null, sku: "BN-9" }),
  ]

  it("searches without accents, by name or SKU", () => {
    expect(filterAdminProducts(list, filters({ q: "corazon" })).map((p) => p.id)).toEqual(["a"])
    expect(filterAdminProducts(list, filters({ q: "bn-9" })).map((p) => p.id)).toEqual(["c"])
  })

  it("filters by view, category, collection and stock", () => {
    expect(filterAdminProducts(list, filters({ view: "draft" })).map((p) => p.id)).toEqual(["b"])
    expect(filterAdminProducts(list, filters({ category: "none" })).map((p) => p.id)).toEqual(["c"])
    expect(filterAdminProducts(list, filters({ category: "col-x" })).map((p) => p.id)).toEqual(["b"])
    expect(filterAdminProducts(list, filters({ stock: "out" })).map((p) => p.id)).toEqual(["a"])
    expect(filterAdminProducts(list, filters({ stock: "low" })).map((p) => p.id)).toEqual(["b"])
  })

  it("sorts by name, price and stock", () => {
    expect(filterAdminProducts([...list], filters({ sort: "name" })).map((p) => p.id)).toEqual(["b", "c", "a"])
    expect(filterAdminProducts([...list], filters({ sort: "price-desc" })).map((p) => p.id)).toEqual(["b", "c", "a"])
    expect(filterAdminProducts([...list], filters({ sort: "stock-asc" })).map((p) => p.id)).toEqual(["a", "b", "c"])
  })
})
