'use client'
// features/studio/components/hero/hero-builder.tsx

import { useCallback, useState } from 'react'
import { Plus, Trash2, ChevronDown, ChevronUp } from 'lucide-react'
import { useStudioStore } from '@/features/studio/store/studio-store'
import type { HeroConfig, HeroSlide } from '@/features/studio/types/hero.types'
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
    <div className="flex items-start gap-3 px-4 py-3 hover:bg-white/3 transition-colors">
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

function SliderRow({ label, value, min, max, step, unit, onChange }: {
  label: string
  value: number
  min: number
  max: number
  step: number
  unit?: string
  onChange: (v: number) => void
}) {
  return (
    <div className="px-4 py-2.5">
      <div className="flex items-center justify-between mb-2">
        <span className="text-[11px] text-white/80 font-medium">{label}</span>
        <span className="text-[10px] text-white/55 font-mono">{value}{unit}</span>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="w-full h-1 bg-white/10 rounded appearance-none cursor-pointer accent-[#D4AF37] focus:outline-none focus-visible:ring-1 focus-visible:ring-[#D4AF37] transition-all"
      />
    </div>
  )
}

function SelectRow({ label, value, options, onChange }: {
  label: string
  value: string
  options: { value: string; label: string }[]
  onChange: (val: string) => void
}) {
  return (
    <div className="flex items-center justify-between px-4 py-2.5 group hover:bg-white/3 transition-colors">
      <span className="text-[11px] text-white/80 font-medium">{label}</span>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="bg-white/5 border border-white/10 rounded text-[10px] text-white/80 px-2 py-1 focus:outline-none focus:border-[#D4AF37] focus:ring-1 focus:ring-[#D4AF37]/50 active:scale-[0.97] transition-all cursor-pointer focus-visible:ring-1 focus-visible:ring-[#D4AF37]"
      >
        {options.map((opt) => (
          <option key={opt.value} value={opt.value} className="bg-[#1a1a1a]">
            {opt.label}
          </option>
        ))}
      </select>
    </div>
  )
}

const FOCAL_POINTS = [
  ['0% 0%', 'arriba a la izquierda'], ['50% 0%', 'arriba'], ['100% 0%', 'arriba a la derecha'],
  ['0% 50%', 'izquierda'], ['50% 50%', 'centro'], ['100% 50%', 'derecha'],
  ['0% 100%', 'abajo a la izquierda'], ['50% 100%', 'abajo'], ['100% 100%', 'abajo a la derecha'],
] as const

/** 3×3 grid: the part of the photo that must stay in frame when the screen crops it */
function FocalPicker({ label, value, onChange }: { label: string; value?: string; onChange: (v: string) => void }) {
  const current = value || '50% 50%'
  return (
    <fieldset>
      <legend className="block text-[9px] text-white/60 uppercase tracking-wider mb-1 font-semibold">{label}</legend>
      <div className="grid grid-cols-3 gap-0.5 w-16 h-16 p-0.5 rounded bg-[#1c1c1e] border border-white/6">
        {FOCAL_POINTS.map(([pos, name]) => (
          <button
            key={pos}
            type="button"
            onClick={() => onChange(pos)}
            aria-label={`Mantener ${name}`}
            aria-pressed={current === pos}
            className={cn(
              'rounded-sm transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#D4AF37]',
              current === pos ? 'bg-[#D4AF37]' : 'bg-white/10 hover:bg-white/25'
            )}
          />
        ))}
      </div>
    </fieldset>
  )
}

