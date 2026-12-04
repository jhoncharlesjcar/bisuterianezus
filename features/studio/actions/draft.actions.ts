'use server'
// features/studio/actions/draft.actions.ts

import { createClient } from '@/lib/supabase/server'
import { requireAdmin } from '@/lib/admin-utils'
import type { StudioConfig } from '../types/studio.types'
import { sanitizeObject } from '../lib/sanitizer'
import { withAllSections } from '../lib/config-defaults'

/**
 * Auto-saves a single config key as a draft for the current user.
 * Called by the Studio client with a debounce.
 */
export async function saveDraft<K extends keyof StudioConfig>(
  key: K,
  value: StudioConfig[K]
): Promise<{ success: boolean; error?: string }> {
  try {
    const supabase = await createClient()
    const auth = await requireAdmin(supabase, "content")
    if (auth.error) return { success: false, error: auth.error.message }
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return { success: false, error: 'Not authenticated' }

    // Sanitize values recursively to prevent XSS injection
    const sanitizedValue = sanitizeObject(value)

    const { error } = await supabase
      .from('studio_drafts')
      .upsert(
        { key, value: sanitizedValue, created_by: user.id },
        { onConflict: 'key,created_by' }
      )

    if (error) return { success: false, error: error.message }
    return { success: true }
  } catch (e) {
    return { success: false, error: String(e) }
  }
}

/**
 * Loads all drafts for the current user.
 * Returns a partial StudioConfig with only the keys that have drafts.
 */
export async function getDrafts(): Promise<Partial<StudioConfig>> {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return {}

    const { data, error } = await supabase
      .from('studio_drafts')
      .select('key, value')
      .eq('created_by', user.id)

    if (error || !data) return {}

    const drafts: Partial<StudioConfig> = {}
    for (const row of data) {
      ;(drafts as any)[row.key] = sanitizeObject(row.value)
    }
    if (drafts.sections) drafts.sections = withAllSections(drafts.sections)
    return drafts
  } catch {
    return {}
  }
}

/**
 * Saves a full Studio auto-save version snapshot.
 * Silent fail — auto-save must never crash the Studio.
 */
export async function autoSaveVersion(config: StudioConfig): Promise<void> {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return

    await supabase.from('studio_versions').insert({
      config_snapshot: config,
      auto_saved:      true,
      created_by:      user.id,
    })
  } catch {
    // Silent fail
  }
}
