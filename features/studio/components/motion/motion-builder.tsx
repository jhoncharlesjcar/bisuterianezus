'use client'
// features/studio/components/motion/motion-builder.tsx

import { useCallback } from 'react'
import { useStudioStore } from '@/features/studio/store/studio-store'
import type { MotionConfig } from '@/features/studio/types/motion.types'
import { saveDraft } from '@/features/studio/actions/draft.actions'
import { cn } from '@/lib/utils'

function SectionHeader({ children }: { children: React.ReactNode }) {
  return (
    <p className="px-4 pt-5 pb-2 text-[9px] font-bold uppercase tracking-[0.3em] text-white/45">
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
  label: string; value: number; min: number; max: number; step: number; unit?: string
  onChange: (v: number) => void
}) {
  return (
    <div className="px-4 py-2.5">
      <div className="flex items-center justify-between mb-2">
        <span className="text-[11px] text-white/80 font-medium">{label}</span>
        <span className="text-[10px] text-white/55 font-mono">{value}{unit}</span>
      </div>
      <input
        type="range" min={min} max={max} step={step} value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="w-full h-1 bg-white/10 rounded appearance-none cursor-pointer accent-[#D4AF37] focus:outline-none focus-visible:ring-1 focus-visible:ring-[#D4AF37] transition-all"
      />
    </div>
  )
}

export function MotionBuilder() {
  const { config, updateConfig } = useStudioStore()
  const motion = config.motion

  const update = useCallback((patch: Partial<MotionConfig>) => {
    const next = { ...motion, ...patch }
    updateConfig('motion', next, 'Updated motion config')
    saveDraft('motion', next).catch(() => null)
  }, [motion, updateConfig])

  return (
    <div className="pb-8">
      <SectionHeader>Control Global</SectionHeader>

      <ToggleRow
        label="Animaciones activas"
        description="Desactiva todas las animaciones del sitio de golpe."
        value={motion.enabled}
        onChange={(v) => update({ enabled: v })}
      />
      <ToggleRow
        label="Respetar movimiento reducido"
        description="Desactiva animaciones para usuarios con prefers-reduced-motion."
        value={motion.reducedMotion}
        onChange={(v) => update({ reducedMotion: v })}
      />
      <ToggleRow
        label="Animaciones al hacer scroll"
        description="Activa animaciones cuando el elemento entra al viewport."
        value={motion.scrollTrigger}
        onChange={(v) => update({ scrollTrigger: v })}
      />
      <ToggleRow
        label="Efectos hover"
        description="Micro-animaciones al pasar el cursor."
        value={motion.hoverEnabled}
        onChange={(v) => update({ hoverEnabled: v })}
      />

      <SectionHeader>Tiempos</SectionHeader>
      <SliderRow
        label="Duración por defecto"
        value={motion.defaultDuration}
        min={0.1} max={2} step={0.05} unit="s"
        onChange={(v) => update({ defaultDuration: v })}
      />
      <SliderRow
        label="Delay por defecto"
        value={motion.defaultDelay}
        min={0} max={1} step={0.05} unit="s"
        onChange={(v) => update({ defaultDelay: v })}
      />
      <SliderRow
        label="Stagger (entre hijos)"
        value={motion.staggerDelay}
        min={0} max={0.5} step={0.025} unit="s"
        onChange={(v) => update({ staggerDelay: v })}
      />
    </div>
  )
}
