import "server-only"
// features/studio/lib/scheduled-publish-runner.ts

import { revalidatePath, revalidateTag } from 'next/cache'
import { STUDIO_CONFIG_TAG } from '@/lib/cache-tags'
import { createAdminClient } from '@/lib/supabase/admin'
import type { StudioConfig } from '../types/studio.types'
import { STUDIO_CONFIG_KEYS } from './config-defaults'

/**
 * Checks for pending scheduled publishes and executes them.
 * pg_cron (migration 20261205) normally applies them every minute inside the database;
 * this daily Vercel cron is the fallback and refreshes the storefront cache.
 * Called only by the Vercel cron route (Bearer CRON_SECRET). It runs without a user
 * session, so it uses the service-role client; it must never be exposed as a server action.
 */
export async function runDueScheduledPublishes(): Promise<{ success: boolean; executedCount: number }> {
  try {
    const supabase = createAdminClient()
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
      const config = task.config_snapshot as Partial<StudioConfig>
      // Only the modules saved when scheduling (older rows hold the whole config)
      const keys = STUDIO_CONFIG_KEYS.filter((key) =>
        key in config && (!task.changed_keys || (task.changed_keys as string[]).includes(key))
      )

      // 1. Create version log entry
      await supabase.from('studio_versions').insert({
        config_snapshot: config,
        label:           `Programado: ${task.label || 'Publicación automática'}`,
        auto_saved:      false,
        created_by:      task.created_by,
        created_at:      task.publish_at, // Use the scheduled publish target date/time
      })

      // 2. Upsert config
      const upserts = keys.map((key) => ({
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
      revalidateTag(STUDIO_CONFIG_TAG, { expire: 0 })
      revalidatePath('/', 'layout')
    }

    return { success: true, executedCount }
  } catch {
    return { success: false, executedCount: 0 }
  }
}
