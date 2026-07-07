'use client'
// features/studio/components/header/header-builder.tsx

import { useCallback } from 'react'
import { useStudioStore } from '@/features/studio/store/studio-store'
import type { HeaderConfig } from '@/features/studio/types/header.types'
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

export function HeaderBuilder() {
  const { config, updateConfig } = useStudioStore()
  const header = config.header

  const update = useCallback((patch: Partial<HeaderConfig>) => {
    const next = { ...header, ...patch }
    updateConfig('header', next, 'Updated header config')
    saveDraft('header', next).catch(() => null)
  }, [header, updateConfig])

  // Helpers to parse sizes (e.g. '72px' -> 72)
  const heightVal = parseInt(header.height) || 72
  const blurVal = parseInt(header.blurAmount) || 0

  return (
    <div className="pb-8">
      <SectionHeader>Dimensiones y Posición</SectionHeader>
      
      <SliderRow
        label="Altura del Header"
        value={heightVal}
        min={48}
        max={120}
        step={2}
        unit="px"
        onChange={(v) => update({ height: `${v}px` })}
      />
      
      <ToggleRow
        label="Barra Fija (Sticky)"
        description="El menú permanece visible al hacer scroll."
        value={header.sticky}
        onChange={(v) => update({ sticky: v })}
      />

      <ToggleRow
        label="Fondo Transparente en Inicio"
        description="Fondo transparente sobre el Hero en la página de inicio."
        value={header.transparent}
        onChange={(v) => update({ transparent: v })}
      />

      <SectionHeader>Efecto de Fondo</SectionHeader>

      <ToggleRow
        label="Efecto de Cristal (Glassmorphism)"
        description="Aplica un fondo traslúcido estilizado."
        value={header.glassEffect}
        onChange={(v) => update({ glassEffect: v })}
      />

      {header.glassEffect && (
        <SliderRow
          label="Nivel de Desenfoque (Blur)"
          value={blurVal}
          min={0}
          max={40}
          step={2}
          unit="px"
          onChange={(v) => update({ blurAmount: `${v}px` })}
        />
      )}

      <SectionHeader>Logo</SectionHeader>

      <SelectRow
        label="Tamaño del Logo"
        value={header.logoSize}
        options={[
          { value: 'sm', label: 'Pequeño' },
          { value: 'md', label: 'Mediano' },
          { value: 'lg', label: 'Grande' },
        ]}
        onChange={(v) => update({ logoSize: v as 'sm' | 'md' | 'lg' })}
      />

      <div className="px-4 py-2">
        <label className="block text-[9px] text-white/60 mb-1.5 uppercase tracking-wider font-semibold">Padding Lateral</label>
        <input
          type="text"
          value={header.padding}
          onChange={(e) => update({ padding: e.target.value })}
          placeholder="0 2rem"
          className="w-full bg-[#1c1c1e] border border-white/6 rounded-lg px-3 py-1.5 text-[10px] text-white/85 placeholder:text-white/30 focus:outline-none focus:border-[#D4AF37] focus:ring-1 focus:ring-[#D4AF37]/40 focus-visible:ring-1 focus-visible:ring-[#D4AF37] transition-all font-mono"
        />
      </div>

      <SectionHeader>Elementos Visibles</SectionHeader>

      <ToggleRow
        label="Mostrar Club Nezus"
        value={header.showClubNezus}
        onChange={(v) => update({ showClubNezus: v })}
      />

      <ToggleRow
        label="Mostrar Búsqueda"
        value={header.showSearch}
        onChange={(v) => update({ showSearch: v })}
      />

      <ToggleRow
        label="Mostrar Lista de Deseos (Favoritos)"
        value={header.showWishlist}
        onChange={(v) => update({ showWishlist: v })}
      />

      <ToggleRow
        label="Mostrar Carrito de Compras"
        value={header.showCart}
        onChange={(v) => update({ showCart: v })}
      />

      <ToggleRow
        label="Mostrar Botón de Usuario"
        value={header.showUser}
        onChange={(v) => update({ showUser: v })}
      />
    </div>
  )
}
