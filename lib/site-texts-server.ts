import "server-only"
import { cache } from "react"
import { unstable_cache } from "next/cache"
import { createPublicClient } from "@/lib/supabase/server"
import { SITE_CONFIG_TAG } from "@/lib/cache-tags"

export interface SiteTexts {
    terms: string
    shipping: string
    returns: string
}

const EMPTY: SiteTexts = { terms: "", shipping: "", returns: "" }

/**
 * Policies and terms from Panel → Configuración for server-rendered pages (/terminos).
 * Shared data cache refreshed by revalidateTag(SITE_CONFIG_TAG) when Configuración is saved.
 */
const loadSiteTexts = unstable_cache(
    async (): Promise<SiteTexts> => {
        const { data, error } = await createPublicClient()
            .from("site_config")
            .select("terms_conditions, shipping_policy, return_policy")
            .maybeSingle()
        if (error) throw new Error(`site_config: ${error.message}`)
        return {
            terms: data?.terms_conditions?.trim() ?? "",
            shipping: data?.shipping_policy?.trim() ?? "",
            returns: data?.return_policy?.trim() ?? "",
        }
    },
    ["site-texts"],
    { tags: [SITE_CONFIG_TAG], revalidate: 600 }
)

export const getSiteTexts = cache(async (): Promise<SiteTexts> => {
    try {
        return await loadSiteTexts()
    } catch (error) {
        console.error("[SITE_TEXTS] Using the built-in texts:", (error as Error).message)
        return EMPTY
    }
})
