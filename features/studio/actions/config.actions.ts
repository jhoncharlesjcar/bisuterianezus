'use server'
// features/studio/actions/config.actions.ts

import { revalidatePath, updateTag } from 'next/cache'
import { STUDIO_CONFIG_TAG } from '@/lib/cache-tags'
import { createClient } from '@/lib/supabase/server'
import { requireAdmin } from '@/lib/admin-utils'
import type { StudioConfig } from '../types/studio.types'
import { DEFAULT_STUDIO_CONFIG, STUDIO_CONFIG_KEYS as CONFIG_KEYS, retireSampleCampaign, withAllSections } from '../lib/config-defaults'
import { sanitizeObject, sanitizeString } from '../lib/sanitizer'


/**
 * Fetches the currently published Studio config from Supabase.
 * Returns DEFAULT_STUDIO_CONFIG if no config has been published yet.
 */
export async function getPublishedConfig(): Promise<StudioConfig> {
  try {
    const supabase = await createClient()
    const { data, error } = await supabase
      .from('studio_config')
      .select('key, value')
      .in('key', CONFIG_KEYS)

    if (error || !data || data.length === 0) {
      return DEFAULT_STUDIO_CONFIG
    }

    const config = { ...DEFAULT_STUDIO_CONFIG } as StudioConfig
    for (const row of data) {
      const key = row.key as keyof StudioConfig
      if (CONFIG_KEYS.includes(key)) {
        ;(config as any)[key] = sanitizeObject(row.value)
      }
    }
    config.hero = retireSampleCampaign(config.hero)
    config.sections = withAllSections(config.sections)
    return config
  } catch {
    return DEFAULT_STUDIO_CONFIG
  }
}

/**
 * Publishes the full StudioConfig to Supabase.
 * Each key is upserted individually for granular updates.
 * Creates a version snapshot before publishing.
 * Revalidates the storefront pages.
 */
export async function publishConfig(
  config: StudioConfig,
  label?: string
): Promise<{ success: boolean; error?: string }> {
  try {
    const supabase = await createClient()
    const auth = await requireAdmin(supabase, "content")
    if (auth.error) return { success: false, error: auth.error.message }
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return { success: false, error: 'Not authenticated' }

    // Sanitize full configuration recursively to prevent Stored XSS
    const sanitizedConfig = sanitizeObject(config)

    // Create version snapshot before publishing
    await supabase.from('studio_versions').insert({
      config_snapshot: sanitizedConfig,
      label:           sanitizeString(label ?? '').trim().slice(0, 80) || null,
      auto_saved:      false,
      created_by:      user.id,
    })

    // Upsert each config key
    const upserts = CONFIG_KEYS.map((key) => ({
      key,
      value:        sanitizedConfig[key],
      published_by: user.id,
      published_at: new Date().toISOString(),
    }))

    const { error } = await supabase
      .from('studio_config')
      .upsert(upserts, { onConflict: 'key' })

    if (error) return { success: false, error: error.message }

    // The drafts are now live: drop them so the Studio does not reopen with stale
    // copies that would hide later changes (another admin, a scheduled publish).
    const { error: draftsError } = await supabase
      .from('studio_drafts')
      .delete()
      .eq('created_by', user.id)
      .in('key', CONFIG_KEYS)
    if (draftsError) console.error('[Studio] No se pudieron limpiar los borradores:', draftsError.message)

    // Revalidate storefront pages so changes appear immediately
    // Root layout reads the config through a tagged cache; refresh it and every page under it
    updateTag(STUDIO_CONFIG_TAG)
    revalidatePath('/', 'layout')

    return { success: true }
  } catch (e) {
    return { success: false, error: String(e) }
  }
}

/** Label of the version kept right before a reset, to bring the design back from the history */
const BEFORE_RESET_LABEL = 'Antes de restablecer'

/**
 * Publishes the factory defaults. Before, it deleted the published config and the drafts of
 * every admin with no way back. Now it keeps what is live as a version first (and stops if
 * that fails), publishes the defaults as a normal version and clears only the drafts of
 * whoever resets: "Historial de versiones" → "Antes de restablecer" → Restaurar undoes it.
 */
export async function resetConfigToDefaults(): Promise<{ success: boolean; error?: string }> {
  try {
    const supabase = await createClient()
    const auth = await requireAdmin(supabase, "content")
    if (auth.error || !auth.user) return { success: false, error: auth.error?.message ?? 'No autorizado' }

    const live = await getPublishedConfig()
    const { error: backupError } = await supabase.from('studio_versions').insert({
      config_snapshot: sanitizeObject(live),
      label:           BEFORE_RESET_LABEL,
      auto_saved:      false,
      created_by:      auth.user.id,
    })
    if (backupError) {
      return { success: false, error: 'No se pudo guardar una copia del diseño actual, así que no se restableció nada.' }
    }

    return await publishConfig(DEFAULT_STUDIO_CONFIG, 'Valores de fábrica')
  } catch (e) {
    return { success: false, error: String(e) }
  }
}
