'use client'
// features/studio/components/shell/studio-panel.tsx
// Right properties panel — renders the active module's editor

import { useStudioStore } from '@/features/studio/store/studio-store'
import { ThemeBuilder }   from '../theme/theme-builder'
import { SectionBuilder } from '../sections/section-builder'
import { MotionBuilder }  from '../motion/motion-builder'
import { SeoBuilder }     from '../seo/seo-builder'
import { VersionHistory } from '../version/version-history'
import { HeaderBuilder }  from '../header/header-builder'
import { HeroBuilder }    from '../hero/hero-builder'
import { CategoriesBuilder } from '../categories/categories-builder'
import { PromotionsBuilder } from '../promotions/promotions-builder'
import { FooterBuilder }  from '../footer/footer-builder'
import { AnalyticsBuilder } from '../analytics/analytics-builder'
import { PublishBuilder } from '../publish/publish-builder'
import { VideoCommerceBuilder } from '../video-commerce/video-commerce-builder'
import { cn } from '@/lib/utils'

const MODULE_LABELS: Record<string, string> = {
  'video-commerce': 'Video Commerce',
  theme:      'Tema & Colores',
  header:     'Header',
  hero:       'Hero',
  categories: 'Categorías Destacadas',
  promotions: 'Colección Destacada',
  sections:   'Secciones & Disposición',
  motion:     'Animaciones',
  seo:        'SEO',
  footer:     'Footer & Newsletter',     // BUG-11 FIX
  analytics:  'Analíticas',             // BUG-11 FIX
  versions:   'Historial de Versiones',
  publish:    'Publicar & Programar',
}

export function StudioPanel() {
  const { activeModule, panelOpen } = useStudioStore()

  if (!panelOpen) return null

  const label = MODULE_LABELS[activeModule] ?? activeModule

  return (
    <aside className={cn(
      "w-full h-full bg-[#111111] border-l border-white/6 flex flex-col overflow-hidden"
    )}>
      {/* Panel header */}
      <div className="h-10 px-4 border-b border-white/6 flex items-center shrink-0">
        <h2 className="text-[10px] font-bold uppercase tracking-[0.25em] text-white/50">{label}</h2>
      </div>

      {/* Panel body */}
      <div className="flex-1 h-0 overflow-y-auto scrollbar-thin" data-lenis-prevent>
        {activeModule === 'theme'      && <ThemeBuilder />}
        {activeModule === 'sections'   && <SectionBuilder />}
        {activeModule === 'motion'     && <MotionBuilder />}
        {activeModule === 'seo'        && <SeoBuilder />}
        {activeModule === 'versions'   && <VersionHistory />}
        {activeModule === 'header'     && <HeaderBuilder />}
        {activeModule === 'hero'       && <HeroBuilder />}
        {activeModule === 'categories' && <CategoriesBuilder />}
        {activeModule === 'promotions' && <PromotionsBuilder />}
        {activeModule === 'footer'     && <FooterBuilder />}
        {activeModule === 'analytics'  && <AnalyticsBuilder />}
        {activeModule === 'publish'    && <PublishBuilder />}
        {activeModule === 'video-commerce' && <VideoCommerceBuilder />}
      </div>
    </aside>
  )
}
