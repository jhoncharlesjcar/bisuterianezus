'use client'
// features/studio/components/shell/studio-panel.tsx
// Right properties panel — renders the active module's editor

import { useStudioStore } from '@/features/studio/store/studio-store'
import { ThemeBuilder }   from '../theme/theme-builder'
import { SectionBuilder } from '../sections/section-builder'
import { LayoutBuilder }  from '../layout/layout-builder'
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
  sections:   'Secciones',
  layout:     'Disposición',
  motion:     'Animaciones',
  media:      'Biblioteca de Medios',
  seo:        'SEO',
  footer:     'Footer & Newsletter',     // BUG-11 FIX
  analytics:  'Analíticas',             // BUG-11 FIX
  versions:   'Historial de Versiones',
  publish:    'Publicar & Programar',
}

function ComingSoon({ label }: { label: string }) {
  return (
    <div className="flex flex-col items-center justify-center h-48 gap-3">
      <div className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center">
        <span className="text-white/20 text-lg">✦</span>
      </div>
      <p className="text-[11px] text-white/30 tracking-widest uppercase">{label}</p>
      <p className="text-[10px] text-white/15">Próximamente en Fase 2</p>
    </div>
  )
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
        {activeModule === 'layout'     && <LayoutBuilder />}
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
        {activeModule === 'media'      && <ComingSoon label="Media Library" />}
      </div>
    </aside>
  )
}
