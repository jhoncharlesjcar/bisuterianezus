'use client'
// features/studio/components/shell/studio-sidebar.tsx

import {
  Palette, Layout, Image as ImageIcon, Layers,
  Zap, Image, Search, Clock, ChevronRight, Sliders, BarChart2, Upload
} from 'lucide-react'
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
  { id: 'theme',     label: 'Tema',          icon: Palette },
  { id: 'header',    label: 'Header',        icon: Layout },
  { id: 'hero',      label: 'Hero',          icon: ImageIcon },
  { id: 'sections',  label: 'Secciones',     icon: Layers },
  { id: 'layout',    label: 'Disposición',   icon: Layers,   badge: 'D&D' },
  { id: 'motion',    label: 'Animaciones',   icon: Zap },
  { id: 'footer',    label: 'Footer',        icon: Sliders },
  { id: 'analytics', label: 'Analíticas',    icon: BarChart2 },
  { id: 'media',     label: 'Medios',        icon: Image },
  { id: 'seo',       label: 'SEO',           icon: Search },
  { id: 'publish',   label: 'Publicar',      icon: Upload },
  { id: 'versions',  label: 'Historial',     icon: Clock },
]

export function StudioSidebar() {
  const { activeModule, setActiveModule, isDirty } = useStudioStore()

  return (
    <aside className="w-[200px] shrink-0 bg-[#111111] border-r border-white/6 flex flex-col overflow-hidden">
      {/* Module nav */}
      <nav className="flex-1 p-2 space-y-0.5 overflow-y-auto scrollbar-thin">
        <p className="px-3 py-2 text-[9px] font-bold uppercase tracking-[0.3em] text-white/20">
          Módulos
        </p>
        {NAV_ITEMS.map(({ id, label, icon: Icon, badge }) => {
          const isActive = activeModule === id
          return (
            <button
              key={id}
              onClick={() => setActiveModule(id)}
              className={cn(
                "w-full flex items-center gap-2.5 px-3 py-2 rounded text-left transition-all group text-[11px] font-medium tracking-wide",
                isActive
                  ? "bg-white/10 text-white"
                  : "text-white/40 hover:text-white/70 hover:bg-white/5"
              )}
            >
              <Icon className="w-3.5 h-3.5 shrink-0" />
              <span className="flex-1">{label}</span>
              {badge && (
                <span className="text-[8px] bg-[#D4AF37]/20 text-[#D4AF37] px-1 rounded font-bold tracking-wider">
                  {badge}
                </span>
              )}
              {isActive && <ChevronRight className="w-3 h-3 text-white/30" />}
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
