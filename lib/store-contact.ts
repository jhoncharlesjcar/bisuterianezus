/**
 * The store's contact details in one place. Panel → Configuración is the source; the brand
 * values below only fill a field that is still empty there (or holds something unusable),
 * so the footer, the mobile menu, the store map, WhatsApp links and the home page's search
 * data (JSON-LD) always show the same thing. Pure: used by client and server code alike.
 */

/** Columns of site_config that hold contact details */
export const CONTACT_COLUMNS = ["whatsapp_number", "contact_email", "instagram_url", "facebook_url", "tiktok_url", "address"] as const

export type ContactConfig = Partial<Record<(typeof CONTACT_COLUMNS)[number], string | null>>

export const BRAND_CONTACT = {
    whatsapp: "51935128673",
    email: "bisuterianezus@gmail.com",
    instagram: "https://instagram.com/bisuterianezus",
    facebook: "https://www.facebook.com/share/1GAMLHfNR1/",
    tiktok: "https://tiktok.com/@bisuteria.nezus",
    address: "Jr. José Gálvez 444 stand N°25, Magdalena del Mar, Lima, Perú",
} as const

export type SocialNetwork = "instagram" | "facebook" | "tiktok"

export interface StoreContact {
    /** Digits only with country code, ready for wa.me (e.g. 51935128673) */
    whatsapp: string
    /** For people to read (e.g. +51 935 128 673) */
    phoneDisplay: string
    /** E.164 (e.g. +51935128673) for tel: links and search engines */
    phoneE164: string
    whatsappUrl: string
    email: string
    address: string
    socials: { network: SocialNetwork; label: string; url: string }[]
}

const SOCIAL_LABELS: Record<SocialNetwork, string> = { instagram: "Instagram", facebook: "Facebook", tiktok: "TikTok" }

/** Phone as digits with Peru's code: a 9-digit mobile gets "51" in front */
export function normalizePhone(raw: string | null | undefined): string | null {
    const digits = String(raw ?? "").replace(/\D/g, "")
    if (/^9\d{8}$/.test(digits)) return `51${digits}`
    if (digits.length >= 10 && digits.length <= 15) return digits
    return null
}

/** "51935128673" → "+51 935 128 673"; other lengths keep the code apart */
export function formatPhone(digits: string): string {
    const m = digits.match(/^51(\d{3})(\d{3})(\d{3})$/)
    if (m) return `+51 ${m[1]} ${m[2]} ${m[3]}`
    return `+${digits}`
}

/** Only absolute http(s) links reach an href (no javascript:, no typos without a scheme) */
export function cleanUrl(raw: string | null | undefined): string | null {
    const value = String(raw ?? "").trim()
    if (!value) return null
    try {
        const url = new URL(value)
        return url.protocol === "https:" || url.protocol === "http:" ? url.toString() : null
    } catch {
        return null
    }
}

function cleanEmail(raw: string | null | undefined): string | null {
    const value = String(raw ?? "").trim()
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value) ? value : null
}

export function resolveStoreContact(config?: ContactConfig | null): StoreContact {
    const whatsapp = normalizePhone(config?.whatsapp_number) ?? BRAND_CONTACT.whatsapp
    const socials = (["instagram", "facebook", "tiktok"] as const).map((network) => ({
        network,
        label: SOCIAL_LABELS[network],
        url: cleanUrl(config?.[`${network}_url`]) ?? BRAND_CONTACT[network],
    }))
    return {
        whatsapp,
        phoneDisplay: formatPhone(whatsapp),
        phoneE164: `+${whatsapp}`,
        whatsappUrl: `https://wa.me/${whatsapp}`,
        email: cleanEmail(config?.contact_email) ?? BRAND_CONTACT.email,
        address: String(config?.address ?? "").trim() || BRAND_CONTACT.address,
        socials,
    }
}

/** Organization data for search engines, from the same details the visitor sees */
export function organizationJsonLd(contact: StoreContact, siteUrl = "https://nezusbisuteria.com") {
    return {
        "@context": "https://schema.org",
        "@type": "Organization",
        name: "Nezus Bisutería",
        url: siteUrl,
        logo: `${siteUrl}/icon.png`,
        email: contact.email,
        address: { "@type": "PostalAddress", streetAddress: contact.address, addressCountry: "PE" },
        sameAs: contact.socials.map((s) => s.url),
        contactPoint: {
            "@type": "ContactPoint",
            telephone: contact.phoneE164,
            contactType: "customer service",
            areaServed: "PE",
            availableLanguage: "Spanish",
        },
    }
}
