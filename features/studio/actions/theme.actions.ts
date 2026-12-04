'use server'
// features/studio/actions/theme.actions.ts

import { createClient } from '@/lib/supabase/server'
import { requireAdmin } from '@/lib/admin-utils'
import type { ThemeConfig } from '../types/theme.types'
import type { StudioThemePreset } from '../types/studio.types'

/**
 * Lists all system and custom theme presets from Supabase.
 */
export async function listPresets(): Promise<StudioThemePreset[]> {
  try {
    const supabase = await createClient()
    const { data, error } = await supabase
      .from('studio_themes')
      .select('*')
      .order('is_system', { ascending: false })
      .order('created_at', { ascending: false })

    if (error || !data) return []

    return data.map((row) => ({
      id:           row.id,
      name:         row.name,
      slug:         row.slug,
      previewColor: row.preview_color,
      config:       row.config as ThemeConfig,
      isSystem:     row.is_system,
    }))
  } catch {
    return []
  }
}

/**
 * Saves the current ThemeConfig as a new custom preset.
 */
export async function createPreset(
  name: string,
  config: ThemeConfig,
  previewColor: string
): Promise<{ success: boolean; error?: string; preset?: StudioThemePreset }> {
  try {
    const supabase = await createClient()
    const auth = await requireAdmin(supabase, "content")
    if (auth.error) return { success: false, error: auth.error.message }
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return { success: false, error: 'Not authenticated' }

    const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, '-') + '-' + Date.now()

    const { data, error } = await supabase
      .from('studio_themes')
      .insert({
        name,
        slug,
        preview_color: previewColor,
        config,
        is_system:     false,
        created_by:    user.id,
      })
      .select()
      .single()

    if (error || !data) return { success: false, error: error?.message || 'Failed to create preset' }

    return {
      success: true,
      preset: {
        id:           data.id,
        name:         data.name,
        slug:         data.slug,
        previewColor: data.preview_color,
        config:       data.config as ThemeConfig,
        isSystem:     data.is_system,
      },
    }
  } catch (e) {
    return { success: false, error: String(e) }
  }
}

/**
 * Deletes a custom theme preset.
 */
export async function deletePreset(
  presetId: string
): Promise<{ success: boolean; error?: string }> {
  try {
    const supabase = await createClient()
    const auth = await requireAdmin(supabase, "content")
    if (auth.error) return { success: false, error: auth.error.message }
    const { error } = await supabase
      .from('studio_themes')
      .delete()
      .eq('id', presetId)
      .eq('is_system', false) // safety check: never delete system presets

    if (error) return { success: false, error: error.message }
    return { success: true }
  } catch (e) {
    return { success: false, error: String(e) }
  }
}
