'use client'
// features/studio/components/footer/footer-builder.tsx

import { useCallback } from 'react'
import { useStudioStore } from '@/features/studio/store/studio-store'
import type { FooterConfig } from '@/features/studio/types/footer.types'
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

export function FooterBuilder() {
  const { config, updateConfig } = useStudioStore()
  const footer = config.footer

  const update = useCallback((patch: Partial<FooterConfig>) => {
    const next = { ...footer, ...patch }
    updateConfig('footer', next, 'Updated footer config')
    saveDraft('footer', next).catch(() => null)
  }, [footer, updateConfig])

  return (
    <div className="pb-8">
      <SectionHeader>Estilo y Disposición</SectionHeader>

      <SelectRow
        label="Color de Fondo"
        value={footer.background}
        options={[
          { value: 'black', label: 'Negro absoluto' },
          { value: 'dark', label: 'Gris Oscuro' },
          { value: 'white', label: 'Blanco' },
        ]}
        onChange={(v) => update({ background: v as any })}
      />

      <SelectRow
        label="Alineación del Texto"
        value={footer.textAlignment}
        options={[
          { value: 'left', label: 'Izquierda' },
          { value: 'center', label: 'Centrado' },
        ]}
        onChange={(v) => update({ textAlignment: v as any })}
      />

      <SectionHeader>Marca y Slogan</SectionHeader>

      <div className="px-4 py-2">
        <label className="block text-[9px] text-white/60 mb-1.5 uppercase tracking-wider font-semibold">Slogan de la marca</label>
        <textarea
          rows={3}
          value={footer.slogan}
          onChange={(e) => update({ slogan: e.target.value })}
          className="w-full bg-[#1c1c1e] border border-white/6 rounded-lg px-3 py-1.5 text-[10px] text-white/85 placeholder:text-white/30 focus:outline-none focus:border-[#D4AF37] focus:ring-1 focus:ring-[#D4AF37]/40 focus-visible:ring-1 focus-visible:ring-[#D4AF37] transition-all resize-none"
        />
      </div>

      <ToggleRow
        label="Boletín de Noticias (Newsletter)"
        description="Mostrar el campo de suscripción en el pie de página."
        value={footer.showNewsletter}
        onChange={(v) => update({ showNewsletter: v })}
      />

      <ToggleRow
        label="Iconos de Redes Sociales"
        description="Muestra los links de Instagram, Facebook y TikTok."
        value={footer.showSocials}
        onChange={(v) => update({ showSocials: v })}
      />

      <SectionHeader>Datos de Contacto</SectionHeader>

      <div className="px-4 py-2 space-y-3">
        <div>
          <label className="block text-[9px] text-white/60 mb-1 uppercase tracking-wider font-semibold">Teléfono / WhatsApp</label>
          <input
            type="text"
            value={footer.contactPhone}
            onChange={(e) => update({ contactPhone: e.target.value })}
            className="w-full bg-[#1c1c1e] border border-white/6 rounded-lg px-3 py-1.5 text-[10px] text-white/85 focus:outline-none focus:border-[#D4AF37] focus:ring-1 focus:ring-[#D4AF37]/40 focus-visible:ring-1 focus-visible:ring-[#D4AF37] transition-all"
          />
        </div>

        <div>
          <label className="block text-[9px] text-white/60 mb-1 uppercase tracking-wider font-semibold">Email de Contacto</label>
          <input
            type="text"
            value={footer.contactEmail}
            onChange={(e) => update({ contactEmail: e.target.value })}
            className="w-full bg-[#1c1c1e] border border-white/6 rounded-lg px-3 py-1.5 text-[10px] text-white/85 focus:outline-none focus:border-[#D4AF37] focus:ring-1 focus:ring-[#D4AF37]/40 focus-visible:ring-1 focus-visible:ring-[#D4AF37] transition-all"
          />
        </div>

        <div>
          <label className="block text-[9px] text-white/60 mb-1 uppercase tracking-wider font-semibold">Dirección Física</label>
          <input
            type="text"
            value={footer.contactAddress}
            onChange={(e) => update({ contactAddress: e.target.value })}
            className="w-full bg-[#1c1c1e] border border-white/6 rounded-lg px-3 py-1.5 text-[10px] text-white/85 focus:outline-none focus:border-[#D4AF37] focus:ring-1 focus:ring-[#D4AF37]/40 focus-visible:ring-1 focus-visible:ring-[#D4AF37] transition-all"
          />
        </div>
      </div>

      <SectionHeader>Copyright</SectionHeader>

      <div className="px-4 py-2">
        <label className="block text-[9px] text-white/60 mb-1.5 uppercase tracking-wider font-semibold">Texto de Derechos Reservados</label>
        <input
          type="text"
          value={footer.copyrightText}
          onChange={(e) => update({ copyrightText: e.target.value })}
          className="w-full bg-[#1c1c1e] border border-white/6 rounded-lg px-3 py-1.5 text-[10px] text-white/85 focus:outline-none focus:border-[#D4AF37] focus:ring-1 focus:ring-[#D4AF37]/40 focus-visible:ring-1 focus-visible:ring-[#D4AF37] transition-all"
        />
      </div>
    </div>
  )
}
