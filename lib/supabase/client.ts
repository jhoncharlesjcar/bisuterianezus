import { createBrowserClient } from "@supabase/ssr"
import { env } from "@/lib/env"

export function createClient() {
  if (!env.supabaseUrl || !env.supabaseAnonKey) {
    throw new Error(
      "❌ Supabase URL or Anon Key is missing from environment variables. " +
      "Please configure NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY in your .env.local file."
    );
  }

  return createBrowserClient(
    env.supabaseUrl,
    env.supabaseAnonKey
  )
}

/**
 * Optimiza una URL de imagen de Supabase Storage para utilizar compresión AVIF/WebP.
 */
export function getOptimizedStorageUrl(url: string | null | undefined, width?: number, quality: number = 80): string {
  if (!url) return ""
  if (!url.includes("supabase.co/storage/v1/object/public/")) return url

  // Reemplaza el endpoint de object por el de renderizado optimizado
  let optimizedUrl = url.replace("/object/public/", "/render/image/public/")
  
  const params = new URLSearchParams()
  if (width) params.append("width", width.toString())
  params.append("quality", quality.toString())
  params.append("format", "avif") // Formato de destino AVIF

  const separator = optimizedUrl.includes("?") ? "&" : "?"
  return `${optimizedUrl}${separator}${params.toString()}`
}
