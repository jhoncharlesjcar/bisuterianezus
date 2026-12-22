import React, { act } from "react"
import { createRoot, type Root } from "react-dom/client"
import { afterEach, beforeEach, expect, it, vi } from "vitest"
import { ProductDetails } from "@/features/products/product-details"
import type { Product } from "@/lib/types"
import { formatPrice } from "@/lib/utils"

const options = [
  { id: "a", product_id: "p", name: "15 cm", stock_quantity: 0 },
  { id: "b", product_id: "p", name: "16 cm", stock_quantity: 3 },
  { id: "c", product_id: "p", name: "17 cm", stock_quantity: 25, price: 75 },
  { id: "d", product_id: "p", name: "18 cm", stock_quantity: 4, is_active: false },
]
const product: Product = {
  id: "p", slug: "pulsera", name: "Pulsera", price: 50, stock_quantity: 0, in_stock: true,
  variant_label: "Largo", variants: options, low_stock_threshold: 1, featured: false, created_at: "", updated_at: "",
}
const addToCart = vi.fn()
vi.mock("@icons-pack/react-simple-icons", () => ({ SiWhatsapp: () => null }))
vi.mock("@/lib/cart-context", () => ({
  useCart: () => ({ items: [{ product, variant: options[1], quantity: 1 }], addToCart }),
}))
vi.mock("@/lib/auth-context", () => ({ useAuth: () => ({ user: null }) }))
vi.mock("@/lib/wishlist-context", () => ({ useWishlist: () => ({ isInWishlist: () => false }) }))
vi.mock("@/hooks/use-toast", () => ({ useToast: () => ({ toast: vi.fn() }) }))
vi.mock("@/hooks/use-site-config", () => ({ useBusinessWhatsApp: () => "000" }))
vi.mock("@/features/products/product-gallery", () => ({ ProductGallery: () => null }))
vi.mock("@/features/products/product-information", () => ({ ProductInformation: () => null }))
vi.mock("@/features/products/product-recommendations", () => ({ ProductRecommendations: () => null }))

let host: HTMLDivElement, root: Root
beforeEach(async () => {
  vi.stubGlobal("React", React)
  vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true)
  vi.stubGlobal("IntersectionObserver", class { observe() {} disconnect() {} })
  addToCart.mockClear()
  host = document.body.appendChild(document.createElement("div"))
  root = createRoot(host)
  await act(async () => root.render(<ProductDetails product={product} />))
})
afterEach(async () => {
  await act(async () => root.unmount())
  host.remove()
  vi.unstubAllGlobals()
})

const radio = (index: number) => host.querySelectorAll<HTMLInputElement>('input[type="radio"]')[index]
const increase = () => host.querySelector<HTMLButtonElement>('[aria-label="Aumentar cantidad"]')!
const buy = () => host.querySelector<HTMLButtonElement>("button[data-slot=button]")!
const click = (button: HTMLElement) => act(async () => button.click())

it("elige la primera opción disponible y descuenta las unidades en la bolsa", async () => {
  expect(radio(1).checked).toBe(true)
  expect(radio(3)).toBeUndefined()
  await click(increase())
  expect(increase().disabled).toBe(true)
  expect(host.querySelector("output")?.textContent).toBe("2")
  await click(buy())
  expect(addToCart).toHaveBeenCalledWith(product, 2, options[1])
})

it("reinicia la cantidad y aplica el precio y límite de la nueva variante", async () => {
  await click(increase())
  await click(radio(2))
  expect(host.querySelector("output")?.textContent).toBe("1")
  for (let n = 1; n < 20; n++) await click(increase())
  expect(increase().disabled).toBe(true)
  expect(host.querySelector("output")?.textContent).toBe("20")
  const link = Array.from(host.querySelectorAll("a")).find(a => a.textContent?.includes("Comprar por WhatsApp"))!
  const message = new URL(link.href).searchParams.get("text")!
  expect(message).toContain("Pulsera (17 cm)")
  expect(message).toContain(formatPrice(1500))
  await click(buy())
  expect(addToCart).toHaveBeenCalledWith(product, 20, options[2])
})

it("bloquea la compra agotada y especifica la variante en la consulta de disponibilidad", async () => {
  await click(radio(0))
  expect(buy().disabled).toBe(true)
  expect(host.querySelector("output")).toBeNull()
  const link = Array.from(host.querySelectorAll("a")).find(a => a.textContent?.includes("Avísame"))!
  expect(new URL(link.href).searchParams.get("text")).toContain("Pulsera (15 cm)")
  expect(addToCart).not.toHaveBeenCalled()
})
