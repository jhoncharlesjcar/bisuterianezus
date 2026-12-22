import React, { act } from "react"
import { createRoot, type Root } from "react-dom/client"
import { afterEach, beforeEach, expect, it, vi } from "vitest"
import { ProductRecommendations } from "@/features/products/product-recommendations"
import type { Product } from "@/lib/types"

const catalog = vi.fn()
vi.mock("@/lib/supabase/client", () => ({
  createClient: () => ({
    from: () => ({ select: () => ({ in: (ids: string, values: string[]) => ({
      abortSignal: () => catalog(values),
    }) }) }),
  }),
}))
vi.mock("@/features/products/product-card", () => ({
  default: ({ product }: { product: Product }) => <span>{product.name}</span>,
}))

const item = (id: string): Product => ({
  id, name: id, slug: id, price: 45, in_stock: true, stock_quantity: 1,
  low_stock_threshold: 1, featured: false, created_at: "", updated_at: "",
})
const [a, b, c] = ["aretes", "collar", "pulsera"].map(item)
let root: Root, host: HTMLDivElement
beforeEach(() => {
  vi.stubGlobal("React", React)
  vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true)
  vi.stubGlobal("ResizeObserver", class { observe() {} disconnect() {} })
  window.sessionStorage.clear()
  catalog.mockReset()
  host = document.body.appendChild(document.createElement("div"))
  root = createRoot(host)
})

afterEach(async () => {
  await act(async () => root.unmount())
  host.remove()
  window.sessionStorage.clear()
  vi.restoreAllMocks()
  vi.unstubAllGlobals()
})

async function visit(product: Product, related: Product[]) {
  await act(async () => root.render(<ProductRecommendations key={product.id} product={product} related={related} />))
}

const cards = () => Array.from(host.querySelectorAll("li"), el => el.textContent)
async function select(label: string) {
  const button = Array.from(host.querySelectorAll("button")).find(el => el.textContent === label)
  await act(async () => button!.click())
}

it("alterna un único carrusel y excluye la pieza actual, incluso al volver a visitarla", async () => {
  await visit(a, [b, c])
  expect(host.textContent).not.toContain("Vistos recientemente")
  await visit(b, [a, c])
  await visit(a, [b, c])
  await visit(c, [b, a])
  expect(host.querySelectorAll("section")).toHaveLength(1)
  expect(cards()).toEqual([b.name, a.name])
  await select("Vistos recientemente")
  expect(cards()).toEqual([a.name, b.name])
  await select("Para combinar")
  expect(cards()).toEqual([b.name, a.name])
  expect(catalog).not.toHaveBeenCalled()
})

it("actualiza productos de otras categorías y omite los que ya no están publicados", async () => {
  await visit(a, [])
  expect(host.children).toHaveLength(0)
  await visit(b, [a])
  catalog.mockResolvedValue({ data: [{ ...a, status: "archived" }, b] })
  await visit(c, [])
  expect(catalog).toHaveBeenCalledWith([b.id, a.id])
  expect(cards()).toEqual([b.name])
  expect(host.querySelector("h2")?.textContent).toBe("Vistos recientemente")
})

it("mantiene las recomendaciones si el navegador bloquea el historial", async () => {
  vi.spyOn(window.Storage.prototype, "setItem").mockImplementation(() => { throw new Error("blocked") })
  await visit(c, [a, b])
  expect(cards()).toEqual([a.name, b.name])
  expect(host.textContent).not.toContain("Vistos recientemente")
})
