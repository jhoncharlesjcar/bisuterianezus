import { createClient } from "@supabase/supabase-js"

/**
 * Centralized admin Supabase client factory.
 * Uses the service_role key to bypass RLS — only for server-side admin operations.
 * Validates environment variables at call time with a clear error message.
 */
export function createAdminClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY

  if (!url || !serviceKey) {
    throw new Error(
      "❌ Missing SUPABASE_SERVICE_ROLE_KEY or NEXT_PUBLIC_SUPABASE_URL. " +
      "Admin operations require server-side credentials. " +
      "Please add them to your .env.local file."
    )
  }

  return createClient(url, serviceKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  })
}
