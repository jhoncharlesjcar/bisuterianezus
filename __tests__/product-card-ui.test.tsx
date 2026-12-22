import React, { act } from "react"
import { createRoot, type Root } from "react-dom/client"
import { afterEach, beforeEach, expect, it, vi } from "vitest"
import ProductCard from "@/features/products/product-card"
import type { Product } from "@/lib/types"

const piece: Product = {
  id: "a", slug: "perlas-a", sku: "A", name: "Collar de perlas", price: 75,
  stock_quantity: 3, in_stock: true, low_stock_threshold: 1, featured: false,
  created_at: "", updated_at: "",
}
const other = { ...piece, id: "b", sku: "B", slug: "perlas-b", stock_quantity: 1 }
const addToCart = vi.fn()
vi.mock("@/lib/cart-context", () => ({
  useCart: () => ({ items: [{ product: piece, quantity: 1 }], addToCart }),
}))
vi.mock("@/lib/auth-context", () => ({ useAuth: () => ({ user: null }) }))
vi.mock("@/lib/wishlist-context", () => ({ useWishlist: () => ({ isInWishlist: () => false }) }))
vi.mock("@/hooks/use-toast", () => ({ useToast: () => ({ toast: vi.fn() }) }))
vi.mock("next/image", () => ({ default: () => null }))

let host: HTMLDivElement, root: Root
beforeEach(() => {
  vi.stubGlobal("React", React)
  vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true)
  addToCart.mockClear()
  host = document.body.appendChild(document.createElement("div"))
  root = createRoot(host)
})
afterEach(async () => {
  await act(async () => root.unmount())
  host.remove()
  vi.unstubAllGlobals()
})

async function open(product: Product, alternatives: Product[] = []) {
  await act(async () => root.render(<ProductCard catalog product={product} alternatives={alternatives} />))
  await act(async () => host.querySelector<HTMLButtonElement>('[aria-label^="Vista rápida"]')!.click())
  return document.querySelector<HTMLElement>('[role="dialog"]')!
}

it("limita la cantidad según la bolsa y usa el stock y enlace de la referencia elegida", async () => {
  const dialog = await open(piece, [other])
  const increase = dialog.querySelector<HTMLButtonElement>('[aria-label="Aumentar cantidad"]')!
  await act(async () => increase.click())
  expect(dialog.querySelector("output")?.textContent).toBe("2")
  expect(increase.disabled).toBe(true)
  await act(async () => dialog.querySelectorAll<HTMLButtonElement>("fieldset button")[1].click())
  expect(dialog.querySelector("output")?.textContent).toBe("1")
  expect(dialog.querySelector("a")?.getAttribute("href")).toBe("/producto/perlas-b")
  const add = Array.from(dialog.querySelectorAll("button")).find(btn => btn.textContent === "Añadir a la bolsa")!
  await act(async () => add.click())
  expect(addToCart).toHaveBeenCalledWith(other, 1)
  expect(document.querySelector('[role="dialog"]')).toBeNull()
})

it("deriva a la ficha cuando hay que elegir una variante", async () => {
  const dialog = await open({ ...piece, has_variants: true, stock_quantity: 0 })
  expect(dialog.querySelector("output")).toBeNull()
  const link = Array.from(dialog.querySelectorAll("a")).find(a => a.textContent === "Elegir opción")
  expect(link?.getAttribute("href")).toBe("/producto/perlas-a")
  expect(dialog.textContent).not.toContain("Añadir a la bolsa")
})

it("desactiva la compra de una pieza agotada", async () => {
  const dialog = await open({ ...piece, in_stock: false })
  expect(dialog.querySelector("output")).toBeNull()
  expect(dialog.querySelector("button:disabled")?.textContent).toBe("Agotado")
})
