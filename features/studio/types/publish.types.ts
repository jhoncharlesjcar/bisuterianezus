// features/studio/types/publish.types.ts
import type { StudioConfig } from './studio.types'

export interface ScheduledPublish {
  id: string
  /** Only the modules that changed (older schedules hold the full config) */
  configSnapshot: Partial<StudioConfig>
  publishAt: string
  label: string
  status: 'pending' | 'published' | 'cancelled' | 'failed'
  createdAt: string
  /** Readable names of the modules this schedule changes; null for older schedules */
  changedModules?: string[] | null
  lastError?: string | null
}
