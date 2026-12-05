'use client'

import { useCallback, useState } from 'react'
import { Plus, Trash2, ChevronDown, ChevronUp, Clock, Tag } from 'lucide-react'
import { useStudioStore } from '@/features/studio/store/studio-store'
import type { PromotionsConfig, PromotionSlide } from '@/features/studio/types/promotions.types'
import { cn } from '@/lib/utils'

function SectionHeader({ children }: { children: React.ReactNode }) {
  return (
    <p className="px-4 pt-5 pb-2 text-[9px] font-bold uppercase tracking-[0.3em] text-white/55">
      {children}
    </p>
  )
}

function ToggleRow({ label, description, value, onChange }: {
  label: string
  description?: string
  value: boolean
  onChange: (v: boolean) => void
}) {
  return (
    <div className="flex items-start gap-3 py-2.5 transition-colors">
      <div className="flex-1 min-w-0">
        <p className="text-[11px] text-white/80 font-medium">{label}</p>
        {description && <p className="text-[9px] text-white/50 mt-0.5 leading-relaxed">{description}</p>}
      </div>
      <button
        onClick={() => onChange(!value)}
        className={cn(
          "relative w-9 h-5 rounded-full transition-all shrink-0 mt-0.5 focus-visible:ring-1 focus-visible:ring-[#D4AF37] focus-visible:outline-none active:scale-[0.9] duration-150",
          value ? "bg-[#D4AF37]" : "bg-white/10"
        )}
      >
        <span className={cn(
          "absolute top-0.5 w-4 h-4 bg-white rounded-full shadow transition-all",
          value ? "left-4.5" : "left-0.5"
        )} />
      </button>
    </div>
  )
}

