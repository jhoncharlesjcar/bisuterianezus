import "server-only"
import { cache } from "react"
import { unstable_cache } from "next/cache"
import { createPublicClient } from "@/lib/supabase/server"
import { STUDIO_CONFIG_TAG } from "@/lib/cache-tags"
import type { StudioConfig } from "@/features/studio/types/studio.types"
import {
  DEFAULT_STUDIO_CONFIG,
  STUDIO_CONFIG_KEYS as CONFIG_KEYS,
  withAllSections,
} from "@/features/studio/lib/config-defaults"

/**
 * Published Studio config for Server Components (root layout, metadata).
 *
 * Reads with the public (cookie-less) client and caches the result under STUDIO_CONFIG_TAG,
 * so the root layout no longer calls cookies() and storefront pages can be served from the
 * cache/CDN. Publishing in the Studio calls updateTag/revalidateTag(STUDIO_CONFIG_TAG).
 * The 5-minute revalidate is only a safety net if a publish path ever misses the tag.
 */
const loadPublishedConfig = unstable_cache(
  async (): Promise<StudioConfig> => {
    const supabase = createPublicClient()
    const { data, error } = await supabase
      .from("studio_config")
      .select("key, value")
      .in("key", CONFIG_KEYS)

    // Throwing keeps a transient failure out of the cache (the caller falls back to defaults)
    if (error) throw new Error(`studio_config: ${error.message}`)
    if (!data || data.length === 0) return DEFAULT_STUDIO_CONFIG

    const config = { ...DEFAULT_STUDIO_CONFIG } as StudioConfig
    for (const row of data) {
      const key = row.key as keyof StudioConfig
      if (CONFIG_KEYS.includes(key)) {
        ;(config as any)[key] = row.value
      }
    }
    config.sections = withAllSections(config.sections)
    return config
  },
  ["studio-published-config"],
  { tags: [STUDIO_CONFIG_TAG], revalidate: 300 }
)

/** Deduplicated per render pass (generateMetadata + RootLayout). */
export const getPublishedConfig = cache(async (): Promise<StudioConfig> => {
  try {
    return await loadPublishedConfig()
  } catch (error) {
    console.error("[STUDIO_CONFIG] Using defaults:", (error as Error).message)
    return DEFAULT_STUDIO_CONFIG
  }
})
