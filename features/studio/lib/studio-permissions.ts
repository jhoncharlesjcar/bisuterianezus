// features/studio/lib/studio-permissions.ts

import type { StudioModule } from '../types/studio.types'
import { STUDIO_PERMISSIONS } from '../types/studio.types'

export function hasStudioPermission(role: string | null | undefined, module: StudioModule): boolean {
  if (!role) return false
  const allowed = STUDIO_PERMISSIONS[role] ?? []
  return allowed.includes(module)
}

export function getAllowedModules(role: string | null | undefined): StudioModule[] {
  if (!role) return []
  return STUDIO_PERMISSIONS[role] ?? []
}