export function PromotionsBuilder() {
  const { config, updateConfig } = useStudioStore()
  const promotionsConfig = config.promotions || { promotions: [] }
  const promotions = promotionsConfig.promotions || []

  const [expandedIndex, setExpandedIndex] = useState<number>(0)

  const updatePromo = useCallback((index: number, patch: Partial<PromotionSlide>) => {
    const updatedPromos = [...promotions]
    updatedPromos[index] = { ...updatedPromos[index], ...patch }

    const nextConfig = { promotions: updatedPromos }
    updateConfig('promotions', nextConfig, `Updated promotion ${index + 1}`)
  }, [promotions, updateConfig])

  const labels = [
    'Tarjeta Principal (Izquierda - Grande)',
    'Tarjeta Superior (Derecha - Mediana)',
    'Tarjeta Inferior (Derecha - Mediana)'
  ]

  return (
    <div className="pb-8">
      <SectionHeader>Banners de Temporada (3)</SectionHeader>
      <p className="px-4 pb-4 text-[10px] text-white/55 leading-relaxed">
        Configura los textos, imágenes y cronómetros de las tarjetas promocionales de la Home.
      </p>

      <div className="space-y-3 px-3">
        {promotions.map((promo, idx) => {
          const isExpanded = expandedIndex === idx
          return (
            <div key={promo.id || idx} className="group p-1 bg-[#161616] border border-white/6 rounded-2xl transition-all duration-200">
              {/* Header */}
              <div
                onClick={() => setExpandedIndex(isExpanded ? -1 : idx)}
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault()
                    setExpandedIndex(isExpanded ? -1 : idx)
                  }
                }}
                className={cn(
                  "flex items-center justify-between px-3 py-2.5 rounded-[calc(1rem-4px)] cursor-pointer bg-transparent hover:bg-white/2 focus:outline-none focus:ring-1 focus:ring-[#D4AF37]/50 active:scale-[0.99] transition-all duration-150"
                )}
              >
                <div className="flex items-center gap-2">
                  <Tag className="w-3.5 h-3.5 text-[#D4AF37]" />
                  <span className="text-[11px] font-bold text-white/85">{labels[idx] || `Promo #${idx + 1}`}</span>
                </div>
                {isExpanded ? (
                  <ChevronUp className="w-4 h-4 text-white/50" />
                ) : (
                  <ChevronDown className="w-4 h-4 text-white/50" />
                )}
              </div>

              {/* Form Body */}
              {isExpanded && (
                <div className="p-3 border-t border-white/6 space-y-4 bg-transparent rounded-b-xl">
                  {/* Image URL */}
                  <div>
                    <label htmlFor={`promo-${idx}-url-de-imagen`} className="block text-[9px] text-white/60 uppercase tracking-wider mb-1 font-semibold">URL de Imagen</label>
                    <input id={`promo-${idx}-url-de-imagen`}
                      type="text"
                      value={promo.image_url}
                      onChange={(e) => updatePromo(idx, { image_url: e.target.value })}
                      placeholder="https://res.cloudinary.com/..."
                      className="w-full bg-[#1c1c1e] border border-white/6 rounded-lg px-3 py-1.5 text-[10px] text-white/85 placeholder:text-white/30 focus:outline-none focus:border-[#D4AF37] focus:ring-1 focus:ring-[#D4AF37]/40 focus-visible:ring-1 focus-visible:ring-[#D4AF37] transition-all font-mono"
                    />
                  </div>

                  {/* Title */}
                  <div>
                    <label htmlFor={`promo-${idx}-titulo`} className="block text-[9px] text-white/60 uppercase tracking-wider mb-1 font-semibold">Título</label>
                    <input id={`promo-${idx}-titulo`}
                      type="text"
                      value={promo.title}
                      onChange={(e) => updatePromo(idx, { title: e.target.value })}
                      className="w-full bg-[#1c1c1e] border border-white/6 rounded-lg px-3 py-1.5 text-[10px] text-white/85 focus:outline-none focus:border-[#D4AF37] focus:ring-1 focus:ring-[#D4AF37]/40 focus-visible:ring-1 focus-visible:ring-[#D4AF37] transition-all"
                    />
                  </div>

                  {/* Subtitle */}
                  <div>
                    <label htmlFor={`promo-${idx}-subtitulo-etiqueta`} className="block text-[9px] text-white/60 uppercase tracking-wider mb-1 font-semibold">Subtítulo (Etiqueta)</label>
                    <input id={`promo-${idx}-subtitulo-etiqueta`}
                      type="text"
                      value={promo.subtitle}
                      onChange={(e) => updatePromo(idx, { subtitle: e.target.value })}
                      className="w-full bg-[#1c1c1e] border border-white/6 rounded-lg px-3 py-1.5 text-[10px] text-white/85 focus:outline-none focus:border-[#D4AF37] focus:ring-1 focus:ring-[#D4AF37]/40 focus-visible:ring-1 focus-visible:ring-[#D4AF37] transition-all"
                    />
                  </div>

                  {/* Description */}
                  <div>
                    <label htmlFor={`promo-${idx}-descripcion`} className="block text-[9px] text-white/60 uppercase tracking-wider mb-1 font-semibold">Descripción</label>
                    <textarea id={`promo-${idx}-descripcion`}
                      value={promo.description}
                      onChange={(e) => updatePromo(idx, { description: e.target.value })}
                      rows={2}
                      className="w-full bg-[#1c1c1e] border border-white/6 rounded-lg px-3 py-1.5 text-[10px] text-white/85 focus:outline-none focus:border-[#D4AF37] focus:ring-1 focus:ring-[#D4AF37]/40 focus-visible:ring-1 focus-visible:ring-[#D4AF37] transition-all resize-none"
                    />
                  </div>

                  {/* Link */}
                  <div>
                    <label htmlFor={`promo-${idx}-enlace-link`} className="block text-[9px] text-white/60 uppercase tracking-wider mb-1 font-semibold">Enlace (Link)</label>
                    <input id={`promo-${idx}-enlace-link`}
                      type="text"
                      value={promo.link}
                      onChange={(e) => updatePromo(idx, { link: e.target.value })}
                      className="w-full bg-[#1c1c1e] border border-white/6 rounded-lg px-3 py-1.5 text-[10px] text-white/85 focus:outline-none focus:border-[#D4AF37] focus:ring-1 focus:ring-[#D4AF37]/40 focus-visible:ring-1 focus-visible:ring-[#D4AF37] transition-all font-mono"
                    />
                  </div>

                  {/* Countdown (only for Main promo idx === 0) */}
                  {idx === 0 && (
                    <div className="pt-3 border-t border-white/6 space-y-3">
                      <ToggleRow
                        label="Mostrar Cuenta Regresiva"
                        value={!!promo.show_countdown}
                        onChange={(v) => updatePromo(idx, { show_countdown: v })}
                      />
                      {promo.show_countdown && (
                        <div>
                          <label htmlFor={`promo-${idx}-fecha-de-finalizacion-formato-is`} className="block text-[9px] text-white/60 uppercase tracking-wider mb-1 font-semibold">
                            Fecha de Finalización (Formato ISO)
                          </label>
                          <input id={`promo-${idx}-fecha-de-finalizacion-formato-is`}
                            type="text"
                            placeholder="2026-06-30T23:59:59-05:00"
                            value={promo.countdown_date || ''}
                            onChange={(e) => updatePromo(idx, { countdown_date: e.target.value })}
                            className="w-full bg-[#1c1c1e] border border-white/6 rounded-lg px-3 py-1.5 text-[10px] text-white/85 focus:outline-none focus:border-[#D4AF37] focus:ring-1 focus:ring-[#D4AF37]/40 focus-visible:ring-1 focus-visible:ring-[#D4AF37] transition-all font-mono"
                          />
                        </div>
                      )}
                    </div>
                  )}
                </div>
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}
