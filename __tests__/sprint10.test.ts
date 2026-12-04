import { describe, expect, it } from "vitest"
import { buildOrderTimeline, cleanOrderNote, describeOrderLog, ORDER_NOTE_MAX, type OrderLogEntry } from "@/lib/order-timeline"
import { changedModules } from "@/features/studio/lib/version-diff"
import type { StudioConfig } from "@/features/studio/types/studio.types"

const log = (id: string, details: string, at: string, over: Partial<OrderLogEntry> = {}): OrderLogEntry => ({
    id,
    action: "UPDATE",
    details,
    user_name: "Ana",
    created_at: at,
    ...over,
})

const order = {
    id: "o1",
    created_at: "2026-12-01T10:00:00Z",
    payment_method: "izypay",
    total: 120,
}

describe("Order history lines", () => {
    it("reads status changes, tracking, payment, archive and notes", () => {
        expect(describeOrderLog({ action: "UPDATE", details: "Pedido NZ-1: pending → processing" })).toEqual({ kind: "status", title: "Pendiente → En proceso" })
        expect(describeOrderLog({ action: "UPDATE", details: "Seguimiento: Olva · 123" })).toEqual({ kind: "shipping", title: "Seguimiento", detail: "Olva · 123" })
        expect(describeOrderLog({ action: "UPDATE", details: "Pago: tarjeta confirmada" }).kind).toBe("payment")
        expect(describeOrderLog({ action: "UPDATE", details: "Cancelación: el cliente cerró la ventana" }).kind).toBe("status")
        expect(describeOrderLog({ action: "DELETE", details: "Pedido NZ-1 archivado" })).toEqual({ kind: "archive", title: "Archivado" })
        expect(describeOrderLog({ action: "UPDATE", details: "Pedido NZ-1 restaurado del archivo" })).toEqual({ kind: "archive", title: "Restaurado del archivo" })
        expect(describeOrderLog({ action: "NOTE", details: "Entregar a las 6 p. m." })).toEqual({ kind: "note", title: "Nota interna", detail: "Entregar a las 6 p. m." })
        expect(describeOrderLog({ action: "UPDATE", details: null }).title).toBe("Cambio en el pedido")
    })
})

describe("Order history", () => {
    it("starts with the order and keeps time order with who acted", () => {
        const items = buildOrderTimeline(order, [
            log("b", "Seguimiento: Olva · 9", "2026-12-02T09:00:00Z"),
            log("a", "Pedido NZ-1: pending → processing", "2026-12-01T12:00:00Z"),
        ])
        expect(items.map((i) => i.title)).toEqual(["Pedido recibido", "Pendiente → En proceso", "Seguimiento"])
        expect(items[0].detail).toBe("Tarjeta · S/ 120.00")
        expect(items[1].author).toBe("Ana")
    })

    it("fills shipped and delivered from the order only when the log does not have them", () => {
        const fromOrder = buildOrderTimeline({ ...order, shipped_at: "2026-12-03T00:00:00Z", delivered_at: "2026-12-04T00:00:00Z" }, [])
        expect(fromOrder.map((i) => i.title)).toEqual(["Pedido recibido", "Enviado", "Entregado"])

        const logged = buildOrderTimeline({ ...order, shipped_at: "2026-12-03T00:00:00Z" }, [
            log("s", "Pedido NZ-1: processing → shipped", "2026-12-03T00:00:01Z"),
        ])
        expect(logged.filter((i) => i.title.includes("Enviado"))).toHaveLength(1)
    })
})

describe("Internal notes", () => {
    it("trims spaces and blank lines and rejects empty or too long notes", () => {
        expect(cleanOrderNote("  Llamar   antes \r\n\r\n\r\n\r\nde enviar  ")).toEqual({ note: "Llamar antes \n\nde enviar" })
        expect(cleanOrderNote("   ")).toHaveProperty("error")
        expect(cleanOrderNote(null)).toHaveProperty("error")
        expect(cleanOrderNote("x".repeat(ORDER_NOTE_MAX + 1))).toHaveProperty("error")
        expect(cleanOrderNote("x".repeat(ORDER_NOTE_MAX))).toEqual({ note: "x".repeat(ORDER_NOTE_MAX) })
    })
})

describe("Studio versions", () => {
    const base = {
        hero: { slides: [{ title: "A", image: "/a.jpg" }] },
        sections: { sections: [{ id: "about", visible: true, order: 0 }] },
    } as unknown as Partial<StudioConfig>

    it("names the modules that changed, ignoring key order", () => {
        const sameReordered = {
            sections: { sections: [{ order: 0, visible: true, id: "about" }] },
            hero: { slides: [{ image: "/a.jpg", title: "A" }] },
        } as unknown as Partial<StudioConfig>
        expect(changedModules(sameReordered, base)).toEqual([])

        const edited = { ...base, hero: { slides: [{ title: "B", image: "/a.jpg" }] } } as unknown as Partial<StudioConfig>
        expect(changedModules(edited, base)).toEqual(["Hero"])
    })

    it("counts a module that appears or disappears as a change", () => {
        const withSeo = { ...base, seo: { siteTitle: "Nezus" } } as unknown as Partial<StudioConfig>
        expect(changedModules(withSeo, base)).toEqual(["SEO"])
        expect(changedModules(base, withSeo)).toEqual(["SEO"])
    })
})
