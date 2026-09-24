'use server'
// features/studio/actions/publish.actions.ts

import { createClient } from '@/lib/supabase/server'
import { requireAdmin } from '@/lib/admin-utils'
import type { StudioConfig } from '../types/studio.types'
import type { ScheduledPublish } from '../types/publish.types'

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
    const auth = await requireAdmin(supabase)
    if (auth.error) return { success: false, error: auth.error.message }
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return { success: false, error: 'Not authenticated' }

    const { error } = await supabase
      .from('studio_scheduled_publishes')
      .insert({
        config_snapshot: config,
        publish_at:      publishAt,
        label:           label || 'Publicación Programada',
        status:          'pending',
        created_by:      user.id,
      })

    if (error) return { success: false, error: error.message }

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
    const auth = await requireAdmin(supabase)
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
