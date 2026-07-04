'use client'
// features/studio/components/seo/seo-builder.tsx

import { useCallback } from 'react'
import { useStudioStore } from '@/features/studio/store/studio-store'
import type { SeoConfig } from '@/features/studio/types/seo.types'
import { saveDraft } from '@/features/studio/actions/draft.actions'

function Field({ label, value, placeholder, onChange, multiline }: {
  label: string
  value: string
  placeholder?: string
  onChange: (v: string) => void
  multiline?: boolean
}) {
  const cls = "w-full bg-white/5 border border-white/10 rounded px-3 py-2 text-[11px] text-white/80 placeholder:text-white/20 focus:outline-none focus:border-white/20 resize-none"
  return (
    <div className="px-4 py-2">
      <label className="block text-[10px] text-white/40 mb-1.5 uppercase tracking-wider">{label}</label>
      {multiline ? (
        <textarea rows={3} placeholder={placeholder} value={value} onChange={(e) => onChange(e.target.value)} className={cls} />
      ) : (
        <input type="text" placeholder={placeholder} value={value} onChange={(e) => onChange(e.target.value)} className={cls} />
      )}
    </div>
  )
}

export function SeoBuilder() {
  const { config, updateConfig } = useStudioStore()
  const seo = config.seo

  const update = useCallback((patch: Partial<SeoConfig>) => {
    const next = { ...seo, ...patch }
    updateConfig('seo', next, 'Updated SEO config')
    saveDraft('seo', next).catch(() => null)
  }, [seo, updateConfig])

  return (
    <div className="pb-8">
      <p className="px-4 pt-5 pb-2 text-[9px] font-bold uppercase tracking-[0.3em] text-white/30">
        SEO Global
      </p>
      <Field label="Nombre del sitio"    value={seo.siteName}        placeholder="Nezus Bisutería"          onChange={(v) => update({ siteName: v })} />
      <Field label="Descripción"         value={seo.siteDescription} placeholder="Descripción del sitio…"   onChange={(v) => update({ siteDescription: v })} multiline />
      <Field label="Imagen OG por defecto" value={seo.defaultOgImage} placeholder="/og-image.jpg"           onChange={(v) => update({ defaultOgImage: v })} />
      <Field label="Twitter Handle"      value={seo.twitterHandle ?? ''} placeholder="@nezusbisuteria"      onChange={(v) => update({ twitterHandle: v })} />

      <p className="px-4 pt-5 pb-2 text-[9px] font-bold uppercase tracking-[0.3em] text-white/30">
        Verificación
      </p>
      <Field
        label="Google Site Verification"
        value={seo.googleSiteVerification ?? ''}
        placeholder="GA1234567890"
        onChange={(v) => update({ googleSiteVerification: v })}
      />

      <p className="px-4 pt-4 text-[10px] text-white/20 leading-relaxed">
        SEO por página disponible en Fase 2.
      </p>
    </div>
  )
}
