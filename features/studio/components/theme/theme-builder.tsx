'use client'
// features/studio/components/theme/theme-builder.tsx

import { useCallback } from 'react'
import { useStudioStore } from '@/features/studio/store/studio-store'
import type { ThemeConfig } from '@/features/studio/types/theme.types'
import { ThemePresets } from './theme-presets'

function SectionHeader({ children }: { children: React.ReactNode }) {
  return (
    <p className="px-4 pt-5 pb-2 text-[9px] font-bold uppercase tracking-[0.3em] text-white/55">
      {children}
    </p>
  )
}

function ColorRow({ label, value, onChange }: {
  label: string
  value: string
  onChange: (val: string) => void
}) {
  return (
    <div className="flex items-center justify-between px-4 py-2.5 group hover:bg-white/3 transition-colors">
      <span className="text-[11px] text-white/80 font-medium">{label}</span>
      <div className="flex items-center gap-2">
        <span className="text-[10px] text-white/50 font-mono">{value}</span>
        <label className="relative cursor-pointer focus-within:ring-1 focus-within:ring-[#D4AF37] rounded">
          <div
            className="w-6 h-6 rounded border border-white/10 cursor-pointer active:scale-[0.9] transition-transform duration-100"
            style={{ backgroundColor: value }}
          />
          <input
            type="color"
            value={value}
            onChange={(e) => onChange(e.target.value)}
            className="absolute inset-0 opacity-0 w-full h-full cursor-pointer"
          />
        </label>
      </div>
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
  onChange: (val: number) => void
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

const FONT_OPTIONS = [
  { value: 'NovareseStd',            label: 'NovareseStd (Autodetectar)' },
  { value: 'NovareseStd-Book',       label: 'NovareseStd Book (Regular)' },
  { value: 'NovareseStd-Medium',     label: 'NovareseStd Medium (Mediano/Bold)' },
  { value: 'NovareseStd-BookItalic', label: 'NovareseStd Italic (Cursiva)' },
  { value: 'Cormorant Garamond',     label: 'Cormorant Garamond' },
  { value: 'Playfair Display',       label: 'Playfair Display' },
  { value: 'DM Serif Display',       label: 'DM Serif Display' },
  { value: 'Libre Baskerville',      label: 'Libre Baskerville' },
]
const SANS_OPTIONS = [
  { value: 'Euclid Circular A',       label: 'Euclid Circular A' },
  { value: 'NovareseStd',            label: 'NovareseStd (Autodetectar)' },
  { value: 'NovareseStd-Book',       label: 'NovareseStd Book (Regular)' },
  { value: 'NovareseStd-Medium',     label: 'NovareseStd Medium (Mediano/Bold)' },
  { value: 'NovareseStd-BookItalic', label: 'NovareseStd Italic (Cursiva)' },
  { value: 'Inter',                  label: 'Inter' },
  { value: 'DM Sans',                label: 'DM Sans' },
  { value: 'Lato',                   label: 'Lato' },
  { value: 'Outfit',                 label: 'Outfit' },
]
const EASE_OPTIONS = [
  { value: 'cubic-bezier(0.16, 1, 0.3, 1)',        label: 'Luxury (expo)' },
  { value: 'cubic-bezier(0.25, 0.46, 0.45, 0.94)', label: 'Ease-out' },
  { value: 'cubic-bezier(0.23, 1, 0.32, 1)',        label: 'Suave (expo)' },
  { value: 'linear',                                label: 'Linear' },
]

export function ThemeBuilder() {
  const { config, updateConfig } = useStudioStore()
  const theme = config.theme

  // BUG-08 FIX: read fresh theme from store on every call to avoid stale closures
  const update = useCallback((patch: Partial<ThemeConfig>) => {
    const freshTheme = useStudioStore.getState().config.theme
    const next: ThemeConfig = {
      colors:     { ...freshTheme.colors,     ...(patch.colors     ?? {}) },
      typography: { ...freshTheme.typography, ...(patch.typography ?? {}) },
      spacing:    { ...freshTheme.spacing,    ...(patch.spacing    ?? {}) },
      radius:     { ...freshTheme.radius,     ...(patch.radius     ?? {}) },
      animation:  { ...freshTheme.animation,  ...(patch.animation  ?? {}) },
    }
    updateConfig('theme', next, 'Updated theme')
  }, [updateConfig]) // ← no [theme] dep — reads fresh via getState()

  return (
    <div className="pb-8">
      {/* What actually reaches the storefront today, so nobody tunes settings that do nothing */}
      <div role="note" className="mx-4 mt-4 p-3 rounded border border-[#D4AF37]/30 bg-[#D4AF37]/5 text-[10px] leading-relaxed text-white/70">
        <p className="font-semibold text-[#D4AF37] uppercase tracking-widest text-[9px] mb-1">Qué se aplica en la tienda</p>
        <p>
          El <strong className="text-white">color de acento</strong> (realces y foco) se aplica en toda la tienda.
          El desenfoque del encabezado se ajusta en el módulo Encabezado.
          Los demás valores de esta sección se guardan, pero el diseño de la tienda todavía no los usa.
        </p>
      </div>

      {/* ── Presets ─────────────────────── */}
      <SectionHeader>Presets de Tema</SectionHeader>
      <ThemePresets />

      {/* ── Colors ─────────────────────── */}
      <SectionHeader>Colores</SectionHeader>
      <ColorRow label="Principal"   value={theme.colors.primary}    onChange={(v) => update({ colors: { ...theme.colors, primary: v } })} />
      <ColorRow label="Secundario"  value={theme.colors.secondary}  onChange={(v) => update({ colors: { ...theme.colors, secondary: v } })} />
      <ColorRow label="Acento ✓ tienda" value={theme.colors.accent}     onChange={(v) => update({ colors: { ...theme.colors, accent: v } })} />
      <ColorRow label="Fondo"       value={theme.colors.background} onChange={(v) => update({ colors: { ...theme.colors, background: v } })} />
      <ColorRow label="Texto"       value={theme.colors.foreground} onChange={(v) => update({ colors: { ...theme.colors, foreground: v } })} />
      <ColorRow label="Muted"       value={theme.colors.muted}      onChange={(v) => update({ colors: { ...theme.colors, muted: v } })} />
      <ColorRow label="Borde"       value={theme.colors.border}     onChange={(v) => update({ colors: { ...theme.colors, border: v } })} />

      {/* ── Typography ───────────────── */}
      <SectionHeader>Tipografía</SectionHeader>
      <SelectRow
        label="Fuente Serif"
        value={theme.typography.fontSerif}
        options={FONT_OPTIONS}
        onChange={(v) => update({ typography: { ...theme.typography, fontSerif: v } })}
      />
      <SelectRow
        label="Fuente Sans"
        value={theme.typography.fontSans}
        options={SANS_OPTIONS}
        onChange={(v) => update({ typography: { ...theme.typography, fontSans: v } })}
      />
      <SliderRow
        label="Tamaño base"
        value={theme.typography.scaleBase}
        min={12} max={20} step={1} unit="px"
        onChange={(v) => update({ typography: { ...theme.typography, scaleBase: v } })}
      />

      {/* ── Border Radius ────────────── */}
      <SectionHeader>Border Radius</SectionHeader>
      {(['sm', 'md', 'lg'] as const).map((key) => (
        <div key={key} className="flex items-center justify-between px-4 py-2.5">
          <span className="text-[11px] text-white/80 font-medium capitalize">{key.toUpperCase()}</span>
          <input
            type="text"
            value={theme.radius[key]}
            onChange={(e) => update({ radius: { ...theme.radius, [key]: e.target.value } })}
            className="bg-white/5 border border-white/10 rounded text-[10px] text-white/85 px-2 py-1 w-20 focus:outline-none focus:border-[#D4AF37] focus:ring-1 focus:ring-[#D4AF37]/50 focus-visible:ring-1 focus-visible:ring-[#D4AF37] focus-visible:outline-none font-mono transition-all"
          />
        </div>
      ))}

      {/* ── Animation ────────────────── */}
      <SectionHeader>Animaciones</SectionHeader>
      <SelectRow
        label="Curva de ease"
        value={theme.animation.easeLuxury}
        options={EASE_OPTIONS}
        onChange={(v) => update({ animation: { ...theme.animation, easeLuxury: v } })}
      />
      <div className="flex items-center justify-between px-4 py-2.5">
        <span className="text-[11px] text-white/80 font-medium">Duración base</span>
        <input
          type="text"
          value={theme.animation.durationBase}
          onChange={(e) => update({ animation: { ...theme.animation, durationBase: e.target.value } })}
          className="bg-white/5 border border-white/10 rounded text-[10px] text-white/85 px-2 py-1 w-20 focus:outline-none focus:border-[#D4AF37] focus:ring-1 focus:ring-[#D4AF37]/50 focus-visible:ring-1 focus-visible:ring-[#D4AF37] focus-visible:outline-none font-mono transition-all"
        />
      </div>
    </div>
  )
}
