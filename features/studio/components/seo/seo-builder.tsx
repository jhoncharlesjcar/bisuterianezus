'use client'
// features/studio/components/seo/seo-builder.tsx

import { useCallback, useId } from 'react'
import { useStudioStore } from '@/features/studio/store/studio-store'
import type { SeoConfig } from '@/features/studio/types/seo.types'
import { cn } from '@/lib/utils'
import { cleanSiteUrl } from '@/lib/site-url'
import { DEFAULT_STUDIO_CONFIG } from '@/features/studio/lib/config-defaults'
import { SeoScore } from './seo-score'
import { OgPreview } from './og-preview'

function SectionHeader({ children }: { children: React.ReactNode }) {
  return (
    <p className="px-4 pt-5 pb-2 text-[9px] font-bold uppercase tracking-[0.3em] text-white/55">
      {children}
    </p>
  )
}

function Field({ label, value, placeholder, onChange, multiline, isMono }: {
  label: string
  value: string
  placeholder?: string
  onChange: (v: string) => void
  multiline?: boolean
  isMono?: boolean
}) {
  const id = useId()
  const cls = cn(
    "w-full bg-[#1c1c1e] border border-white/6 rounded-lg px-3 py-1.5 text-[10px] text-white/85 placeholder:text-white/30 focus:outline-none focus:border-[#D4AF37] focus:ring-1 focus:ring-[#D4AF37]/40 focus-visible:ring-1 focus-visible:ring-[#D4AF37] transition-all resize-none",
    isMono && "font-mono"
  )
  return (
    <div className="px-4 py-2">
      <label htmlFor={id} className="block text-[9px] text-white/60 mb-1.5 uppercase tracking-wider font-semibold">{label}</label>
      {multiline ? (
        <textarea id={id} rows={3} placeholder={placeholder} value={value} onChange={(e) => onChange(e.target.value)} className={cls} />
      ) : (
        <input id={id} type="text" placeholder={placeholder} value={value} onChange={(e) => onChange(e.target.value)} className={cls} />
      )}
    </div>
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

export function SeoBuilder() {
  const { config, updateConfig } = useStudioStore()
  const rawSeo = config.seo || {}

  const seo: SeoConfig = {
    siteName: rawSeo.siteName || DEFAULT_STUDIO_CONFIG.seo.siteName,
    siteDescription: (rawSeo.siteDescription && rawSeo.siteDescription.length >= 50)
      ? rawSeo.siteDescription
      : DEFAULT_STUDIO_CONFIG.seo.siteDescription,
    keywords: (rawSeo.keywords && rawSeo.keywords.trim().length > 0)
      ? rawSeo.keywords
      : DEFAULT_STUDIO_CONFIG.seo.keywords,
    defaultOgImage: (rawSeo.defaultOgImage && rawSeo.defaultOgImage !== '/og-image.jpg')
      ? rawSeo.defaultOgImage
      : DEFAULT_STUDIO_CONFIG.seo.defaultOgImage,
    canonicalDomain: rawSeo.canonicalDomain ?? '',
    jsonLdOrganization: rawSeo.jsonLdOrganization ?? true,
    jsonLdProduct: rawSeo.jsonLdProduct ?? true,
    twitterHandle: rawSeo.twitterHandle || DEFAULT_STUDIO_CONFIG.seo.twitterHandle,
    googleSiteVerification: rawSeo.googleSiteVerification || '',
    robotsTxt: rawSeo.robotsTxt || DEFAULT_STUDIO_CONFIG.seo.robotsTxt,
    pages: rawSeo.pages || [],
  }

  const update = useCallback((patch: Partial<SeoConfig>) => {
    const next = { ...seo, ...patch }
    updateConfig('seo', next, 'Updated SEO config')
  }, [seo, updateConfig])

  return (
    <div className="pb-8">
      <SeoScore seo={seo} />
      
      <SectionHeader>Global SEO</SectionHeader>
      <Field label="Nombre del sitio"    value={seo.siteName}        placeholder="Nezus Bisutería"          onChange={(v) => update({ siteName: v })} />
      <Field label="Descripción"         value={seo.siteDescription} placeholder="Descripción del sitio…"   onChange={(v) => update({ siteDescription: v })} multiline />
      <Field label="Palabras Clave"      value={seo.keywords ?? ''}        placeholder="bisutería, moda, mujer"   onChange={(v) => update({ keywords: v })} />
      <Field label="Dominio Canónico"    value={seo.canonicalDomain ?? ''} placeholder="Automático (dominio de producción)" onChange={(v) => update({ canonicalDomain: v })} isMono />
      <p className="px-4 -mt-1 pb-2 text-[9px] leading-relaxed text-white/55">
        Déjalo vacío para usar el dominio de producción de Vercel. Escribe uno (con https://) solo cuando ya esté
        conectado en Vercel → Domains: Google y los enlaces compartidos usarán esta dirección.
        {seo.canonicalDomain && !cleanSiteUrl(seo.canonicalDomain) && (
          <span role="alert" className="block text-red-400 mt-1">No es una dirección válida: se usará el dominio de producción.</span>
        )}
      </p>
      
      <OgPreview seo={seo} />
      
      <SectionHeader>Redes Sociales</SectionHeader>
      <Field label="Imagen OG por defecto" value={seo.defaultOgImage} placeholder="https://res.cloudinary.com/..." onChange={(v) => update({ defaultOgImage: v })} isMono />
      <Field label="Twitter Handle"      value={seo.twitterHandle ?? ''} placeholder="@nezusbisuteria"      onChange={(v) => update({ twitterHandle: v })} />

      <SectionHeader>Datos Estructurados (JSON-LD)</SectionHeader>
      <ToggleRow 
        label="Organization Schema" 
        description="Añade metadata estructurada sobre tu marca para Google." 
        value={seo.jsonLdOrganization ?? true} 
        onChange={(v) => update({ jsonLdOrganization: v })} 
      />
      <ToggleRow 
        label="Product Schema" 
        description="Habilita rich snippets para los productos en la tienda." 
        value={seo.jsonLdProduct ?? true} 
        onChange={(v) => update({ jsonLdProduct: v })} 
      />

      <SectionHeader>Avanzado</SectionHeader>
      <Field
        label="Google Site Verification (código o etiqueta meta)"
        value={seo.googleSiteVerification ?? ''}
        placeholder="GA1234567890"
        onChange={(v) => update({ googleSiteVerification: v })}
        isMono
      />
      
      <p className="px-4 py-2 text-[9px] leading-relaxed text-white/55">
        <span className="block text-white/70 uppercase tracking-wider font-semibold mb-1">Robots.txt</span>
        Se genera solo: permite indexar la tienda, excluye el panel, la cuenta, el checkout y las búsquedas, y
        enlaza el sitemap con el dominio de arriba.
      </p>

      <p className="px-4 pt-6 text-[10px] text-white/55 leading-relaxed font-light">
        El SEO específico por página (Page-level SEO) se configurará automáticamente en el Módulo de Páginas dinámicas.
      </p>
    </div>
  )
}
