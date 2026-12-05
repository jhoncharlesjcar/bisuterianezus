import { readFileSync, readdirSync, statSync } from "node:fs"
import { join } from "node:path"
import { describe, expect, it } from "vitest"

function sourceFiles(dir: string): string[] {
    return readdirSync(dir).flatMap((name) => {
        const path = join(dir, name)
        if (statSync(path).isDirectory()) return sourceFiles(path)
        return name.endsWith(".tsx") ? [path] : []
    })
}

/** Contrast of a semi-transparent black or white over a solid background (WCAG formula) */
function contrast(alpha: number, ink: 0 | 255, bg: number): number {
    const mix = ink * alpha + bg * (1 - alpha)
    const lum = (v: number) => {
        const c = v / 255
        return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4
    }
    const [a, b] = [lum(mix), lum(bg)].sort((x, y) => y - x)
    return (a + 0.05) / (b + 0.05)
}

// Components that render text; the other capitalized tags are icons or images
const TEXTY = new Set(["Label", "Link", "Button", "Badge", "TabsTrigger", "SelectTrigger", "SelectItem", "AccordionTrigger"])
const LOW = /(?<![\w:/[-])text-(black\/(2\d|3\d|4\d|50)|white\/(2\d|3\d|4[0-5]))(?![\w])/g

describe("Text contrast (WCAG 2.2 AA)", () => {
    it("the new shades pass 4.5:1 on white and on the dark panels", () => {
        expect(contrast(0.6, 0, 255)).toBeGreaterThanOrEqual(4.5)
        expect(contrast(0.55, 255, 10)).toBeGreaterThanOrEqual(4.5) // Studio #0a0a0a
        expect(contrast(0.55, 255, 28)).toBeGreaterThanOrEqual(4.5) // Studio fields #1c1c1e
        // and the old ones did not
        expect(contrast(0.4, 0, 255)).toBeLessThan(4.5)
        expect(contrast(0.5, 0, 255)).toBeLessThan(4.5)
        expect(contrast(0.3, 255, 10)).toBeLessThan(4.5)
    })

    it("leaves faint black or white only on icons, never on text", () => {
        const files = ["app", "components", "features"].flatMap((d) => sourceFiles(join(process.cwd(), d)))
        const offenders: string[] = []
        for (const file of files) {
            const src = readFileSync(file, "utf8")
            for (const m of src.matchAll(LOW)) {
                const before = src.slice(0, m.index)
                const tag = [...before.matchAll(/<([A-Za-z][\w.]*)/g)].pop()?.[1] ?? ""
                const isIcon = /^[A-Z]/.test(tag) && !TEXTY.has(tag)
                if (!isIcon) offenders.push(`${file.replace(process.cwd(), "")}: ${m[0]} on <${tag}>`)
            }
        }
        expect(offenders).toEqual([])
    })
})
