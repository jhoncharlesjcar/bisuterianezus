import { describe, expect, it } from "vitest"
import {
  buildShopCategories,
  categoryHref,
  parseShopParams,
  searchFilter,
  shopHref,
  splitMenuCategories,
} from "@/lib/catalog"
import { clampQuantity, maxQuantityFor, MAX_PER_ITEM } from "@/lib/cart-utils"
import { cashOnDeliveryAvailable, isCashOnDeliveryUbigeo } from "@/lib/payment-rules"
import type { Category } from "@/lib/types"

const params = (q: string) => new URLSearchParams(q)
const cat = (id: string, slug: string, name = slug): Category => ({ id, slug, name, created_at: "" })

describe("Shop URL state", () => {
  it("reads filters from the URL and ignores malformed values", () => {
    expect(parseShopParams(params("category=edicion-limitada&search= aro &sort=price-asc&min=20&max=80"))).toEqual({
      search: "aro",
      category: "edicion-limitada",
      sort: "price-asc",
      min: 20,
      max: 80,
    })
    expect(parseShopParams(params("sort=hack&min=-5&max=abc"))).toEqual({
      search: "",
      category: "todos",
      sort: "featured",
      min: null,
      max: null,
    })
    expect(parseShopParams(params("min=90&max=10")).max).toBeNull()
  })

  it("accepts the old ?q= alias", () => {
    expect(parseShopParams(params("q=perla")).search).toBe("perla")
  })

  it("keeps the category of a base page even if the URL says otherwise", () => {
    expect(parseShopParams(params("category=collares"), "aretes").category).toBe("aretes")
  })

  it("builds short links: base categories keep their page, defaults are omitted", () => {
    const base = { search: "", category: "todos", sort: "featured", min: null, max: null } as const
    expect(shopHref(base)).toBe("/tienda")
    expect(shopHref({ ...base, category: "aretes", sort: "newest" })).toBe("/aretes?sort=newest")
    expect(shopHref({ ...base, category: "edicion-limitada", search: "oro", max: 60 })).toBe(
      "/tienda?category=edicion-limitada&search=oro&max=60",
    )
  })

  it("links categories to their own page and collections to the filtered shop", () => {
    expect(categoryHref("pulseras")).toBe("/pulseras")
    expect(categoryHref("geometria-del-lujo")).toBe("/tienda?category=geometria-del-lujo")
  })
})

describe("Search filter", () => {
  it("removes characters that would break the PostgREST filter", () => {
    const f = searchFilter('aretes, (oro) "50%" \\ _x*')!
    expect(f).toBe(
      'name.ilike."%_r_t_s oro 50 x%",description.ilike."%_r_t_s oro 50 x%",short_description.ilike."%_r_t_s oro 50 x%"',
    )
  })

  it("ignores accents in longer words", () => {
    expect(searchFilter("Corazón")).toContain('name.ilike."%C_r_z_n%"')
    expect(searchFilter("corazon")).toContain('name.ilike."%c_r_z_n%"')
  })

  it("returns null when nothing searchable is left", () => {
    expect(searchFilter("  ,()  ")).toBeNull()
  })
})

describe("Categories shown by the store", () => {
  const categories = [
    cat("a", "aretes", "Aretes"),
    cat("c", "carteras", "Carteras"),
    cat("x", "anillos", "Anillos"),
    cat("g", "geometria-del-lujo", "Geometría del Lujo"),
    cat("e", "edicion-limitada", "Edición Limitada"),
  ]
  const products = [
    { category_id: "a", collection_id: "g" },
    { category_id: "a", collection_id: null },
    { category_id: "a", collection_id: "e" },
  ]

  it("keeps base pages, drops empty ones and tells categories from collections", () => {
    const shop = buildShopCategories(categories, products)
    expect(shop.map((c) => [c.slug, c.kind, c.product_count])).toEqual([
      ["aretes", "category", 3],
      ["carteras", "category", 0],
      ["edicion-limitada", "collection", 1],
      ["geometria-del-lujo", "collection", 1],
    ])
  })

  it("groups the menu by kind", () => {
    const { main, collections } = splitMenuCategories(buildShopCategories(categories, products))
    expect(main.map((c) => c.slug)).toEqual(["aretes", "carteras"])
    expect(collections.map((c) => c.slug)).toEqual(["edicion-limitada", "geometria-del-lujo"])
  })
})

describe("Bag quantities", () => {
  it("never allows more than the stock", () => {
    expect(maxQuantityFor({ stock_quantity: 3, in_stock: true })).toBe(3)
    expect(clampQuantity({ stock_quantity: 3, in_stock: true }, 7)).toBe(3)
    expect(maxQuantityFor({ stock_quantity: 0, in_stock: false })).toBe(0)
  })

  it("caps large or missing stock numbers", () => {
    expect(maxQuantityFor({ stock_quantity: 500, in_stock: true })).toBe(MAX_PER_ITEM)
    expect(maxQuantityFor({ stock_quantity: undefined as unknown as number, in_stock: true })).toBe(MAX_PER_ITEM)
  })
})

describe("Cash on delivery area", () => {
  it("accepts Lima Metropolitana districts only", () => {
    expect(isCashOnDeliveryUbigeo("150101")).toBe(true)
    expect(isCashOnDeliveryUbigeo("070101")).toBe(false)
    expect(isCashOnDeliveryUbigeo("040101")).toBe(false)
    expect(isCashOnDeliveryUbigeo("")).toBe(false)
  })

  it("stays available until the address says otherwise", () => {
    expect(cashOnDeliveryAvailable({})).toBe(true)
    expect(cashOnDeliveryAvailable({ regionKey: "lima" })).toBe(true)
    expect(cashOnDeliveryAvailable({ regionKey: "arequipa" })).toBe(false)
    expect(cashOnDeliveryAvailable({ regionKey: "lima", provinceCode: "0701" })).toBe(false)
    expect(cashOnDeliveryAvailable({ regionKey: "lima", provinceCode: "1501", ubigeo: "150122" })).toBe(true)
  })
})
