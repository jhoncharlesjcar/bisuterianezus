'use server'
// features/studio/actions/publish.actions.ts

import { createClient } from '@/lib/supabase/server'
import { requireAdmin } from '@/lib/admin-utils'
import type { StudioConfig } from '../types/studio.types'
import type { ScheduledPublish } from '../types/publish.types'
import { getPublishedConfig } from './config.actions'
import { STUDIO_CONFIG_KEYS } from '../lib/config-defaults'
import { sanitizeObject } from '../lib/sanitizer'

const MODULE_LABELS: Record<string, string> = {
  theme: 'Tema', header: 'Encabezado', hero: 'Hero', categories: 'Categorías',
  promotions: 'Promociones', sections: 'Secciones', motion: 'Animaciones',
  seo: 'SEO', footer: 'Pie de página', analytics: 'Analítica',
}

/**
 * Lists all scheduled publishes.
 */
export async function getScheduledPublishes(): Promise<ScheduledPublish[]> {
  try {
    const supabase = await createClient()
    const { data, error } = await supabase
      .from('studio_scheduled_publishes')
      .select('*')
      .order('publish_at', { ascending: true })

    if (error || !data) return []

    return data.map((row) => ({
      id:             row.id,
      configSnapshot: row.config_snapshot as StudioConfig,
      publishAt:      row.publish_at,
      label:          row.label || '',
      status:         row.status as any,
      createdAt:      row.created_at,
      changedModules: (row.changed_keys as string[] | null)?.map((k) => MODULE_LABELS[k] || k) ?? null,
      lastError:      row.last_error ?? null,
    }))
  } catch {
    return []
  }
}

/**
 * Schedules a new publish.
 */
export async function schedulePublish(
  publishAt: string,
  label: string,
  config: StudioConfig
): Promise<{ success: boolean; error?: string }> {
  try {
    const supabase = await createClient()
    const auth = await requireAdmin(supabase, "content")
    if (auth.error) return { success: false, error: auth.error.message }
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return { success: false, error: 'Not authenticated' }

    const when = new Date(publishAt)
    if (Number.isNaN(when.getTime())) return { success: false, error: 'La fecha no es válida.' }
    if (when.getTime() < Date.now() + 60_000) {
      return { success: false, error: 'Elige una hora al menos 1 minuto en el futuro.' }
    }

    // Store only the modules that differ from what is live now, so changes published
    // between scheduling and the launch time are not overwritten.
    const live = await getPublishedConfig()
    const clean = sanitizeObject(config)
    const changedKeys = STUDIO_CONFIG_KEYS.filter(
      (key) => JSON.stringify(clean[key]) !== JSON.stringify(live[key])
    )
    if (changedKeys.length === 0) {
      return { success: false, error: 'No hay cambios respecto a lo publicado: no hay nada que programar.' }
    }
    const snapshot: Partial<StudioConfig> = {}
    for (const key of changedKeys) (snapshot as Record<string, unknown>)[key] = clean[key]

    const { error } = await supabase
      .from('studio_scheduled_publishes')
      .insert({
        config_snapshot: snapshot,
        changed_keys:    changedKeys,
        publish_at:      when.toISOString(),
        label:           label || 'Publicación Programada',
        status:          'pending',
        created_by:      user.id,
      })

    if (error) {
      if (error.code === 'PGRST204' || error.code === '42703') {
        return { success: false, error: 'Falta actualizar la base de datos: ejecuta la migración 20261205_scheduled_publish_cron.sql en Supabase.' }
      }
      return { success: false, error: error.message }
    }

    return { success: true }
  } catch (e) {
    return { success: false, error: String(e) }
  }
}

/**
 * Cancels a scheduled publish.
 */
export async function cancelScheduledPublish(
  id: string
): Promise<{ success: boolean; error?: string }> {
  try {
    const supabase = await createClient()
    const auth = await requireAdmin(supabase, "content")
    if (auth.error) return { success: false, error: auth.error.message }
    const { error } = await supabase
      .from('studio_scheduled_publishes')
      .update({ status: 'cancelled' })
      .eq('id', id)

    if (error) return { success: false, error: error.message }

    return { success: true }
  } catch (e) {
    return { success: false, error: String(e) }
  }
}
