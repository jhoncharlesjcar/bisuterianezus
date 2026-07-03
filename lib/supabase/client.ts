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
