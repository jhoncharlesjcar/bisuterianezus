'use client'
// features/studio/components/sections/section-builder.tsx

import { useCallback } from 'react'
import dynamic from 'next/dynamic'
import { useStudioStore } from '@/features/studio/store/studio-store'
import { SECTION_LABELS, type SectionConfig } from '@/features/studio/types/section.types'
import { saveDraft } from '@/features/studio/actions/draft.actions'

// Loaded lazily so @dnd-kit is not part of the initial Studio bundle
const SectionOrderList = dynamic(
  () => import('./section-order-list').then((mod) => mod.SectionOrderList),
  {
    ssr: false,
    loading: () => (
      <div className="p-4 text-[10px] text-white/30 tracking-wider">Cargando secciones...</div>
    ),
  }
)

export function SectionBuilder() {
  const { config, updateConfig, selectedSectionId } = useStudioStore()
  const sections = [...config.sections.sections].sort((a, b) => a.order - b.order)
  const selected = sections.find((s) => s.id === selectedSectionId)

  const updateSelected = useCallback(<K extends keyof SectionConfig>(
    key: K, value: SectionConfig[K]
  ) => {
    if (!selectedSectionId) return
    const updated = config.sections.sections.map((s) =>
      s.id === selectedSectionId ? { ...s, [key]: value } : s
    )
    const next = { sections: updated }
    updateConfig('sections', next, `Updated section ${selectedSectionId}.${String(key)}`)
    saveDraft('sections', next).catch(() => null)
  }, [selectedSectionId, config.sections, updateConfig])

  return (
    <div className="pb-8">
      <div className="mb-4">
        <SectionOrderList />
      </div>

      {/* Selected section properties */}
      {selected && (
        <>
          <div className="mx-3 h-px bg-white/6 mb-4" />
          <p className="px-4 pb-2 text-[9px] font-bold uppercase tracking-[0.3em] text-white/30">
            Propiedades: {SECTION_LABELS[selected.id]}
          </p>

          {/* Title */}
          <div className="px-4 py-2">
            <label className="block text-[10px] text-white/40 mb-1.5 uppercase tracking-wider">Título personalizado</label>
            <input
              type="text"
              placeholder="(usa el título predeterminado)"
              value={selected.title ?? ''}
              onChange={(e) => updateSelected('title', e.target.value || undefined)}
              className="w-full bg-white/5 border border-white/10 rounded px-3 py-2 text-[11px] text-white/80 placeholder:text-white/20 focus:outline-none focus:border-white/20"
            />
          </div>

          {/* Subtitle */}
          <div className="px-4 py-2">
            <label className="block text-[10px] text-white/40 mb-1.5 uppercase tracking-wider">Subtítulo</label>
            <input
              type="text"
              placeholder="(opcional)"
              value={selected.subtitle ?? ''}
              onChange={(e) => updateSelected('subtitle', e.target.value || undefined)}
              className="w-full bg-white/5 border border-white/10 rounded px-3 py-2 text-[11px] text-white/80 placeholder:text-white/20 focus:outline-none focus:border-white/20"
            />
          </div>

          {/* Background */}
          <div className="px-4 py-2">
            <label className="block text-[10px] text-white/40 mb-1.5 uppercase tracking-wider">Color de fondo</label>
            <div className="flex gap-2">
              <input
                type="text"
                placeholder="#ffffff o transparent"
                value={selected.background ?? ''}
                onChange={(e) => updateSelected('background', e.target.value || undefined)}
                className="flex-1 bg-white/5 border border-white/10 rounded px-3 py-2 text-[11px] text-white/80 placeholder:text-white/20 focus:outline-none focus:border-white/20 font-mono"
              />
              {selected.background && (
                <div
                  className="w-8 h-8 rounded border border-white/10 shrink-0"
                  style={{ background: selected.background }}
                />
              )}
            </div>
          </div>

          {/* Padding */}
          <div className="px-4 py-2 grid grid-cols-2 gap-2">
            <div>
              <label className="block text-[10px] text-white/40 mb-1.5 uppercase tracking-wider">Padding top</label>
              <input
                type="text"
                placeholder="6rem"
                value={selected.paddingTop ?? ''}
                onChange={(e) => updateSelected('paddingTop', e.target.value || undefined)}
                className="w-full bg-white/5 border border-white/10 rounded px-2 py-2 text-[11px] text-white/80 placeholder:text-white/20 focus:outline-none focus:border-white/20 font-mono"
              />
            </div>
            <div>
              <label className="block text-[10px] text-white/40 mb-1.5 uppercase tracking-wider">Padding bottom</label>
              <input
                type="text"
                placeholder="6rem"
                value={selected.paddingBottom ?? ''}
                onChange={(e) => updateSelected('paddingBottom', e.target.value || undefined)}
                className="w-full bg-white/5 border border-white/10 rounded px-2 py-2 text-[11px] text-white/80 placeholder:text-white/20 focus:outline-none focus:border-white/20 font-mono"
              />
            </div>
          </div>
        </>
      )}
    </div>
  )
}
