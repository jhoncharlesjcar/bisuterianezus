'use client'
// features/studio/components/sections/section-builder.tsx

import { useCallback } from 'react'
import dynamic from 'next/dynamic'
import { useStudioStore } from '@/features/studio/store/studio-store'
import { SECTION_LABELS, type SectionConfig } from '@/features/studio/types/section.types'
import { SECTION_TEXT_DEFAULTS, SECTION_TEXT_ELSEWHERE } from '@/features/studio/lib/section-content'
import { AboutContentEditor, LookbookContentEditor, TestimonialsContentEditor } from './section-content-editors'

// Loaded lazily so @dnd-kit is not part of the initial Studio bundle
const SectionOrderList = dynamic(
  () => import('./section-order-list').then((mod) => mod.SectionOrderList),
  {
    ssr: false,
    loading: () => (
      <div className="p-4 text-[10px] text-white/55 tracking-wider">Cargando secciones...</div>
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
  }, [selectedSectionId, config.sections, updateConfig])

  // Content of the section (texts, images, lists) lives in customProps
  const updateContent = useCallback((patch: Record<string, unknown>) => {
    if (!selectedSectionId) return
    const updated = config.sections.sections.map((s) =>
      s.id === selectedSectionId ? { ...s, customProps: { ...(s.customProps ?? {}), ...patch } } : s
    )
    updateConfig('sections', { sections: updated }, `Updated section ${selectedSectionId} content`)
  }, [selectedSectionId, config.sections, updateConfig])

  const textDefaults = selected ? SECTION_TEXT_DEFAULTS[selected.id] : undefined
  const textElsewhere = selected ? SECTION_TEXT_ELSEWHERE[selected.id] : undefined
  const isNewsletter = selected?.id === 'newsletter'

  return (
    <div className="pb-8">
      <div className="mb-4">
        <SectionOrderList />
      </div>

      {/* Selected section properties */}
      {selected && (
        <>
          <div className="mx-3 h-px bg-white/6 mb-4" />
          <p className="px-4 pb-2 text-[9px] font-bold uppercase tracking-[0.3em] text-white/55">
            Propiedades: {SECTION_LABELS[selected.id]}
          </p>

          {textElsewhere ? (
            <p className="px-4 py-2 text-[11px] text-white/60 leading-relaxed">
              Los textos de esta sección se editan en el módulo <strong className="text-white/85">{textElsewhere}</strong>.
            </p>
          ) : textDefaults ? (
            <>
              {/* Title */}
              <div className="px-4 py-2">
                <label htmlFor="section-title" className="block text-[10px] text-white/60 mb-1.5 uppercase tracking-wider">Título</label>
                <input
                  id="section-title"
                  type="text"
                  maxLength={120}
                  placeholder={textDefaults.title}
                  value={selected.title ?? ''}
                  onChange={(e) => updateSelected('title', e.target.value || undefined)}
                  className="w-full bg-white/5 border border-white/10 rounded px-3 py-2 text-[11px] text-white/85 placeholder:text-white/35 focus:outline-none focus:border-white/40"
                />
              </div>

              {/* Subtitle: small line above the title (the paragraph in the newsletter) */}
              <div className="px-4 py-2">
                <label htmlFor="section-subtitle" className="block text-[10px] text-white/60 mb-1.5 uppercase tracking-wider">
                  {isNewsletter ? 'Texto' : 'Antetítulo'}
                </label>
                {isNewsletter ? (
                  <textarea
                    id="section-subtitle"
                    rows={5}
                    maxLength={600}
                    placeholder={textDefaults.subtitle ?? ''}
                    value={selected.subtitle ?? ''}
                    onChange={(e) => updateSelected('subtitle', e.target.value || undefined)}
                    className="w-full bg-white/5 border border-white/10 rounded px-3 py-2 text-[11px] text-white/85 placeholder:text-white/35 focus:outline-none focus:border-white/40 resize-y leading-relaxed"
                    aria-describedby="section-subtitle-hint"
                  />
                ) : (
                  <input
                    id="section-subtitle"
                    type="text"
                    maxLength={120}
                    placeholder={textDefaults.subtitle ?? '(sin antetítulo)'}
                    value={selected.subtitle ?? ''}
                    onChange={(e) => updateSelected('subtitle', e.target.value || undefined)}
                    className="w-full bg-white/5 border border-white/10 rounded px-3 py-2 text-[11px] text-white/85 placeholder:text-white/35 focus:outline-none focus:border-white/40"
                    aria-describedby="section-subtitle-hint"
                  />
                )}
                <p id="section-subtitle-hint" className="mt-1 text-[10px] text-white/55 leading-snug">
                  {isNewsletter
                    ? 'El enlace a los términos y condiciones se añade siempre al final.'
                    : 'Línea pequeña sobre el título. Vacío: el texto de ejemplo en gris.'}
                </p>
              </div>
            </>
          ) : null}

          {selected.id === 'about' && <AboutContentEditor props={selected.customProps ?? {}} onChange={updateContent} />}
          {selected.id === 'lookbook' && <LookbookContentEditor props={selected.customProps ?? {}} onChange={updateContent} />}
          {selected.id === 'testimonials' && <TestimonialsContentEditor props={selected.customProps ?? {}} onChange={updateContent} />}

          <div className="mx-3 h-px bg-white/6 my-4" />
          <p className="px-4 pb-2 text-[9px] font-bold uppercase tracking-[0.3em] text-white/50">Estilo</p>

          {/* Background */}
          <div className="px-4 py-2">
            <label htmlFor="section-color-de-fondo" className="block text-[10px] text-white/55 mb-1.5 uppercase tracking-wider">Color de fondo</label>
            <div className="flex gap-2">
              <input id="section-color-de-fondo"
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
              <label htmlFor="section-padding-top" className="block text-[10px] text-white/55 mb-1.5 uppercase tracking-wider">Padding top</label>
              <input id="section-padding-top"
                type="text"
                placeholder="6rem"
                value={selected.paddingTop ?? ''}
                onChange={(e) => updateSelected('paddingTop', e.target.value || undefined)}
                className="w-full bg-white/5 border border-white/10 rounded px-2 py-2 text-[11px] text-white/80 placeholder:text-white/20 focus:outline-none focus:border-white/20 font-mono"
              />
            </div>
            <div>
              <label htmlFor="section-padding-bottom" className="block text-[10px] text-white/55 mb-1.5 uppercase tracking-wider">Padding bottom</label>
              <input id="section-padding-bottom"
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
