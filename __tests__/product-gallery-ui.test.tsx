import React, { act } from "react"
import { createRoot, type Root } from "react-dom/client"
import { afterEach, beforeEach, expect, it, vi } from "vitest"
import { ProductGallery } from "@/features/products/product-gallery"

vi.mock("next/image", () => ({
  default: ({ src, alt, ref }: React.ComponentProps<"img">) => React.createElement("img", { src, alt, ref }),
}))

const photos = [
  { src: "/earrings.jpg", alt: "Aretes" },
  { src: "/earrings-worn.jpg", alt: "Aretes en uso" },
  { src: "/detail.jpg", alt: "Detalle" },
]

let host: HTMLDivElement
let root: Root
beforeEach(() => {
  vi.stubGlobal("React", React)
  vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true)
  host = document.body.appendChild(document.createElement("div"))
  root = createRoot(host)
})

afterEach(async () => {
  await act(async () => root.unmount())
  host.remove()
  vi.unstubAllGlobals()
})

const get = (selector: string) => document.querySelector<HTMLElement>(selector)!
const click = (label: string) => act(async () => get(`[aria-label="${label}"]`).click())
const transform = () => get('[role="dialog"] img').parentElement!.style.transform

async function open(count = 3) {
  await act(async () => root.render(<ProductGallery images={photos.slice(0, count)} />))
  await click("Ver fotos en pantalla completa")
  const stage = get('[aria-label="Ampliar detalle de la foto"]')
  Object.defineProperties(stage, {
    clientWidth: { value: 400 }, clientHeight: { value: 400 },
    setPointerCapture: { value: vi.fn() },
    getBoundingClientRect: { value: () => ({ left: 0, top: 0, width: 400, height: 400 }) },
  })
  return async (type: string, pointerId: number, x: number, y = 200) => {
    const event = new MouseEvent(type, { bubbles: true, clientX: x, clientY: y })
    Object.defineProperty(event, "pointerId", { value: pointerId })
    await act(async () => { stage.dispatchEvent(event) })
  }
}

it("amplía con dos dedos, limita el desplazamiento y vuelve al tamaño original al cambiar de foto", async () => {
  const pointer = await open()
  await pointer("pointerdown", 1, 150)
  await pointer("pointerdown", 2, 250)
  await pointer("pointermove", 1, 100)
  await pointer("pointermove", 2, 300)
  expect(transform()).toContain("scale(2)")
  await pointer("pointerup", 2, 300)
  await pointer("pointermove", 1, 380)
  expect(transform().replaceAll(" ", "")).toContain("translate3d(200px,0px")
  await pointer("pointerup", 1, 380)
  expect(get('[role="dialog"] img').getAttribute("alt")).toBe("Aretes")
  await click("Foto siguiente")
  expect(transform()).toContain("scale(1)")
  expect(get('[role="dialog"] img').getAttribute("alt")).toBe("Aretes en uso")
})

it("distingue un deslizamiento horizontal de un gesto vertical o cancelado", async () => {
  const pointer = await open()
  await pointer("pointerdown", 1, 310)
  await pointer("pointercancel", 1, 10)
  await pointer("pointerdown", 1, 310)
  await pointer("pointerup", 1, 250, 50)
  expect(get('[role="dialog"] img').getAttribute("alt")).toBe("Aretes")
  await pointer("pointerdown", 1, 310)
  await pointer("pointerup", 1, 80)
  expect(get('[role="dialog"] img').getAttribute("alt")).toBe("Aretes en uso")
})

it("permite ampliar una única imagen sin mostrar flechas ni indicadores", async () => {
  await open(1)
  expect(document.querySelector('[aria-label="Foto siguiente"]')).toBeNull()
  expect(document.querySelector('[aria-label="Seleccionar foto"]')).toBeNull()
  await click("Ampliar")
  expect(transform()).toContain("scale(2)")
  await click("Reducir")
  expect(transform()).toContain("scale(1)")
})
