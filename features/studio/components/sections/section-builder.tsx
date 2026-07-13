'use client'
// features/studio/components/sections/section-builder.tsx

import { useCallback } from 'react'
import { Eye, EyeOff } from 'lucide-react'
import { useStudioStore } from '@/features/studio/store/studio-store'
import type { SectionConfig, SectionId } from '@/features/studio/types/section.types'
import { saveDraft } from '@/features/studio/actions/draft.actions'
import { cn } from '@/lib/utils'

const SECTION_LABELS: Record<SectionId, string> = {
  hero:         'Hero',
  about:        'Sobre Nosotros',
  lookbook:     'Lookbook',
  collections:  'Colecciones',
  promotions:   'Promociones',
  videoCommerce: 'Video Commerce',
  products:     'Productos',
  testimonials: 'Testimonios',
  newsletter:   'Newsletter',
  instagram:    'Instagram',
  footer:       'Footer',
}

function SectionRow({
  section,
  onToggle,
  onSelect,
  isSelected,
}: {
  section: SectionConfig
  onToggle: () => void
  onSelect: () => void
  isSelected: boolean
}) {
  return (
    <div
      className={cn(
        "flex items-center gap-2 px-3 py-2.5 mx-2 rounded cursor-pointer transition-all group",
        isSelected ? "bg-white/10" : "hover:bg-white/5"
      )}
      onClick={onSelect}
    >
      <div className="w-1 h-4 rounded-full bg-[#D4AF37]/40" />
      <span className={cn(
        "flex-1 text-[11px] font-medium tracking-wide transition-colors",
        section.visible ? "text-white/70" : "text-white/25 line-through"
      )}>
        {SECTION_LABELS[section.id] ?? section.id}
      </span>
      <button
        onClick={(e) => { e.stopPropagation(); onToggle() }}
        className={cn(
          "w-6 h-6 flex items-center justify-center rounded opacity-0 group-hover:opacity-100 transition-all",
          section.visible ? "text-white/40 hover:text-white" : "text-white/20 hover:text-white/60"
        )}
        title={section.visible ? 'Ocultar sección' : 'Mostrar sección'}
      >
        {section.visible ? <Eye className="w-3 h-3" /> : <EyeOff className="w-3 h-3" />}
      </button>
    </div>
  )
}

export function SectionBuilder() {
  const { config, updateConfig, selectedSectionId, setSelectedSection } = useStudioStore()
  const sections = [...config.sections.sections].sort((a, b) => a.order - b.order)
  const selected = sections.find((s) => s.id === selectedSectionId)

  const toggleVisibility = useCallback((id: SectionId) => {
    const updated = config.sections.sections.map((s) =>
      s.id === id ? { ...s, visible: !s.visible } : s
    )
    const next = { sections: updated }
    updateConfig('sections', next, `Toggle visibility: ${id}`)
    saveDraft('sections', next).catch(() => null)
  }, [config.sections, updateConfig])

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
      {/* Section list */}
      <p className="px-4 pt-5 pb-2 text-[9px] font-bold uppercase tracking-[0.3em] text-white/30">
        Secciones del Sitio
      </p>
      <div className="space-y-0.5 mb-4">
        {sections.map((section) => (
          <SectionRow
            key={section.id}
            section={section}
            isSelected={selectedSectionId === section.id}
            onToggle={() => toggleVisibility(section.id)}
            onSelect={() => setSelectedSection(
              selectedSectionId === section.id ? null : section.id
            )}
          />
        ))}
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
