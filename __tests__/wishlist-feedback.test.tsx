import React, { act } from "react"
import { createRoot, type Root } from "react-dom/client"
import { afterEach, beforeEach, expect, it, vi } from "vitest"
import { WishlistProvider } from "@/lib/wishlist-context"
import { CardFavorite } from "@/features/products/product-card-controls"
import type { Product } from "@/lib/types"

const { toast, auth, single } = vi.hoisted(() => ({
  toast: vi.fn(), auth: { user: null as null | { id: string } }, single: vi.fn(),
}))
vi.mock("@/hooks/use-toast", () => ({ toast }))
vi.mock("@/lib/auth-context", () => ({ useAuth: () => auth }))
vi.mock("@/lib/supabase/client", () => ({
  createClient: () => ({
    from: () => ({
      select: () => ({ eq: async () => ({ data: [] }) }),
      insert: () => ({ select: () => ({ single }) }),
    }),
  }),
}))

const product = { id: "piece", name: "Pulsera" } as Product
let host: HTMLDivElement, root: Root
beforeEach(() => {
  vi.stubGlobal("React", React)
  vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true)
  vi.stubGlobal("localStorage", { getItem: () => null, setItem: vi.fn() })
  auth.user = null
  toast.mockClear()
  host = document.body.appendChild(document.createElement("div"))
  root = createRoot(host)
})
afterEach(async () => {
  await act(async () => root.unmount())
  host.remove()
  vi.unstubAllGlobals()
})

async function renderFavorite() {
  await act(async () => root.render(<WishlistProvider><CardFavorite product={product} /></WishlistProvider>))
  return host.querySelector("button")!
}

it("confirma al guardar y quitar sin superponer avisos", async () => {
  const heart = await renderFavorite()
  await act(async () => heart.click())
  expect(heart.getAttribute("aria-pressed")).toBe("true")
  expect(host.querySelector('[role="status"]')?.textContent).toContain("Guardado en favoritos")
  await act(async () => heart.click())
  expect(heart.getAttribute("aria-pressed")).toBe("false")
  expect(localStorage.setItem).toHaveBeenLastCalledWith("nezus_guest_wishlist", "[]")
  expect(toast).not.toHaveBeenCalled()
})

it.each(["local", "cuenta"])("evita confirmar si falla el guardado de tipo %s", async mode => {
  if (mode === "cuenta") {
    auth.user = { id: "user" }
    single.mockResolvedValueOnce({ error: new Error("offline") })
  } else {
    vi.mocked(localStorage.setItem).mockImplementationOnce(() => { throw new Error("quota") })
  }
  const heart = await renderFavorite()
  await act(async () => heart.click())
  expect(heart.getAttribute("aria-pressed")).toBe("false")
  expect(host.querySelector('[role="status"]')?.textContent).toBe("")
  expect(toast).toHaveBeenCalledWith(expect.objectContaining({ variant: "destructive" }))
})
