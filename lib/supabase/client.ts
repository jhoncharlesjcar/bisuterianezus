import { createBrowserClient } from "@supabase/ssr"
import { env } from "@/lib/env"

export function createClient() {
  if (!env.supabaseUrl || !env.supabaseAnonKey) {
    console.warn("Supabase URL or Anon Key is missing from client environment variables. Returning safe mock client to prevent crash.");
    return {
      auth: {
        getSession: async () => ({ data: { session: null }, error: null }),
        onAuthStateChange: () => ({ data: { subscription: { unsubscribe: () => {} } } }),
      },
      from: () => ({
        select: () => ({
          eq: () => ({
            maybeSingle: async () => ({ data: null, error: null }),
          }),
        }),
      }),
    } as any
  }

  return createBrowserClient(
    env.supabaseUrl,
    env.supabaseAnonKey
  )
}
