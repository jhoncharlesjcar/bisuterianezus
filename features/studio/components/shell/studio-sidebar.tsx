'use client'
// features/studio/components/shell/studio-sidebar.tsx

import {
  Palette, Layout, Image as ImageIcon, Layers,
  Zap, Search, Clock, ChevronRight, Sliders, BarChart2, Upload,
  FolderHeart, Tag, Film
} from 'lucide-react'
import { usePathname, useRouter } from 'next/navigation'
import { useStudioStore } from '@/features/studio/store/studio-store'
import { cn } from '@/lib/utils'
import type { StudioModule } from '@/features/studio/types/studio.types'

interface NavItem {
  id:    StudioModule
  label: string
  icon:  React.ElementType
  badge?: string
}

const NAV_ITEMS: NavItem[] = [
  { id: 'theme',      label: 'Tema',          icon: Palette },
  { id: 'header',     label: 'Header',        icon: Layout },
  { id: 'hero',       label: 'Hero',          icon: ImageIcon },
  { id: 'categories', label: 'Categorías',    icon: FolderHeart },
  { id: 'promotions', label: 'Promociones',   icon: Tag },
  { id: 'video-commerce', label: 'Video Commerce', icon: Film },
  { id: 'sections',   label: 'Secciones',     icon: Layers,   badge: 'D&D' },
  { id: 'motion',     label: 'Animaciones',   icon: Zap },
  { id: 'footer',     label: 'Footer',        icon: Sliders },
  { id: 'analytics',  label: 'Analíticas',    icon: BarChart2 },
  { id: 'seo',        label: 'SEO',           icon: Search },
  { id: 'publish',    label: 'Publicar',      icon: Upload },
  { id: 'versions',   label: 'Historial',     icon: Clock },
]

export function StudioSidebar() {
  const { activeModule, setActiveModule, isDirty } = useStudioStore()
  const pathname = usePathname()
  const router = useRouter()

  // Modules edit the canvas; from sub-routes (e.g. /admin/studio/pages) go back to it
  const openModule = (id: StudioModule) => {
    setActiveModule(id)
    if (pathname !== '/admin/studio') router.push('/admin/studio')
  }

  return (
    <aside className="w-50 shrink-0 bg-[#111111] border-r border-white/6 flex flex-col overflow-hidden">
      {/* Module nav */}
      <nav className="flex-1 h-0 p-2 space-y-0.5 overflow-y-auto scrollbar-thin" data-lenis-prevent>
        <p className="px-3 py-2 text-[9px] font-bold uppercase tracking-[0.3em] text-white/45">
          Módulos
        </p>
        {NAV_ITEMS.map(({ id, label, icon: Icon, badge }) => {
          const isActive = activeModule === id
          return (
            <button
              key={id}
              onClick={() => openModule(id)}
              className={cn(
                "w-full flex items-center gap-2.5 py-2 rounded text-left transition-all duration-150 group text-[11px] font-medium tracking-wide focus-visible:ring-1 focus-visible:ring-[#D4AF37]/50 focus-visible:outline-none active:scale-[0.97] active:translate-y-[0.5px] border-l-2",
                isActive
                  ? "bg-[#D4AF37]/10 text-white border-[#D4AF37] pl-2.5 pr-3"
                  : "text-white/60 hover:text-white/90 hover:bg-white/5 border-transparent pl-3 pr-3"
              )}
            >
              <Icon className="w-3.5 h-3.5 shrink-0 text-white/60 group-hover:text-white/90 transition-colors" />
              <span className="flex-1">{label}</span>
              {badge && (
                <span className="text-[8px] bg-[#D4AF37]/20 text-[#D4AF37] px-1 rounded font-bold tracking-wider">
                  {badge}
                </span>
              )}
              {isActive && <ChevronRight className="w-3 h-3 text-white/50" />}
            </button>
          )
        })}
      </nav>

      {/* Status footer */}
      <div className="p-3 border-t border-white/6">
        <div className={cn(
          "flex items-center gap-2 text-[10px] font-medium tracking-wide px-2 py-1.5 rounded",
          isDirty
            ? "text-amber-400/80 bg-amber-400/5"
            : "text-white/20"
        )}>
          <div className={cn(
            "w-1.5 h-1.5 rounded-full",
            isDirty ? "bg-amber-400 animate-pulse" : "bg-white/20"
          )} />
          <span>{isDirty ? 'Cambios sin publicar' : 'Publicado'}</span>
        </div>
      </div>
    </aside>
  )
}
