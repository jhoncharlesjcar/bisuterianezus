'use client'
// features/studio/components/analytics/analytics-builder.tsx

import { useCallback } from 'react'
import { useStudioStore } from '@/features/studio/store/studio-store'
import type { AnalyticsConfig } from '@/features/studio/types/analytics.types'
import { saveDraft } from '@/features/studio/actions/draft.actions'
import { cn } from '@/lib/utils'

function SectionHeader({ children }: { children: React.ReactNode }) {
  return (
    <p className="px-4 pt-5 pb-2 text-[9px] font-bold uppercase tracking-[0.3em] text-white/30">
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
        <p className="text-[11px] text-white/70 font-medium">{label}</p>
        {description && <p className="text-[10px] text-white/30 mt-0.5 leading-relaxed">{description}</p>}
      </div>
      <button
        onClick={() => onChange(!value)}
        className={cn(
          "relative w-9 h-5 rounded-full transition-colors shrink-0 mt-0.5",
          value ? "bg-[#D4AF37]" : "bg-white/10"
        )}
      >
        <span className={cn(
          "absolute top-0.5 w-4 h-4 bg-white rounded-full shadow transition-all",
          value ? "left-4" : "left-0.5"
        )} />
      </button>
    </div>
  )
}

export function AnalyticsBuilder() {
  const { config, updateConfig } = useStudioStore()
  const analytics = config.analytics

  const update = useCallback((patch: Partial<AnalyticsConfig>) => {
    const next = { ...analytics, ...patch }
    updateConfig('analytics', next, 'Updated analytics config')
    saveDraft('analytics', next).catch(() => null)
  }, [analytics, updateConfig])

  return (
    <div className="pb-8">
      <SectionHeader>Control Global</SectionHeader>

      <ToggleRow
        label="Habilitar Seguimiento"
        description="Activa o desactiva la inyección de todos los píxeles de analíticas."
        value={analytics.enabled}
        onChange={(v) => update({ enabled: v })}
      />

      <SectionHeader>Píxeles & Herramientas</SectionHeader>

      <div className="px-4 py-2 space-y-4">
        <div>
          <label className="block text-[9px] text-white/40 mb-1 uppercase tracking-wider">Google Analytics ID</label>
          <input
            type="text"
            value={analytics.googleAnalyticsId}
            onChange={(e) => update({ googleAnalyticsId: e.target.value })}
            placeholder="G-XXXXXXXXXX"
            className="w-full bg-white/5 border border-white/10 rounded px-2.5 py-1.5 text-[10px] text-white/80 placeholder:text-white/20 focus:outline-none font-mono"
          />
        </div>

        <div>
          <label className="block text-[9px] text-white/40 mb-1 uppercase tracking-wider">Google Tag Manager ID</label>
          <input
            type="text"
            value={analytics.googleTagManagerId}
            onChange={(e) => update({ googleTagManagerId: e.target.value })}
            placeholder="GTM-XXXXXXX"
            className="w-full bg-white/5 border border-white/10 rounded px-2.5 py-1.5 text-[10px] text-white/80 placeholder:text-white/20 focus:outline-none font-mono"
          />
        </div>

        <div>
          <label className="block text-[9px] text-white/40 mb-1 uppercase tracking-wider">Facebook Pixel ID</label>
          <input
            type="text"
            value={analytics.facebookPixelId}
            onChange={(e) => update({ facebookPixelId: e.target.value })}
            placeholder="123456789012345"
            className="w-full bg-white/5 border border-white/10 rounded px-2.5 py-1.5 text-[10px] text-white/80 placeholder:text-white/20 focus:outline-none font-mono"
          />
        </div>

        <div>
          <label className="block text-[9px] text-white/40 mb-1 uppercase tracking-wider">TikTok Pixel ID</label>
          <input
            type="text"
            value={analytics.tiktokPixelId}
            onChange={(e) => update({ tiktokPixelId: e.target.value })}
            placeholder="CXXXXXXXXXXXXXXXXXX"
            className="w-full bg-white/5 border border-white/10 rounded px-2.5 py-1.5 text-[10px] text-white/80 placeholder:text-white/20 focus:outline-none font-mono"
          />
        </div>

        <div>
          <label className="block text-[9px] text-white/40 mb-1 uppercase tracking-wider">Hotjar Site ID</label>
          <input
            type="text"
            value={analytics.hotjarId}
            onChange={(e) => update({ hotjarId: e.target.value })}
            placeholder="1234567"
            className="w-full bg-white/5 border border-white/10 rounded px-2.5 py-1.5 text-[10px] text-white/80 placeholder:text-white/20 focus:outline-none font-mono"
          />
        </div>
      </div>
    </div>
  )
}
