import React, { act, type ReactNode } from "react"
import { createRoot, type Root } from "react-dom/client"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"
import AdminLayout from "@/app/admin/layout"
import Orders from "@/app/admin/pedidos/page"
import Checkout from "@/app/checkout/page"
import Confirmation from "@/app/pedido-confirmado/page"
import { AdminProvider } from "@/lib/admin-context"
import { CartProvider } from "@/lib/cart-context"
import { resolveAccess, type AdminAccess } from "@/lib/admin-access"

let path: string, query: URLSearchParams, access: AdminAccess | null
const router = { push: vi.fn() }
const user = { id: "qa", email: "qa@example.invalid" }
const profile = { full_name: "Cliente Local", phone: "000000000" }
const fakeFetch = vi.fn()
vi.mock("next/navigation", () => ({
  useRouter: () => router, usePathname: () => path, useSearchParams: () => query,
}))
vi.mock("@/lib/auth-context", () => ({ useAuth: () => ({ user, profile, loading: false }) }))
vi.mock("@/lib/supabase/client", () => ({
  createClient: () => ({ channel() { return this }, on() { return this }, subscribe() { return this }, removeChannel() {} }),
}))
vi.mock("@/hooks/use-site-config", () => ({
  useSiteConfig: () => ({ config: {} }), useBusinessWhatsApp: () => "000000000",
  useShippingRules: () => ({ freeShippingThreshold: 100, shippingCost: 10 }),
}))
vi.mock("@/components/layout/header", () => ({ Header: () => null }))
vi.mock("@/components/admin/order-history", () => ({ OrderHistory: () => null }))
vi.mock("next/image", () => ({ default: () => null }))
// Native selects keep the real cascading location data and handlers in jsdom.
vi.mock("@/components/ui/select", () => ({
  Select: ({ value, onValueChange, children }: { value: string; onValueChange: (value: string) => void; children: ReactNode }) =>
    <select value={value} onChange={e => onValueChange(e.target.value)}><option value="" />{children}</select>,
  SelectContent: ({ children }: { children: ReactNode }) => <>{children}</>,
  SelectItem: ({ value, children }: { value: string; children: ReactNode }) => <option value={value}>{children}</option>,
  SelectTrigger: () => null, SelectValue: () => null,
}))

let root: Root, host: HTMLDivElement
const order = { id: "qa-order", order_number: "NZ-QA", status: "pending", payment_method: "izypay",
  payment_status: "pending", shipping_full_name: "Cliente Local", total: 120, subtotal: 120,
  shipping_cost: 0, created_at: "2026-12-01", items: [] }
const cart = JSON.stringify([{ product: { id: "qa-ring", price: 120, name: "Anillo QA" }, quantity: 1 }])
beforeEach(() => {
  for (const key of ["localStorage", "sessionStorage"]) {
    const data = new Map<string, string>()
    vi.stubGlobal(key, {
      getItem: (name: string) => data.get(name) ?? null,
      setItem: (name: string, value: string) => data.set(name, value),
      removeItem: (name: string) => data.delete(name),
      clear: () => data.clear(),
    })
  }
  vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true)
  vi.stubGlobal("fetch", fakeFetch)
  vi.stubGlobal("React", React)
  host = document.createElement("div")
  document.body.appendChild(host)
  root = createRoot(host)
  query = new URLSearchParams()
  localStorage.setItem("nezus-cart", cart)
  path = "/admin/pedidos"
  access = resolveAccess({ role: "admin", permissions: ["orders"] }, true)
  fakeFetch.mockImplementation(async (href: string) => {
    if (href === "/api/admin/check") return Response.json({ access })
    if (href === "/api/admin/orders") return Response.json({ orders: [order] })
    throw Error("Unexpected request " + href)
  })
})
afterEach(async () => {
  await act(async () => root.unmount())
  host.remove()
  document.querySelectorAll('[src*="kr-payment-form"],[href*="kr-payment-form"]').forEach(el => el.remove())
  sessionStorage.clear()
  localStorage.clear()
  fakeFetch.mockReset()
  vi.unstubAllGlobals()
})
const render = async (ui: ReactNode) => act(async () => root.render(ui))
const panel = () => render(<AdminProvider><AdminLayout><Orders /></AdminLayout></AdminProvider>)

