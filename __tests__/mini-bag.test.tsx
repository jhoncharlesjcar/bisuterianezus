import React, { act } from "react"
import { createRoot, type Root } from "react-dom/client"
import { afterEach, beforeEach, expect, it, vi } from "vitest"
import { MiniBag } from "@/components/layout/mini-bag"
import { CartProvider, useCart } from "@/lib/cart-context"
import { formatPrice } from "@/lib/utils"
import type { Product } from "@/lib/types"

let pathname = "/tienda"
vi.mock("next/navigation", () => ({ usePathname: () => pathname }))
vi.mock("next/image", () => ({ default: () => null }))
vi.mock("@/hooks/use-site-config", () => ({ useShippingRules: () => ({ freeShippingThreshold: 100 }) }))

const piece: Product = {
  id: "a", slug: "pulsera", name: "Pulsera", price: 40, in_stock: true, stock_quantity: 3,
  variant_label: "Largo", low_stock_threshold: 1, featured: false, created_at: "", updated_at: "",
}
const variant = { id: "b", product_id: piece.id, name: "17 cm", price: 55, stock_quantity: 2 }

function Store() {
  const { addToCart } = useCart()
  return (
    <>
      <button onClick={() => addToCart(piece, 2)}>Añadir dos</button>
      <button onClick={() => addToCart(piece, 1, variant)}>Añadir opción</button>
      <MiniBag />
    </>
  )
}

let host: HTMLElement, root: Root
const render = () => act(async () => root.render(<CartProvider><Store /></CartProvider>))
const dialog = () => document.querySelector<HTMLElement>('[role="dialog"]')
async function click(label: string) {
  const button = Array.from(document.querySelectorAll("button")).find(n => n.textContent === label)
  await act(async () => button!.click())
}
beforeEach(async () => {
  vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true)
  vi.stubGlobal("React", React)
  vi.stubGlobal("localStorage", { getItem: () => null, setItem: vi.fn() })
  pathname = "/tienda"
  host = document.body.appendChild(document.createElement("div"))
  root = createRoot(host)
  await render()
})
afterEach(async () => {
  await act(async () => root.unmount())
  host.remove()
  vi.unstubAllGlobals()
})

it("confirma solo las unidades que caben, y no anuncia una compra si ya no queda stock", async () => {
  await click("Añadir dos")
  expect(dialog()?.textContent).toContain("2 piezas añadidas a tu bolsa")
  expect(dialog()?.textContent).toContain(formatPrice(20))
  await click("Seguir comprando")
  expect(dialog()).toBeNull()
  await click("Añadir dos")
  expect(dialog()?.textContent).toContain("1 pieza añadida a tu bolsa")
  expect(dialog()?.textContent).toContain("3 piezas")
  expect(dialog()?.textContent).toContain(formatPrice(120))
  expect(dialog()?.textContent).toContain("Tu pedido tiene envío gratis")
  await click("Seguir comprando")
  await click("Añadir dos")
  expect(dialog()).toBeNull()
})

it("identifica la variante y mantiene los destinos de la pieza y la compra", async () => {
  await click("Añadir opción")
  const panel = dialog()!
  expect(panel.textContent).toContain("Largo: 17 cm")
  expect(panel.textContent).toContain(formatPrice(55))
  expect(panel.querySelector('a[href="/producto/pulsera"]')).toBeTruthy()
  expect(panel.querySelector('a[href="/checkout"]')).toBeTruthy()
  await act(async () => panel.querySelector<HTMLButtonElement>('[aria-label="Cerrar aviso"]')!.click())
  expect(dialog()).toBeNull()
})

it("cierra el aviso al navegar y no lo vuelve a mostrar sin una nueva adición", async () => {
  await click("Añadir dos")
  pathname = "/checkout"
  await render()
  expect(dialog()).toBeNull()
  pathname = "/tienda"
  await render()
  expect(dialog()).toBeNull()
})