export function HeroBuilder() {
  const { config, updateConfig } = useStudioStore()
  const [errorMessage, setErrorMessage] = useState('')
  const hero = config.hero

  const update = useCallback((patch: Partial<HeroConfig>) => {
    const next = { ...hero, ...patch }
    updateConfig('hero', next, 'Updated hero config')
  }, [hero, updateConfig])

  const updateSlide = useCallback((index: number, patch: Partial<HeroSlide>) => {
    const updatedSlides = [...hero.slides]
    updatedSlides[index] = { ...updatedSlides[index], ...patch }
    update({ slides: updatedSlides })
  }, [hero.slides, update])

  const addSlide = useCallback(() => {
    const newSlide: HeroSlide = {
      id: `slide-${Date.now()}`,
      image: '/images/hero-1.jpg',
      title: 'Nuevo Título',
      subtitle: 'Descripción corta del slide',
      ctaText: 'Ver Colección',
      ctaHref: '/tienda',
      textPosition: 'center',
      overlayOpacity: 0.35,
    }
    update({ slides: [...hero.slides, newSlide] })
  }, [hero.slides, update])

  const removeSlide = useCallback((index: number) => {
    setErrorMessage('')
    if (hero.slides.length <= 1) {
      setErrorMessage('Debes mantener al menos un slide en el carrusel.')
      setTimeout(() => setErrorMessage(''), 3000)
      return
    }
    const updatedSlides = hero.slides.filter((_, i) => i !== index)
    update({ slides: updatedSlides })
  }, [hero.slides, update])

  const moveSlide = useCallback((index: number, direction: 'up' | 'down') => {
    const nextIndex = direction === 'up' ? index - 1 : index + 1
    if (nextIndex < 0 || nextIndex >= hero.slides.length) return
    const updatedSlides = [...hero.slides]
    const temp = updatedSlides[index]
    updatedSlides[index] = updatedSlides[nextIndex]
    updatedSlides[nextIndex] = temp
    update({ slides: updatedSlides })
  }, [hero.slides, update])

  return (
    <div className="pb-8">
      {errorMessage && (
        <div className="mx-4 mt-4 p-3 bg-red-950/30 border border-red-900/50 rounded text-red-400 text-[11px] leading-relaxed">
          {errorMessage}
        </div>
      )}
      <SectionHeader>Ajustes del Carrusel</SectionHeader>

      <ToggleRow
        label="Reproducción Automática"
        description="Rotación automática de las imágenes."
        value={hero.autoplay}
        onChange={(v) => update({ autoplay: v })}
      />

      {hero.autoplay && (
        <SliderRow
          label="Tiempo entre transiciones"
          value={hero.autoplayDelay}
          min={2000}
          max={10000}
          step={500}
          unit="ms"
          onChange={(v) => update({ autoplayDelay: v })}
        />
      )}

      <SelectRow
        label="Tipo de Transición"
        value={hero.transitionType}
        options={[
          { value: 'fade', label: 'Desvanecimiento (Fade)' },
          { value: 'slide', label: 'Desplazamiento (Slide)' },
          { value: 'zoom', label: 'Zoom suave' },
        ]}
        onChange={(v) => update({ transitionType: v as any })}
      />

      <SliderRow
        label="Duración de Transición"
        value={hero.transitionDuration}
        min={300}
        max={2000}
        step={100}
        unit="ms"
        onChange={(v) => update({ transitionDuration: v })}
      />

      <ToggleRow
        label="Efecto Parallax"
        description="Efecto de profundidad al hacer scroll."
        value={hero.parallaxEnabled}
        onChange={(v) => update({ parallaxEnabled: v })}
      />

      <SelectRow
        label="Altura del Hero"
        value={hero.height}
        options={[
          { value: '100vh', label: 'Pantalla Completa (100vh)' },
          { value: '80vh', label: 'Mediano (80vh)' },
          { value: '60vh', label: 'Pequeño (60vh)' },
        ]}
        onChange={(v) => update({ height: v })}
      />

      <SectionHeader>Diapositivas ({hero.slides.length})</SectionHeader>

      <div className="space-y-4 px-3">
        {hero.slides.map((slide, idx) => (
          <div key={slide.id} className="group p-1 bg-[#161616] border border-white/6 rounded-2xl transition-all duration-200">
            <div className="p-3.5 space-y-3 rounded-[calc(1rem-4px)] bg-transparent">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-bold text-[#D4AF37] uppercase tracking-wider">Slide #{idx + 1}</span>
                <div className="flex items-center gap-1">
                  <button
                    disabled={idx === 0}
                    onClick={() => moveSlide(idx, 'up')}
                    aria-label={`Subir la diapositiva ${idx + 1}`}
                    className="w-5 h-5 flex items-center justify-center rounded text-white/50 hover:text-white hover:bg-white/10 disabled:opacity-20 transition-all focus-visible:ring-1 focus-visible:ring-[#D4AF37] focus-visible:outline-none active:scale-[0.9]"
                  >
                    <ChevronUp className="w-3.5 h-3.5" />
                  </button>
                  <button
                    disabled={idx === hero.slides.length - 1}
                    onClick={() => moveSlide(idx, 'down')}
                    aria-label={`Bajar la diapositiva ${idx + 1}`}
                    className="w-5 h-5 flex items-center justify-center rounded text-white/50 hover:text-white hover:bg-white/10 disabled:opacity-20 transition-all focus-visible:ring-1 focus-visible:ring-[#D4AF37] focus-visible:outline-none active:scale-[0.9]"
                  >
                    <ChevronDown className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={() => removeSlide(idx)}
                    aria-label={`Eliminar la diapositiva ${idx + 1}`}
                    className="w-5 h-5 flex items-center justify-center rounded text-red-400 hover:text-red-500 hover:bg-red-500/10 transition-all focus-visible:ring-1 focus-visible:ring-red-400 focus-visible:outline-none active:scale-[0.9]"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              <div className="space-y-2">
                <div>
                  <label htmlFor={`slide-${idx}-imagen-url`} className="block text-[9px] text-white/60 uppercase tracking-wider mb-1 font-semibold">Imagen URL</label>
                  <input id={`slide-${idx}-imagen-url`}
                    type="text"
                    value={slide.image}
                    onChange={(e) => updateSlide(idx, { image: e.target.value })}
                    placeholder="/images/hero-1.jpg"
                    className="w-full bg-[#1c1c1e] border border-white/6 rounded-lg px-3 py-1.5 text-[10px] text-white/85 placeholder:text-white/30 focus:outline-none focus:border-[#D4AF37] focus:ring-1 focus:ring-[#D4AF37]/40 focus-visible:ring-1 focus-visible:ring-[#D4AF37] transition-all font-mono"
                  />
                </div>

                <div>
                  <label htmlFor={`hero-mobile-${slide.id}`} className="block text-[9px] text-white/60 uppercase tracking-wider mb-1 font-semibold">Imagen para móvil (opcional)</label>
                  <input
                    id={`hero-mobile-${slide.id}`}
                    type="text"
                    value={slide.mobileImage ?? ''}
                    onChange={(e) => updateSlide(idx, { mobileImage: e.target.value || undefined })}
                    placeholder="Vertical 4:5 o 9:16 — si falta, se recorta la de escritorio"
                    className="w-full bg-[#1c1c1e] border border-white/6 rounded-lg px-3 py-1.5 text-[10px] text-white/85 placeholder:text-white/30 focus:outline-none focus:border-[#D4AF37] focus:ring-1 focus:ring-[#D4AF37]/40 focus-visible:ring-1 focus-visible:ring-[#D4AF37] transition-all font-mono"
                  />
                </div>

                <div>
                  <label htmlFor={`hero-alt-${slide.id}`} className="block text-[9px] text-white/60 uppercase tracking-wider mb-1 font-semibold">Texto alternativo</label>
                  <input
                    id={`hero-alt-${slide.id}`}
                    type="text"
                    value={slide.imageAlt ?? ''}
                    onChange={(e) => updateSlide(idx, { imageAlt: e.target.value || undefined })}
                    placeholder="Ej. Modelo con aretes de cristal dorado"
                    maxLength={160}
                    className="w-full bg-[#1c1c1e] border border-white/6 rounded-lg px-3 py-1.5 text-[10px] text-white/85 placeholder:text-white/30 focus:outline-none focus:border-[#D4AF37] focus:ring-1 focus:ring-[#D4AF37]/40 focus-visible:ring-1 focus-visible:ring-[#D4AF37] transition-all"
                  />
                  <p className="text-[9px] text-white/55 mt-1">Describe la foto para quien no puede verla. Déjalo vacío si es solo decorativa.</p>
                </div>

                <div className="flex gap-6">
                  <FocalPicker label="Punto focal" value={slide.focalPoint} onChange={(v) => updateSlide(idx, { focalPoint: v })} />
                  <FocalPicker label="En móvil" value={slide.mobileFocalPoint ?? slide.focalPoint} onChange={(v) => updateSlide(idx, { mobileFocalPoint: v })} />
                  <p className="text-[9px] text-white/55 self-end leading-snug">La zona elegida (p. ej. el rostro o la joya) queda siempre a la vista al recortar.</p>
                </div>

                <div>
                  <label htmlFor={`slide-${idx}-titulo`} className="block text-[9px] text-white/60 uppercase tracking-wider mb-1 font-semibold">Título</label>
                  <input id={`slide-${idx}-titulo`}
                    type="text"
                    value={slide.title}
                    onChange={(e) => updateSlide(idx, { title: e.target.value })}
                    className="w-full bg-[#1c1c1e] border border-white/6 rounded-lg px-3 py-1.5 text-[10px] text-white/85 focus:outline-none focus:border-[#D4AF37] focus:ring-1 focus:ring-[#D4AF37]/40 focus-visible:ring-1 focus-visible:ring-[#D4AF37] transition-all"
                  />
                </div>

                <div>
                  <label htmlFor={`slide-${idx}-subtitulo`} className="block text-[9px] text-white/60 uppercase tracking-wider mb-1 font-semibold">Subtítulo</label>
                  <input id={`slide-${idx}-subtitulo`}
                    type="text"
                    value={slide.subtitle ?? ''}
                    onChange={(e) => updateSlide(idx, { subtitle: e.target.value || undefined })}
                    className="w-full bg-[#1c1c1e] border border-white/6 rounded-lg px-3 py-1.5 text-[10px] text-white/85 focus:outline-none focus:border-[#D4AF37] focus:ring-1 focus:ring-[#D4AF37]/40 focus-visible:ring-1 focus-visible:ring-[#D4AF37] transition-all"
                  />
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label htmlFor={`slide-${idx}-texto-boton`} className="block text-[9px] text-white/60 uppercase tracking-wider mb-1 font-semibold">Texto Botón</label>
                    <input id={`slide-${idx}-texto-boton`}
                      type="text"
                      value={slide.ctaText}
                      onChange={(e) => updateSlide(idx, { ctaText: e.target.value })}
                      className="w-full bg-[#1c1c1e] border border-white/6 rounded-lg px-3 py-1.5 text-[10px] text-white/85 focus:outline-none focus:border-[#D4AF37] focus:ring-1 focus:ring-[#D4AF37]/40 focus-visible:ring-1 focus-visible:ring-[#D4AF37] transition-all"
                    />
                  </div>
                  <div>
                    <label htmlFor={`slide-${idx}-enlace-boton`} className="block text-[9px] text-white/60 uppercase tracking-wider mb-1 font-semibold">Enlace Botón</label>
                    <input id={`slide-${idx}-enlace-boton`}
                      type="text"
                      value={slide.ctaHref}
                      onChange={(e) => updateSlide(idx, { ctaHref: e.target.value })}
                      className="w-full bg-[#1c1c1e] border border-white/6 rounded-lg px-3 py-1.5 text-[10px] text-white/85 focus:outline-none focus:border-[#D4AF37] focus:ring-1 focus:ring-[#D4AF37]/40 focus-visible:ring-1 focus-visible:ring-[#D4AF37] transition-all font-mono"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label htmlFor={`slide-${idx}-boton-secundario`} className="block text-[9px] text-white/60 uppercase tracking-wider mb-1 font-semibold">Botón Secundario</label>
                    <input id={`slide-${idx}-boton-secundario`}
                      type="text"
                      value={slide.secondaryCtaText ?? ''}
                      onChange={(e) => updateSlide(idx, { secondaryCtaText: e.target.value || undefined })}
                      placeholder="Opcional"
                      className="w-full bg-[#1c1c1e] border border-white/6 rounded-lg px-3 py-1.5 text-[10px] text-white/85 placeholder:text-white/30 focus:outline-none focus:border-[#D4AF37] focus:ring-1 focus:ring-[#D4AF37]/40 focus-visible:ring-1 focus-visible:ring-[#D4AF37] transition-all"
                    />
                  </div>
                  <div>
                    <label htmlFor={`slide-${idx}-enlace-secundario`} className="block text-[9px] text-white/60 uppercase tracking-wider mb-1 font-semibold">Enlace Secundario</label>
                    <input id={`slide-${idx}-enlace-secundario`}
                      type="text"
                      value={slide.secondaryCtaHref ?? ''}
                      onChange={(e) => updateSlide(idx, { secondaryCtaHref: e.target.value || undefined })}
                      placeholder="Opcional"
                      className="w-full bg-[#1c1c1e] border border-white/6 rounded-lg px-3 py-1.5 text-[10px] text-white/85 placeholder:text-white/30 focus:outline-none focus:border-[#D4AF37] focus:ring-1 focus:ring-[#D4AF37]/40 focus-visible:ring-1 focus-visible:ring-[#D4AF37] transition-all font-mono"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label htmlFor={`slide-${idx}-posicion-texto`} className="block text-[9px] text-white/60 uppercase tracking-wider mb-1 font-semibold">Posición Texto</label>
                    <select id={`slide-${idx}-posicion-texto`}
                      value={slide.textPosition}
                      onChange={(e) => updateSlide(idx, { textPosition: e.target.value as any })}
                      className="w-full bg-[#1c1c1e] border border-white/6 rounded-lg px-3 py-1.5 text-[10px] text-white/85 focus:outline-none focus:border-[#D4AF37] focus:ring-1 focus:ring-[#D4AF37]/40 focus-visible:ring-1 focus-visible:ring-[#D4AF37] transition-all cursor-pointer"
                    >
                      <option value="left" className="bg-[#1a1a1a]">Izquierda</option>
                      <option value="center" className="bg-[#1a1a1a]">Centro</option>
                      <option value="right" className="bg-[#1a1a1a]">Derecha</option>
                    </select>
                  </div>
                  <div>
                    <label htmlFor={`slide-${idx}-opacidad-overlay`} className="block text-[9px] text-white/60 uppercase tracking-wider mb-1 font-semibold">Opacidad Overlay ({slide.overlayOpacity})</label>
                    <input id={`slide-${idx}-opacidad-overlay`}
                      type="range"
                      min={0}
                      max={0.9}
                      step={0.05}
                      value={slide.overlayOpacity}
                      onChange={(e) => updateSlide(idx, { overlayOpacity: Number(e.target.value) })}
                      className="w-full h-1 bg-white/10 rounded appearance-none cursor-pointer accent-[#D4AF37] mt-3 focus:outline-none focus-visible:ring-1 focus-visible:ring-[#D4AF37] transition-all"
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>
        ))}

        <button
          onClick={addSlide}
          className="w-full flex items-center justify-center gap-1.5 border border-dashed border-white/20 rounded-xl p-2.5 text-[10px] uppercase tracking-wider font-semibold text-white/60 hover:text-white hover:border-white/40 hover:bg-white/5 focus-visible:ring-1 focus-visible:ring-[#D4AF37] focus-visible:outline-none active:scale-[0.98] transition-all mt-2"
        >
          <Plus className="w-3.5 h-3.5" />
          Añadir Diapositiva
        </button>
      </div>
    </div>
  )
}
