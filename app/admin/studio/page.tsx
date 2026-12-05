"use client"

import dynamic from 'next/dynamic'

const StudioCanvas = dynamic(
  () => import('@/features/studio/components/shell/studio-canvas').then((mod) => mod.StudioCanvas),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-full w-full items-center justify-center bg-[#0a0a0a] text-white">
        <div className="flex flex-col items-center gap-4">
          <div className="w-8 h-8 border border-white/10 border-t-[#D4AF37] rounded-full animate-spin" />
          <p className="text-[10px] uppercase tracking-[0.3em] text-white/55">Cargando Canvas...</p>
        </div>
      </div>
    ),
  }
)

export default function StudioPage() {
  return <StudioCanvas />
}