describe("panel", () => {
  it("loads orders and shows the payment restriction in the order dialog", async () => {
    await panel()
    expect(host.querySelector('aside a[href="/admin/pedidos"]')).toBeTruthy()
    expect(host.querySelector('aside a[href="/admin/equipo"]')).toBeNull()
    await act(async () => host.querySelector<HTMLButtonElement>('[aria-label="Ver pedido NZ-QA"]')!.click())
    expect(host.textContent).toContain("Pago con tarjeta sin confirmar")
    expect(host.querySelector('[role="dialog"] option[value="cancelled"]')).toBeTruthy()
    expect(host.querySelector('[role="dialog"] option[value="processing"]')).toBeNull()
  })
  it("does not mount orders for a product editor", async () => {
    access = resolveAccess({ role: "admin", permissions: ["products"] }, true)
    await panel()
    expect(host.textContent).toContain("Sección no disponible")
    expect(fakeFetch).toHaveBeenCalledTimes(1)
  })
  it("shows the denied screen without a role", async () => {
    access = null
    await panel()
    expect(host.textContent).toContain("Acceso Denegado")
    expect(host.querySelector('a[href="/login"]')).toBeTruthy()
  })
  it("shows team and studio to a super admin in the mobile menu", async () => {
    access = resolveAccess({ role: "super_admin" }, true)
    await panel()
    await act(async () => host.querySelector<HTMLButtonElement>('[aria-label="Abrir el menú del panel"]')!.click())
    expect(document.querySelector('nav a[href="/admin/equipo"]')).toBeTruthy()
    expect(document.querySelector('nav a[href="/admin/studio"]')).toBeTruthy()
  })
})

async function submitCard() {
  await render(<CartProvider><Checkout /></CartProvider>)
  const input = host.querySelector<HTMLInputElement>("#co-address")!
  await act(async () => {
    Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")!.set!.call(input, "Calle QA")
    input.dispatchEvent(new Event("input", { bubbles: true }))
    host.querySelector<HTMLInputElement>('input[type="checkbox"][required]')!.click()
  })
  for (const select of Array.from(host.querySelectorAll("select"))) {
    await act(async () => {
      select.selectedIndex = 1
      select.dispatchEvent(new Event("change", { bubbles: true }))
    })
  }
  await act(async () => { input.form!.dispatchEvent(new Event("submit", { bubbles: true, cancelable: true })) })
}
describe("checkout and payment return", () => {
  it("disables unavailable cards before ordering and leaves other choices unselected", async () => {
    fakeFetch.mockResolvedValueOnce(Response.json({ available: false }))
    await render(<CartProvider><Checkout /></CartProvider>)
    expect(host.querySelector<HTMLInputElement>('input[value="izypay"]')?.disabled).toBe(true)
    expect(host.querySelector('input[name="payment_method"]:checked')).toBeNull()
    expect(host.querySelector<HTMLInputElement>('input[value="transferencia"]')?.disabled).toBe(false)
    expect(fakeFetch).toHaveBeenCalledTimes(1)
  })
  it.each(["escape", "script", "session"])("preserves the cart and releases the reservation on %s", async reason => {
    fakeFetch.mockResolvedValueOnce(Response.json({ available: true }))
    fakeFetch.mockResolvedValueOnce(Response.json({ orderId: order.id, token: "qa" }))
    fakeFetch.mockResolvedValueOnce(reason === "session" ? Response.json({ error: "Sin servicio" }, { status: 502 }) :
      Response.json({ formToken: "qa-form", publicKey: "qa-public", orderNumber: "NZ-QA" }))
    fakeFetch.mockResolvedValueOnce(Response.json({ cancelled: true }))
    await submitCard()
    if (reason !== "session") {
      expect(host.querySelector('[kr-form-token="qa-form"]')).toBeTruthy()
      await act(async () => {
        if (reason === "escape") window.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape" }))
        else document.querySelector('script[src*="kr-payment-form"]')!.dispatchEvent(new Event("error"))
      })
    }
    expect(host.querySelector('[role="dialog"]')).toBeNull()
    expect(fakeFetch.mock.calls.slice(1).map(call => call[0])).toEqual(["/api/orders", "/api/payments/izypay/session", "/api/orders/qa-order/cancel"])
    expect(localStorage.getItem("nezus-cart")).toBe(cart)
  })
  it.each(["paid", "pending", "old", "missing"])("only clears the verified card purchase in this tab (%s)", async state => {
    query = new URLSearchParams({ id: order.id, payment: "paid" })
    if (state !== "old") sessionStorage.setItem("nezus-card-order", order.id)
    fakeFetch.mockReset().mockResolvedValueOnce(Response.json(state === "missing" ? { error: "Sin acceso" } :
      { ...order, payment_status: state === "pending" ? "pending" : "paid" }))
    await render(<CartProvider><Confirmation /></CartProvider>)
    expect(localStorage.getItem("nezus-cart")).toBe(state === "paid" ? "[]" : cart)
    expect(host.textContent).not.toContain("Enviar Constancia")
    if (state === "paid") expect(host.textContent).toContain("Pago confirmado")
    if (state === "missing") expect(host.textContent).not.toContain("Gracias por tu compra")
  })
})
