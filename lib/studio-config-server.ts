import "server-only"
import { cache } from "react"
import { unstable_cache } from "next/cache"
import { createPublicClient } from "@/lib/supabase/server"
import { STUDIO_CONFIG_TAG } from "@/lib/cache-tags"
import type { StudioConfig } from "@/features/studio/types/studio.types"
import {
  DEFAULT_STUDIO_CONFIG,
  STUDIO_CONFIG_KEYS as CONFIG_KEYS,
  retireSampleCampaign, withAllSections,
} from "@/features/studio/lib/config-defaults"
import { sanitizeObject } from "@/features/studio/lib/sanitizer"

/**
 * Published Studio config for Server Components (root layout, metadata).
 *
 * Reads with the public (cookie-less) client and caches the result under STUDIO_CONFIG_TAG,
 * so the root layout no longer calls cookies() and storefront pages can be served from the
 * cache/CDN. Publishing in the Studio calls updateTag/revalidateTag(STUDIO_CONFIG_TAG).
 * Scheduled publishes are applied by pg_cron inside the database, which cannot call the
 * tag: the 5-minute revalidate is what brings them to the storefront. Keep it at 300 —
 * the root layout's value becomes every page's ISR interval (60 made all pages 1m).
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
        // Also repairs text saved HTML-escaped by older versions ("&amp;" → "&")
        ;(config as any)[key] = sanitizeObject(row.value)
      }
    }
    config.hero = retireSampleCampaign(config.hero)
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
