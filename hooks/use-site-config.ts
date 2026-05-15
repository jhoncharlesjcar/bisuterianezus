"use client"

import { useState, useEffect } from "react"
import { createClient } from "@/lib/supabase/client"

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
}

export function useSiteConfig() {
  const [config, setConfig] = useState<SiteConfig | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    async function fetchConfig() {
      try {
        const supabase = createClient()
        const { data, error } = await supabase
          .from("site_config")
          .select("*")
          .maybeSingle()

        if (error) throw error
        
        if (data) {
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
