import React, { act } from "react"
import { createRoot, type Root } from "react-dom/client"
import { afterEach, beforeEach, expect, it, vi } from "vitest"
import { ProductReviews } from "@/features/products/product-reviews"
import { WriteReviewForm } from "@/features/products/write-review-form"

const auth = { user: null as { id: string } | null, loading: false }
vi.mock("@/lib/auth-context", () => ({ useAuth: () => auth }))
const request = vi.fn()
let host: HTMLDivElement, root: Root

beforeEach(() => {
  vi.stubGlobal("React", React)
  vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true)
  vi.stubGlobal("fetch", request.mockReset())
  auth.user = null
  host = document.body.appendChild(document.createElement("div"))
  root = createRoot(host)
})
afterEach(async () => {
  await act(async () => root.unmount())
  host.remove()
  vi.unstubAllGlobals()
})

it("muestra el promedio con una estrella parcial y distingue la compra verificada", async () => {
  const review = { id: "a", rating: 4, created_at: "2026-05-05T12:00:00Z" }
  request.mockResolvedValue(Response.json({ reviews: [review, { ...review, id: "b", rating: 5, verified_purchase: true }] }))
  await act(async () => root.render(<ProductReviews productId="p" />))
  const stars = host.querySelector('[aria-label="4,5 de 5 estrellas"]')
  expect(stars?.querySelector('[style*="50%"]')).toBeTruthy()
  expect(host.textContent).toContain("2 reseñas")
  expect(host.textContent?.match(/Compra verificada/g)).toHaveLength(1)
})

it("distingue un fallo de carga de una pieza sin reseñas y permite reintentar", async () => {
  request.mockResolvedValueOnce(new Response(null, { status: 500 })).mockResolvedValueOnce(Response.json({ reviews: [] }))
  await act(async () => root.render(<ProductReviews productId="p" />))
  expect(host.querySelector('[role="alert"]')).toBeTruthy()
  expect(host.textContent).not.toContain("aún no tiene")
  await act(async () => host.querySelector("button")!.click())
  expect(host.textContent).toContain("aún no tiene reseñas")
})

it("devuelve al visitante a las reseñas de la misma pieza al iniciar sesión", async () => {
  await act(async () => root.render(<WriteReviewForm productId="p" productSlug="aretes" />))
  expect(new URL(host.querySelector("a")!.href).searchParams.get("redirect")).toBe("/producto/aretes#resenas")
})

it("exige valoración y comentario, y confirma el envío para moderación", async () => {
  auth.user = { id: "prueba" }
  request.mockResolvedValue(new Response(null, { status: 201 }))
  await act(async () => root.render(<WriteReviewForm productId="p" productSlug="aretes" />))
  const submit = host.querySelector("button")!
  await act(async () => submit.click())
  expect(request).not.toHaveBeenCalled()
  expect(host.textContent).toContain("Elige una valoración")
  expect(host.textContent).toContain("al menos 10 caracteres")
  await act(async () => host.querySelector<HTMLInputElement>('[aria-label="4 estrellas"]')!.click())
  const comment = host.querySelector("textarea")!
  await act(async () => {
    Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, "value")!.set!.call(comment, "Me gustó mucho.")
    comment.dispatchEvent(new Event("input", { bubbles: true }))
  })
  await act(async () => submit.click())
  expect(request).toHaveBeenCalledTimes(1)
  expect(JSON.parse(request.mock.calls[0][1].body)).toMatchObject({ rating: 4, comment: "Me gustó mucho.", product_id: "p" })
  expect(host.textContent).toContain("una vez aprobada")
})
