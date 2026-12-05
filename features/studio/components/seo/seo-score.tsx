'use client'
// features/studio/components/seo/seo-score.tsx

import { useMemo } from 'react'
import type { SeoConfig } from '@/features/studio/types/seo.types'
import { cn } from '@/lib/utils'
import { CheckCircle2, AlertCircle } from 'lucide-react'
import { cleanSiteUrl } from '@/lib/site-url'

interface SeoScoreProps {
  seo: SeoConfig
}

export function SeoScore({ seo }: SeoScoreProps) {
  const { score, checks } = useMemo(() => {
    let currentScore = 0
    const results = []

    // 1. Site Name (20 pts)
    if (seo.siteName && seo.siteName.length >= 3) {
      currentScore += 20
      results.push({ pass: true, text: 'Nombre del sitio configurado' })
    } else {
      results.push({ pass: false, text: 'Añade el nombre de tu sitio web' })
    }

    // 2. Description (20 pts)
    if (seo.siteDescription && seo.siteDescription.length >= 50) {
      currentScore += 20
      results.push({ pass: true, text: 'Descripción meta óptima (>50 chars)' })
    } else if (seo.siteDescription) {
      currentScore += 10
      results.push({ pass: false, text: 'La descripción es muy corta. Se recomienda al menos 50 caracteres para un buen SEO.' })
    } else {
      results.push({ pass: false, text: 'Falta la descripción del sitio web' })
    }

    // 3. Keywords (15 pts)
    if (seo.keywords && seo.keywords.trim().length > 0) {
      currentScore += 15
      results.push({ pass: true, text: 'Palabras clave definidas' })
    } else {
      results.push({ pass: false, text: 'Añade palabras clave separadas por comas' })
    }

    // 4. Default OG Image (15 pts)
    if (seo.defaultOgImage && seo.defaultOgImage !== '/og-image.jpg') {
      currentScore += 15
      results.push({ pass: true, text: 'Imagen Open Graph personalizada' })
    } else {
      results.push({ pass: false, text: 'Sube una imagen para compartir en redes sociales (Open Graph)' })
    }

    // 5. Canonical Domain (15 pts)
    // Empty is fine: the store then uses the deployment's real domain
    if (!seo.canonicalDomain?.trim()) {
      currentScore += 15
      results.push({ pass: true, text: 'Dominio automático (el de producción en Vercel)' })
    } else if (cleanSiteUrl(seo.canonicalDomain)) {
      currentScore += 15
      results.push({ pass: true, text: 'Dominio canónico configurado' })
    } else {
      results.push({ pass: false, text: 'El dominio canónico no es una dirección válida (ej: https://tudominio.com)' })
    }

    // 6. JSON-LD (15 pts)
    if (seo.jsonLdOrganization && seo.jsonLdProduct) {
      currentScore += 15
      results.push({ pass: true, text: 'Datos estructurados activados' })
    } else {
      currentScore += 5
      results.push({ pass: false, text: 'Activa los datos estructurados (JSON-LD) para mejorar los resultados en Google' })
    }

    return {
      score: currentScore,
      checks: results
    }
  }, [seo])

  let scoreColor = 'bg-red-500'
  let textColor = 'text-red-500'
  if (score >= 80) {
    scoreColor = 'bg-[#D4AF37]'
    textColor = 'text-[#D4AF37]'
  } else if (score >= 50) {
    scoreColor = 'bg-yellow-500'
    textColor = 'text-yellow-500'
  }

  return (
    <div className="px-4 py-3 bg-[#111111] border-y border-white/5">
      <div className="flex items-center justify-between mb-3">
        <span className="text-[11px] text-white/80 font-medium">Puntuación SEO</span>
        <span className={cn("text-[14px] font-bold font-mono", textColor)}>{score}/100</span>
      </div>
      
      {/* Progress Bar */}
      <div className="h-1.5 w-full bg-white/10 rounded-full overflow-hidden mb-4">
        <div 
          className={cn("h-full transition-all duration-500 ease-out", scoreColor)} 
          style={{ width: `${score}%` }}
        />
      </div>

      {/* Checklist */}
      <div className="space-y-2">
        {checks.map((check, i) => (
          <div key={i} className="flex items-start gap-2">
            {check.pass ? (
              <CheckCircle2 className="w-3.5 h-3.5 text-green-500 shrink-0 mt-0.5" />
            ) : (
              <AlertCircle className={cn("w-3.5 h-3.5 shrink-0 mt-0.5", score >= 80 ? "text-yellow-500" : "text-red-400")} />
            )}
            <span className={cn(
              "text-[10px] leading-relaxed",
              check.pass ? "text-white/55" : "text-white/80"
            )}>
              {check.text}
            </span>
          </div>
        ))}
      </div>
    </div>
  )
}
