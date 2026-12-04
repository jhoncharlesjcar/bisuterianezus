import "server-only"
import { cache } from "react"
import { unstable_cache } from "next/cache"
import { createPublicClient } from "@/lib/supabase/server"
import { SITE_CONFIG_TAG } from "@/lib/cache-tags"
import { CONTACT_COLUMNS, resolveStoreContact, type ContactConfig, type StoreContact } from "@/lib/store-contact"

/**
 * Contact details for Server Components (home page JSON-LD). Kept in Next's shared data
 * cache, not in the memory of one server instance: saving Panel → Configuración calls
 * revalidateTag(SITE_CONFIG_TAG), which reaches every instance.
 */
const loadContactConfig = unstable_cache(
    async (): Promise<ContactConfig> => {
        const { data, error } = await createPublicClient()
            .from("site_config")
            .select(CONTACT_COLUMNS.join(", "))
            .maybeSingle()
        // Throwing keeps a transient failure out of the cache (the caller uses the brand values)
        if (error) throw new Error(`site_config: ${error.message}`)
        return (data ?? {}) as ContactConfig
    },
    ["store-contact"],
    { tags: [SITE_CONFIG_TAG], revalidate: 600 }
)

export const getStoreContact = cache(async (): Promise<StoreContact> => {
    try {
        return resolveStoreContact(await loadContactConfig())
    } catch (error) {
        console.error("[STORE_CONTACT] Using brand values:", (error as Error).message)
        return resolveStoreContact(null)
    }
})
