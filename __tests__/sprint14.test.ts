import { readFileSync } from "node:fs"
import { join } from "node:path"
import { describe, expect, it } from "vitest"
import { LEGAL_TEXT_MAX, parseLegalText } from "@/lib/legal-text"

describe("Legal texts from Configuración", () => {
    it("is empty when nothing was typed, so the page keeps its own text", () => {
        expect(parseLegalText("")).toEqual([])
        expect(parseLegalText("  \n\n ")).toEqual([])
        expect(parseLegalText(null)).toEqual([])
    })

    it("turns blank lines into paragraphs, dashes into lists and short numbered lines into headings", () => {
        const blocks = parseLegalText(
            "1. Aceptación\nAl comprar aceptas estas condiciones.\n\n## Precios\n- Incluyen IGV\n• En soles\n\nPrimera línea\nsegunda línea"
        )
        expect(blocks).toEqual([
            { type: "heading", text: "1. Aceptación" },
            { type: "paragraph", text: "Al comprar aceptas estas condiciones." },
            { type: "heading", text: "Precios" },
            { type: "list", items: ["Incluyen IGV", "En soles"] },
            { type: "paragraph", text: "Primera línea\nsegunda línea" },
        ])
    })

    it("does not take a numbered sentence for a heading", () => {
        const [block] = parseLegalText("1. Los precios incluyen IGV. Pueden cambiar sin aviso.")
        expect(block.type).toBe("paragraph")
    })

    it("keeps HTML as text and caps the length", () => {
        const [block] = parseLegalText("<script>alert(1)</script>")
        expect(block).toEqual({ type: "paragraph", text: "<script>alert(1)</script>" })
        const long = parseLegalText("a".repeat(LEGAL_TEXT_MAX + 500))
        expect(long[0].type === "paragraph" && long[0].text.length).toBe(LEGAL_TEXT_MAX)
    })

    it("is what /terminos shows, with the built-in text when a field is empty", () => {
        const page = readFileSync(join(process.cwd(), "app/terminos/page.tsx"), "utf8")
        expect(page).toContain("getSiteTexts()")
        expect(page).toContain("parseLegalText(texts.terms)")
        expect(page).toMatch(/<Policy text=\{texts\.shipping\} fallback=\{DEFAULT_SHIPPING\} \/>/)
        expect(page).toMatch(/<Policy text=\{texts\.returns\} fallback=\{DEFAULT_RETURNS\} \/>/)
        expect(page).not.toContain("dangerouslySetInnerHTML")
    })
})

const FORMS = [
    "app/admin/config/page.tsx",
    "app/admin/cupones/page.tsx",
    "features/studio/components/analytics/analytics-builder.tsx",
    "features/studio/components/footer/footer-builder.tsx",
    "features/studio/components/header/header-builder.tsx",
    "features/studio/components/hero/hero-builder.tsx",
    "features/studio/components/pages/page-wizard.tsx",
    "features/studio/components/promotions/promotions-builder.tsx",
    "features/studio/components/publish/publish-builder.tsx",
    "features/studio/components/sections/section-builder.tsx",
    "features/studio/components/seo/seo-builder.tsx",
    "features/studio/components/theme/theme-presets.tsx",
    "features/studio/components/video-commerce/video-commerce-builder.tsx",
]

describe("Panel and Studio forms", () => {
    it("link every label to its field, and every link points to a field", () => {
        for (const file of FORMS) {
            const src = readFileSync(join(process.cwd(), file), "utf8")
            const labels = [...src.matchAll(/<(?:label|Label)\b([^>]*)>/g)].map((m) => m[1])
            for (const attrs of labels) {
                // Labels that wrap their checkbox/color input are linked by nesting
                if (/cursor-pointer|focus-within/.test(attrs) && !/htmlFor/.test(attrs)) continue
                expect(attrs, `${file}: ${attrs.slice(0, 60)}`).toMatch(/htmlFor=/)
            }
            const targets = [...src.matchAll(/htmlFor=(\{[^}]+\}|"[^"]+")/g)].map((m) => m[1])
            for (const t of targets) expect(src, `${file}: ${t}`).toContain(`id=${t}`)
        }
    })

    it("name the icon-only buttons", () => {
        const coupons = readFileSync(join(process.cwd(), "app/admin/cupones/page.tsx"), "utf8")
        expect(coupons).toContain("aria-label={`Editar el cupón ${coupon.code}`}")
        expect(coupons).toContain("aria-label={`Eliminar el cupón ${coupon.code}`}")
        expect(readFileSync(join(process.cwd(), "app/admin/layout.tsx"), "utf8")).toContain('aria-label="Abrir el menú del panel"')
        expect(readFileSync(join(process.cwd(), "app/admin/resenas/page.tsx"), "utf8")).toContain('aria-label="Eliminar reseña"')
        const hero = readFileSync(join(process.cwd(), "features/studio/components/hero/hero-builder.tsx"), "utf8")
        for (const action of ["Subir", "Bajar", "Eliminar"]) expect(hero).toContain(`${action} la diapositiva`)
    })
})
