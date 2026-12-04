// features/studio/lib/version-diff.ts
// Which Studio modules changed between two published versions, for the history list.

import type { StudioConfig } from '../types/studio.types'
import { STUDIO_CONFIG_KEYS } from './config-defaults'

export const MODULE_LABELS: Record<string, string> = {
  theme: 'Tema', header: 'Encabezado', hero: 'Hero', categories: 'Categorías',
  promotions: 'Promociones', sections: 'Secciones', motion: 'Animaciones',
  seo: 'SEO', footer: 'Pie de página', analytics: 'Analítica',
}

/** JSON with sorted keys, so two equal values compare equal whatever their key order */
function stable(value: unknown): string {
  if (value === undefined) return 'null'
  if (value === null || typeof value !== 'object') return JSON.stringify(value)
  if (Array.isArray(value)) return `[${value.map(stable).join(',')}]`
  const obj = value as Record<string, unknown>
  return `{${Object.keys(obj).filter((k) => obj[k] !== undefined).sort().map((k) => `${JSON.stringify(k)}:${stable(obj[k])}`).join(',')}}`
}

/** Labels of the modules that differ, in the Studio's order ("Hero", "Secciones"…) */
export function changedModules(
  newer: Partial<StudioConfig> | null | undefined,
  older: Partial<StudioConfig> | null | undefined,
): string[] {
  return STUDIO_CONFIG_KEYS
    .filter((key) => stable(newer?.[key]) !== stable(older?.[key]))
    .map((key) => MODULE_LABELS[key] ?? key)
}
