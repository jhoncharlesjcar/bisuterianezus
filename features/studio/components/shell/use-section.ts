'use client'
// features/studio/components/shell/use-section.ts
// The config of one home section (title, subtitle, customProps) as the Studio left it:
// the draft inside the Studio preview, the published version in the store.

import { useMemo } from 'react'
import { useStudioConfig } from './studio-preview-provider'
import { findSection, sectionHeading } from '../../lib/section-content'
import type { SectionConfig, SectionId } from '../../types/section.types'

export function useSection(id: SectionId): {
  section: SectionConfig | undefined
  title: string
  subtitle: string | null
} {
  const { config } = useStudioConfig()
  const section = findSection(config.sections?.sections, id)
  return useMemo(() => ({ section, ...sectionHeading(id, section) }), [id, section])
}
