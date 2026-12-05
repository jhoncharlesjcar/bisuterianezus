'use client'
// features/studio/components/seo/og-preview.tsx

import { useEffect, useState } from 'react'
import type { SeoConfig } from '@/features/studio/types/seo.types'
import { Globe, Link as LinkIcon } from 'lucide-react'
import { cleanSiteUrl } from '@/lib/site-url'

interface OgPreviewProps {
  seo: SeoConfig
}

export function OgPreview({ seo }: OgPreviewProps) {
  // Same rule as the store: the Studio domain when valid, else where the panel is served from
  const [here, setHere] = useState('')
  useEffect(() => setHere(window.location.host), [])
  const custom = cleanSiteUrl(seo.canonicalDomain)
  const domain = custom ? new URL(custom).hostname : here
  
  return (
    <div className="px-4 py-4 border-t border-white/5 bg-[#0a0a0a]">
      <div className="flex items-center gap-2 mb-3">
        <Globe className="w-3.5 h-3.5 text-white/40" />
        <span className="text-[11px] text-white/80 font-medium">Previsualización Social</span>
      </div>

      <div className="bg-[#1c1c1e] rounded-xl border border-white/10 overflow-hidden shadow-lg mt-2">
        {/* Image */}
        <div className="w-full aspect-[1.91/1] bg-[#2a2a2a] relative overflow-hidden">
          {seo.defaultOgImage ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img 
              src={seo.defaultOgImage} 
              alt="Open Graph Preview" 
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="absolute inset-0 flex items-center justify-center text-white/55">
              <span className="text-[10px] uppercase tracking-widest">Sin Imagen</span>
            </div>
          )}
        </div>
        
        {/* Content */}
        <div className="p-3">
          <p className="text-[#D4AF37] text-[10px] mb-1 font-medium truncate">
            {domain}
          </p>
          <p className="text-white/90 text-[13px] font-bold leading-tight mb-1 truncate">
            {seo.siteName || 'Título del Sitio'}
          </p>
          <p className="text-white/50 text-[11px] leading-snug line-clamp-2">
            {seo.siteDescription || 'La descripción del sitio web aparecerá aquí cuando la configures.'}
          </p>
        </div>
      </div>
      
      <p className="text-[9px] text-white/55 text-center mt-3 font-mono">
        Así se verá tu enlace en WhatsApp, Twitter, etc.
      </p>
    </div>
  )
}
