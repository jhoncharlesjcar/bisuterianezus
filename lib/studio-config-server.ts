import { cache } from "react"
import { getPublishedConfig as getRawPublishedConfig } from "@/features/studio/actions/config.actions"

/**
 * Version cacheada de getPublishedConfig para uso exclusivo en Server Components.
 * Deduplica múltiples llamadas (ej. generateMetadata + RootLayout) durante el mismo render pass.
 */
export const getPublishedConfig = cache(async () => {
  return getRawPublishedConfig()
})
