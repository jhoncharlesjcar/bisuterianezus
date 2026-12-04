"use client"

import { useState, useEffect, useMemo } from "react"
import { createClient } from "@/lib/supabase/client"
import { clientCache, CACHE_KEYS, CACHE_TTL } from "@/lib/cache"
import { resolveStoreContact, type StoreContact } from "@/lib/store-contact"
import { getShippingRules, type ShippingRules } from "@/lib/store-settings"

export interface SiteConfig {
  whatsapp_number: string
  contact_email: string
  instagram_url: string
  facebook_url: string
  tiktok_url: string
  address: string
  shipping_policy: string
  return_policy: string
  terms_conditions: string
  announcement_messages?: string[]
  popup_active?: boolean
  popup_title?: string
  popup_content?: string
  popup_image_url?: string
  popup_link?: string
  free_shipping_threshold?: number | string | null
  shipping_cost?: number | string | null
  yape_number?: string | null
  yape_holder?: string | null
  bank_transfer_details?: string | null
}

export function useSiteConfig() {
  const [config, setConfig] = useState<SiteConfig | null>(() => {
    // Initialize from cache if available (instant render)
    return clientCache.get<SiteConfig>(CACHE_KEYS.SITE_CONFIG)
  })
  const [loading, setLoading] = useState(!config)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    // If we already have cached data, no need to fetch
    const cached = clientCache.get<SiteConfig>(CACHE_KEYS.SITE_CONFIG)
    if (cached) {
      setConfig(cached)
      setLoading(false)
      return
    }

    async function fetchConfig() {
      try {
        const supabase = createClient()
        const { data, error } = await supabase
          .from("site_config")
          .select("*")
          .maybeSingle()

        if (error) throw error
        
        if (data) {
          clientCache.set(CACHE_KEYS.SITE_CONFIG, data, CACHE_TTL.SITE_CONFIG)
          setConfig(data)
        }
      } catch (err: any) {
        console.error("Error loading site config:", err)
        setError(err.message)
      } finally {
        setLoading(false)
      }
    }

    fetchConfig()
  }, [])

  return { config, loading, error }
}


/** Contact details from Panel → Configuración, with the brand values for empty fields (lib/store-contact.ts). */
export function useStoreContact(): StoreContact {
  const { config } = useSiteConfig()
  return useMemo(() => resolveStoreContact(config), [config])
}

/** Business WhatsApp number (digits only) from Panel → Configuración, with a safe fallback. */
export function useBusinessWhatsApp(): string {
  return useStoreContact().whatsapp
}

/** Free-shipping threshold and shipping cost from Panel → Configuración (same rules the server applies). */
export function useShippingRules(): ShippingRules {
  const { config } = useSiteConfig()
  return getShippingRules(config)
}
