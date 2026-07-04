// features/studio/types/publish.types.ts
import type { StudioConfig } from './studio.types'

export interface ScheduledPublish {
  id: string
  configSnapshot: StudioConfig
  publishAt: string
  label: string
  status: 'pending' | 'published' | 'cancelled'
  createdAt: string
}
