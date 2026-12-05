import { readFileSync, readdirSync, statSync } from "node:fs"
import { join } from "node:path"
import { describe, expect, it } from "vitest"
import { cleanGoogleVerification, cleanSiteUrl, resolveSiteUrl } from "@/lib/site-url"
import { DEFAULT_STUDIO_CONFIG } from "@/features/studio/lib/config-defaults"

function walk(dir: string): string[] {
    return readdirSync(join(process.cwd(), dir)).flatMap((n) => {
        const rel = join(dir, n)
        return statSync(join(process.cwd(), rel)).isDirectory() ? walk(rel) : /\.(ts|tsx)$/.test(n) ? [rel] : []
    })
}

const vercel = { VERCEL: "1", VERCEL_ENV: "production", VERCEL_PROJECT_PRODUCTION_URL: "bisuterianezus.vercel.app" }

describe("Public address of the store", () => {
    it("uses the domain written in the Studio when it is a valid URL", () => {
        expect(resolveSiteUrl("https://Tienda.pe/", vercel)).toBe("https://tienda.pe")
        expect(resolveSiteUrl("https://tienda.pe/algo?x=1", vercel)).toBe("https://tienda.pe")
    })

    it("falls back to the domain Vercel reports, which always exists", () => {
        expect(resolveSiteUrl("", vercel)).toBe("https://bisuterianezus.vercel.app")
        expect(resolveSiteUrl(undefined, vercel)).toBe("https://bisuterianezus.vercel.app")
        expect(resolveSiteUrl("tienda sin esquema", vercel)).toBe("https://bisuterianezus.vercel.app")
        expect(resolveSiteUrl("javascript:alert(1)", vercel)).toBe("https://bisuterianezus.vercel.app")
    })

    it("ignores a localhost NEXT_PUBLIC_BASE_URL on Vercel but honours a real one", () => {
        expect(resolveSiteUrl("", { ...vercel, NEXT_PUBLIC_BASE_URL: "http://localhost:3000" })).toBe("https://bisuterianezus.vercel.app")
        expect(resolveSiteUrl("", { ...vercel, NEXT_PUBLIC_BASE_URL: "https://www.tienda.pe/" })).toBe("https://www.tienda.pe")
    })

    it("uses the preview address, then localhost in development", () => {
        expect(resolveSiteUrl("", { VERCEL: "1", VERCEL_URL: "rama-abc.vercel.app" })).toBe("https://rama-abc.vercel.app")
        expect(resolveSiteUrl("", { NEXT_PUBLIC_BASE_URL: "http://localhost:3000" })).toBe("http://localhost:3000")
        expect(resolveSiteUrl("", {})).toBe("http://localhost:3000")
    })

    it("cleans addresses", () => {
        expect(cleanSiteUrl("ftp://tienda.pe")).toBeNull()
        expect(cleanSiteUrl("https://intranet")).toBeNull()
        expect(cleanSiteUrl("")).toBeNull()
    })

    it("no longer defaults to the domain that was never registered", () => {
        expect(DEFAULT_STUDIO_CONFIG.seo.canonicalDomain).toBe("")
        const dirs = ["app", "lib", "features", "components"]
        const files = dirs.flatMap((d) => walk(d))
        const leaks = files.filter((f) => readFileSync(join(process.cwd(), f), "utf8").includes("https://nezusbisuteria.com"))
        expect(leaks).toEqual([])
    })
})

describe("Studio SEO settings that now reach the store", () => {
    it("Google verification accepts the code or the whole meta tag", () => {
        expect(cleanGoogleVerification("abcDEF123_-xyz789")).toBe("abcDEF123_-xyz789")
        expect(cleanGoogleVerification('<meta name="google-site-verification" content="abcDEF123_-xyz789" />')).toBe("abcDEF123_-xyz789")
        expect(cleanGoogleVerification("")).toBeNull()
        expect(cleanGoogleVerification('x" /><script>')).toBeNull()
    })

    it("the layout, home and product page read them", () => {
        const read = (f: string) => readFileSync(join(process.cwd(), f), "utf8")
        expect(read("app/layout.tsx")).toMatch(/verification: \{ google: googleVerification \}/)
        expect(read("app/page.tsx")).toMatch(/jsonLdOrganization === false \? null/)
        expect(read("app/producto/[slug]/page.tsx")).toMatch(/jsonLdProduct !== false/)
        expect(read("lib/whatsapp-server.ts")).not.toMatch(/NEXT_PUBLIC_BASE_URL \|\| "http:\/\/localhost/)
    })
})
