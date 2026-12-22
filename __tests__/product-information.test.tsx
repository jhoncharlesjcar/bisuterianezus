import React, { act } from "react"
import { createRoot, type Root } from "react-dom/client"
import { afterEach, beforeEach, expect, it, vi } from "vitest"
import { ProductInformation } from "@/features/products/product-information"
import type { Product } from "@/lib/types"

const config = { shipping_policy: "", return_policy: "", free_shipping_threshold: 175, gift_wrap_enabled: false }
vi.mock("@/hooks/use-site-config", () => ({ useSiteConfig: () => ({ config }) }))
const product: Product = {
  id: "a", slug: "aretes-luna", sku: "NEZ-13", name: "Aretes Luna", description: "Cristales azules",
  category: { id: "cat", name: "Aretes", slug: "aretes", created_at: "" },
  price: 50, stock_quantity: 1, low_stock_threshold: 1, in_stock: true, featured: false,
  created_at: "", updated_at: "",
}

let host: HTMLDivElement, root: Root
beforeEach(() => {
  vi.stubGlobal("React", React)
  vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true)
  host = document.body.appendChild(document.createElement("div"))
  root = createRoot(host)
})
afterEach(async () => {
  await act(async () => root.unmount())
  host.remove()
  config.shipping_policy = config.return_policy = ""
  config.gift_wrap_enabled = false
  vi.unstubAllGlobals()
})

const render = (piece: Product) => act(async () => root.render(<ProductInformation product={piece} />))
const expanded = () => Array.from(host.querySelectorAll('button[aria-expanded="true"]'), el => el.textContent)
async function toggle(name: string) {
  const button = Array.from(host.querySelectorAll("button")).find(el => el.textContent === name)!
  await act(async () => button.click())
}

it("abre la descripción, permite cerrar todo y omite especificaciones ausentes", async () => {
  await render(product)
  expect(expanded()).toEqual(["Descripción"])
  expect(host.textContent).toContain(product.description)
  await toggle("Detalles de la pieza")
  expect(expanded()).toEqual(["Detalles de la pieza"])
  expect(host.textContent).toContain("Referencia: NEZ-13")
  expect(host.textContent).toContain("Categoría: Aretes")
  expect(host.textContent).not.toMatch(/Material|Cuidados|Empaque/)
  await toggle("Detalles de la pieza")
  expect(expanded()).toEqual([])
})

it("muestra datos reales y vuelve a elegir el panel inicial al cambiar de pieza", async () => {
  await render({ ...product, description: " ", details: { material: "Plata", care: "Guardar en seco" } })
  expect(expanded()).toEqual(["Detalles de la pieza"])
  expect(host.textContent).toContain("Material: Plata")
  expect(host.textContent).not.toContain("Descripción")
  await toggle("Cuidados")
  expect(host.textContent).toContain("Guardar en seco")
  await render({ ...product, id: "b", description: "", short_description: "Nueva pieza" })
  expect(expanded()).toEqual(["Descripción"])
  expect(host.textContent).toContain("Nueva pieza")
})

it("respeta el umbral de envío, las políticas editadas y la configuración de regalo", async () => {
  await render(product)
  await toggle("Envíos")
  expect(host.textContent).toContain("S/175")
  config.shipping_policy = "Entrega en tienda"
  config.return_policy = "Cambio en tienda"
  config.gift_wrap_enabled = true
  await render(product)
  expect(host.textContent).toContain(config.shipping_policy)
  expect(host.textContent).not.toContain("S/175")
  await toggle("Cambios y devoluciones")
  expect(host.textContent).toContain(config.return_policy)
  await toggle("Empaque de regalo")
  expect(host.textContent).toContain("sin costo")
})
