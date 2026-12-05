import { readFileSync, readdirSync, statSync } from "node:fs"
import { join } from "node:path"
import { describe, expect, it } from "vitest"
import {
    BRAND_CONTACT,
    cleanUrl,
    formatPhone,
    normalizePhone,
    organizationJsonLd,
    resolveStoreContact,
} from "@/lib/store-contact"

describe("Store contact details", () => {
    it("uses the brand values while Configuración is empty", () => {
        const c = resolveStoreContact(null)
        expect(c.whatsapp).toBe(BRAND_CONTACT.whatsapp)
        expect(c.phoneDisplay).toBe("+51 935 128 673")
        expect(c.phoneE164).toBe("+51935128673")
        expect(c.whatsappUrl).toBe("https://wa.me/51935128673")
        expect(c.email).toBe(BRAND_CONTACT.email)
        expect(c.address).toBe(BRAND_CONTACT.address)
        expect(c.socials.map((s) => s.network)).toEqual(["instagram", "facebook", "tiktok"])
    })

    it("prefers what the store saved in Configuración", () => {
        const c = resolveStoreContact({
            whatsapp_number: "987 654 321",
            contact_email: " hola@nezus.pe ",
            instagram_url: "https://instagram.com/otra",
            address: "Av. Siempre Viva 123",
        })
        expect(c.whatsapp).toBe("51987654321")
        expect(c.email).toBe("hola@nezus.pe")
        expect(c.address).toBe("Av. Siempre Viva 123")
        expect(c.socials.find((s) => s.network === "instagram")?.url).toBe("https://instagram.com/otra")
        // Fields left empty keep the brand value
        expect(c.socials.find((s) => s.network === "tiktok")?.url).toBe(BRAND_CONTACT.tiktok)
    })

    it("ignores values that would break a link", () => {
        const c = resolveStoreContact({
            whatsapp_number: "123",
            contact_email: "no-es-correo",
            facebook_url: "javascript:alert(1)",
            tiktok_url: "tiktok.com/@sin-esquema",
        })
        expect(c.whatsapp).toBe(BRAND_CONTACT.whatsapp)
        expect(c.email).toBe(BRAND_CONTACT.email)
        expect(c.socials.find((s) => s.network === "facebook")?.url).toBe(BRAND_CONTACT.facebook)
        expect(c.socials.find((s) => s.network === "tiktok")?.url).toBe(BRAND_CONTACT.tiktok)
    })

    it("normalizes and formats phones", () => {
        expect(normalizePhone("+51 935-128-673")).toBe("51935128673")
        expect(normalizePhone("935128673")).toBe("51935128673")
        expect(normalizePhone("")).toBeNull()
        expect(formatPhone("51935128673")).toBe("+51 935 128 673")
        expect(formatPhone("34600111222")).toBe("+34600111222")
        expect(cleanUrl("ftp://x.com")).toBeNull()
    })

    it("tells search engines the same details the visitor sees", () => {
        const contact = resolveStoreContact({ whatsapp_number: "987654321", instagram_url: "https://instagram.com/otra" })
        const ld = organizationJsonLd(contact, "https://tienda.pe")
        expect(ld.contactPoint.telephone).toBe("+51987654321")
        expect(ld.sameAs).toContain("https://instagram.com/otra")
        expect(ld.sameAs).toHaveLength(3)
        expect(ld.email).toBe(contact.email)
    })
})

/** Every .ts/.tsx file under the app's source folders */
function sourceFiles(dir: string): string[] {
    return readdirSync(dir).flatMap((name) => {
        const path = join(dir, name)
        if (statSync(path).isDirectory()) return sourceFiles(path)
        return /\.(ts|tsx)$/.test(name) ? [path] : []
    })
}

const SOURCE = ["app", "components", "features", "hooks", "lib"].flatMap((d) => sourceFiles(join(process.cwd(), d)))

describe("One source of truth", () => {
    it("keeps the store's phone, e-mail and social links only in lib/store-contact.ts", () => {
        const allowed = [join("lib", "store-contact.ts"), join("app", "admin", "config", "page.tsx")] // the latter: input placeholders
        const leaks = SOURCE.filter((f) => !allowed.some((a) => f.endsWith(a))).filter((f) =>
            /935\s?128\s?673|bisuterianezus@|instagram\.com\/bisuterianezus|1GAMLHfNR1|@bisuteria\.nezus/.test(readFileSync(f, "utf8"))
        )
        expect(leaks).toEqual([])
    })

    it("has no server cache kept in one instance's memory", () => {
        const users = SOURCE.filter((f) => /\bserverCache\b/.test(readFileSync(f, "utf8")))
        expect(users).toEqual([])
    })
})
