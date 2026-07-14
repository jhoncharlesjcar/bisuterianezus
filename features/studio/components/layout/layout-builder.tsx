'use client'

import dynamic from 'next/dynamic'

// Dynamically import LayoutBuilderContent to prevent bundling @dnd-kit in the initial bundle
export const LayoutBuilder = dynamic(
  () => import('./layout-builder-content').then((mod) => mod.LayoutBuilderContent),
  {
    ssr: false,
    loading: () => (
      <div className="p-4 text-[10px] text-white/30 tracking-wider">
        Cargando disposición...
      </div>
    ),
  }
)
