'use server'
// features/studio/actions/publish.actions.ts

import { createClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'
import type { StudioConfig } from '../types/studio.types'
import type { ScheduledPublish } from '../types/publish.types'

const CONFIG_KEYS: (keyof StudioConfig)[] = ['theme', 'header', 'hero', 'categories', 'promotions', 'sections', 'motion', 'seo', 'footer', 'analytics']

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

/**
 * Checks for pending scheduled publishes and executes them.
 * This is designed to be called on storefront loads or via webhook.
 */
export async function checkAndRunScheduledPublishes(): Promise<{ success: boolean; executedCount: number }> {
  try {
    const supabase = await createClient()
    const now = new Date().toISOString()

    // Find pending publishes that should run
    const { data: pending, error } = await supabase
      .from('studio_scheduled_publishes')
      .select('*')
      .eq('status', 'pending')
      .lte('publish_at', now)
      .order('publish_at', { ascending: true })

    if (error || !pending || pending.length === 0) {
      return { success: true, executedCount: 0 }
    }

    let executedCount = 0

    for (const task of pending) {
      const config = task.config_snapshot as StudioConfig

      // 1. Create version log entry
      await supabase.from('studio_versions').insert({
        config_snapshot: config,
        label:           `Programado: ${task.label || 'Publicación automática'}`,
        auto_saved:      false,
        created_by:      task.created_by,
        created_at:      task.publish_at, // Use the scheduled publish target date/time
      })

      // 2. Upsert config
      const upserts = CONFIG_KEYS.map((key) => ({
        key,
        value:        config[key],
        published_by: task.created_by,
        published_at: now,
      }))

      const { error: upsertErr } = await supabase
        .from('studio_config')
        .upsert(upserts, { onConflict: 'key' })

      if (upsertErr) continue

      // 3. Mark task as published
      await supabase
        .from('studio_scheduled_publishes')
        .update({ status: 'published' })
        .eq('id', task.id)

      executedCount++
    }

    if (executedCount > 0) {
      revalidatePath('/')
      revalidatePath('/tienda')
    }

    return { success: true, executedCount }
  } catch {
    return { success: false, executedCount: 0 }
  }
}
