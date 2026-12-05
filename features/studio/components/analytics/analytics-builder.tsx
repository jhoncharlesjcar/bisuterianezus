'use client'
// features/studio/components/analytics/analytics-builder.tsx

import { useCallback } from 'react'
import { useStudioStore } from '@/features/studio/store/studio-store'
import type { AnalyticsConfig } from '@/features/studio/types/analytics.types'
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

export function AnalyticsBuilder() {
  const { config, updateConfig } = useStudioStore()
  const analytics = config.analytics

  const update = useCallback((patch: Partial<AnalyticsConfig>) => {
    const next = { ...analytics, ...patch }
    updateConfig('analytics', next, 'Updated analytics config')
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
          <label htmlFor="ga-google-analytics-id" className="block text-[9px] text-white/60 mb-1.5 uppercase tracking-wider font-semibold">Google Analytics ID</label>
          <input id="ga-google-analytics-id"
            type="text"
            value={analytics.googleAnalyticsId}
            onChange={(e) => update({ googleAnalyticsId: e.target.value })}
            placeholder="G-XXXXXXXXXX"
            className="w-full bg-[#1c1c1e] border border-white/6 rounded-lg px-3 py-1.5 text-[10px] text-white/85 placeholder:text-white/30 focus:outline-none focus:border-[#D4AF37] focus:ring-1 focus:ring-[#D4AF37]/40 focus-visible:ring-1 focus-visible:ring-[#D4AF37] transition-all font-mono"
          />
        </div>

        <div>
          <label htmlFor="ga-google-tag-manager-id" className="block text-[9px] text-white/60 mb-1.5 uppercase tracking-wider font-semibold">Google Tag Manager ID</label>
          <input id="ga-google-tag-manager-id"
            type="text"
            value={analytics.googleTagManagerId}
            onChange={(e) => update({ googleTagManagerId: e.target.value })}
            placeholder="GTM-XXXXXXX"
            className="w-full bg-[#1c1c1e] border border-white/6 rounded-lg px-3 py-1.5 text-[10px] text-white/85 placeholder:text-white/30 focus:outline-none focus:border-[#D4AF37] focus:ring-1 focus:ring-[#D4AF37]/40 focus-visible:ring-1 focus-visible:ring-[#D4AF37] transition-all font-mono"
          />
        </div>

        <div>
          <label htmlFor="ga-facebook-pixel-id" className="block text-[9px] text-white/60 mb-1.5 uppercase tracking-wider font-semibold">Facebook Pixel ID</label>
          <input id="ga-facebook-pixel-id"
            type="text"
            value={analytics.facebookPixelId}
            onChange={(e) => update({ facebookPixelId: e.target.value })}
            placeholder="123456789012345"
            className="w-full bg-[#1c1c1e] border border-white/6 rounded-lg px-3 py-1.5 text-[10px] text-white/85 placeholder:text-white/30 focus:outline-none focus:border-[#D4AF37] focus:ring-1 focus:ring-[#D4AF37]/40 focus-visible:ring-1 focus-visible:ring-[#D4AF37] transition-all font-mono"
          />
        </div>

        <div>
          <label htmlFor="ga-tiktok-pixel-id" className="block text-[9px] text-white/60 mb-1.5 uppercase tracking-wider font-semibold">TikTok Pixel ID</label>
          <input id="ga-tiktok-pixel-id"
            type="text"
            value={analytics.tiktokPixelId}
            onChange={(e) => update({ tiktokPixelId: e.target.value })}
            placeholder="CXXXXXXXXXXXXXXXXXX"
            className="w-full bg-[#1c1c1e] border border-white/6 rounded-lg px-3 py-1.5 text-[10px] text-white/85 placeholder:text-white/30 focus:outline-none focus:border-[#D4AF37] focus:ring-1 focus:ring-[#D4AF37]/40 focus-visible:ring-1 focus-visible:ring-[#D4AF37] transition-all font-mono"
          />
        </div>

        <div>
          <label htmlFor="ga-hotjar-site-id" className="block text-[9px] text-white/60 mb-1.5 uppercase tracking-wider font-semibold">Hotjar Site ID</label>
          <input id="ga-hotjar-site-id"
            type="text"
            value={analytics.hotjarId}
            onChange={(e) => update({ hotjarId: e.target.value })}
            placeholder="1234567"
            className="w-full bg-[#1c1c1e] border border-white/6 rounded-lg px-3 py-1.5 text-[10px] text-white/85 placeholder:text-white/30 focus:outline-none focus:border-[#D4AF37] focus:ring-1 focus:ring-[#D4AF37]/40 focus-visible:ring-1 focus-visible:ring-[#D4AF37] transition-all font-mono"
          />
        </div>
      </div>
    </div>
  )
}
