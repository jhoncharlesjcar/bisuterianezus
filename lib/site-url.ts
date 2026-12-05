/**
 * The store's public address, for everything that leaves the site with a full URL: search
 * engines (canonical, sitemap, robots, JSON-LD), link previews (og:url) and the links in
 * WhatsApp messages. In order:
 *   1. Studio → SEO → Dominio canónico, when the store wrote one (a well-formed https URL).
 *   2. NEXT_PUBLIC_BASE_URL, unless it still says localhost on a Vercel deployment.
 *   3. The project's production domain that Vercel reports (its custom domain once one is
 *      connected, otherwise *.vercel.app), so the address always exists.
 *   4. The preview deployment's own address, then localhost for development.
 * Before, an empty Studio field fell back to nezusbisuteria.com, a domain that was never
 * registered: Google got a sitemap and canonical URLs that do not resolve.
 */

type Env = Record<string, string | undefined>

const LOCAL = /^https?:\/\/(localhost|127\.0\.0\.1|\[::1\])(:\d+)?$/i

/** "https://Shop.pe/" → "https://shop.pe"; anything that is not an absolute http(s) URL → null */
export function cleanSiteUrl(raw: string | null | undefined): string | null {
    const value = String(raw ?? "").trim()
    if (!value) return null
    try {
        const url = new URL(value)
        if (url.protocol !== "https:" && url.protocol !== "http:") return null
        if (!url.hostname.includes(".") && !LOCAL.test(url.origin)) return null
        return url.origin
    } catch {
        return null
    }
}

const fromHost = (host: string | undefined) => (host ? cleanSiteUrl(`https://${host.replace(/^https?:\/\//, "")}`) : null)

export function resolveSiteUrl(studioDomain?: string | null, env: Env = process.env): string {
    const onVercel = !!env.VERCEL || !!env.VERCEL_ENV
    const base = cleanSiteUrl(env.NEXT_PUBLIC_BASE_URL)
    return (
        cleanSiteUrl(studioDomain) ??
        (base && !(onVercel && LOCAL.test(base)) ? base : null) ??
        fromHost(env.VERCEL_PROJECT_PRODUCTION_URL ?? env.NEXT_PUBLIC_VERCEL_PROJECT_PRODUCTION_URL) ??
        fromHost(env.VERCEL_URL ?? env.NEXT_PUBLIC_VERCEL_URL) ??
        "http://localhost:3000"
    )
}

/**
 * Google Search Console verification code. Accepts the code itself or the whole meta tag
 * Google shows (<meta name="google-site-verification" content="…" />); anything else → null.
 */
export function cleanGoogleVerification(raw: string | null | undefined): string | null {
    const value = String(raw ?? "").trim()
    const code = value.match(/content=["']([^"']+)["']/i)?.[1] ?? value
    return /^[A-Za-z0-9_-]{10,100}$/.test(code) ? code : null
}
