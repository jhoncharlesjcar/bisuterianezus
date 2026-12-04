'use server'
// features/studio/actions/version.actions.ts

import { createClient } from '@/lib/supabase/server'
import { requireAdmin } from '@/lib/admin-utils'
import { revalidatePath, updateTag } from 'next/cache'
import { STUDIO_CONFIG_TAG } from '@/lib/cache-tags'
import type { StudioConfig, StudioVersion } from '../types/studio.types'

/**
 * Lists the last 30 versions (both auto-saved and manual).
 */
export async function listVersions(): Promise<StudioVersion[]> {
  try {
    const supabase = await createClient()
    const { data, error } = await supabase
      .from('studio_versions')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(30)

    if (error || !data) return []

    return data.map((row) => ({
      id:             row.id,
      configSnapshot: row.config_snapshot as StudioConfig,
      label:          row.label,
      autoSaved:      row.auto_saved,
      createdBy:      row.created_by,
      createdAt:      row.created_at,
    }))
  } catch {
    return []
  }
}

/**
 * Rolls back to a specific version by republishing its config snapshot.
 */
export async function rollbackToVersion(
  versionId: string
): Promise<{ success: boolean; error?: string; config?: StudioConfig }> {
  try {
    const supabase = await createClient()
    const auth = await requireAdmin(supabase, "content")
    if (auth.error) return { success: false, error: auth.error.message }
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return { success: false, error: 'Not authenticated' }

    // Get the version
    const { data: version, error: vErr } = await supabase
      .from('studio_versions')
      .select('config_snapshot')
      .eq('id', versionId)
      .single()

    if (vErr || !version) return { success: false, error: 'Version not found' }

    const config = version.config_snapshot as StudioConfig
    const keys = Object.keys(config) as (keyof StudioConfig)[]

    const upserts = keys.map((key) => ({
      key,
      value:        config[key],
      published_by: user.id,
      published_at: new Date().toISOString(),
    }))

    const { error } = await supabase
      .from('studio_config')
      .upsert(upserts, { onConflict: 'key' })

    if (error) return { success: false, error: error.message }

    // Record the rollback as a new version
    await supabase.from('studio_versions').insert({
      config_snapshot: config,
      label:           `Restauración — ${new Date().toLocaleString('es-PE')}`,
      auto_saved:      false,
      created_by:      user.id,
    })

    // Root layout reads the config through a tagged cache; refresh it and every page under it
    updateTag(STUDIO_CONFIG_TAG)
    revalidatePath('/', 'layout')

    return { success: true, config }
  } catch (e) {
    return { success: false, error: String(e) }
  }
}

/**
 * Labels a version with a custom name.
 */
export async function labelVersion(
  versionId: string,
  label: string
): Promise<{ success: boolean; error?: string }> {
  try {
    const supabase = await createClient()
    const auth = await requireAdmin(supabase, "content")
    if (auth.error) return { success: false, error: auth.error.message }
    const { error } = await supabase
      .from('studio_versions')
      .update({ label })
      .eq('id', versionId)

    if (error) return { success: false, error: error.message }
    return { success: true }
  } catch (e) {
    return { success: false, error: String(e) }
  }
}

/**
 * Returns a lightweight preview of a version snapshot without publishing it.
 */
export interface VersionPreviewSummary {
  visibleSections: string[]
  themeName: string
  heroImage: string | null
}

export async function getVersionPreview(
  versionId: string
): Promise<{ success: boolean; error?: string; preview?: VersionPreviewSummary }> {
  try {
    const supabase = await createClient()
    const { data: version, error } = await supabase
      .from('studio_versions')
      .select('config_snapshot')
      .eq('id', versionId)
      .single()

    if (error || !version) return { success: false, error: 'Versión no encontrada' }

    const config = version.config_snapshot as StudioConfig

    // Extract visible sections in order
    const visibleSections = config.sections?.sections
      ?.filter((s: any) => s.visible)
      ?.sort((a: any, b: any) => a.order - b.order)
      ?.map((s: any) => s.id) ?? []

    // Extract theme identifier from typography serif font
    const themeName = config.theme?.typography?.fontSerif || 'Personalizado'

    // Extract hero image from first slide
    const heroImage = config.hero?.slides?.[0]?.image || null

    return {
      success: true,
      preview: { visibleSections, themeName, heroImage },
    }
  } catch (e) {
    return { success: false, error: String(e) }
  }
}

