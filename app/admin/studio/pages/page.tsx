// app/admin/studio/pages/page.tsx
import { PageList } from '@/features/studio/components/pages/page-list'

export const metadata = {
  title: 'Páginas Dinámicas | Nezus Experience Studio',
}

export default function StudioPagesRoute() {
  return (
    <div className="min-h-screen bg-[#0a0a0a] text-white">
      <div className="max-w-5xl mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-2xl font-serif font-bold text-white mb-2">Páginas Dinámicas</h1>
          <p className="text-sm text-white/50">
            Crea y administra landings, campañas y colecciones especiales.
          </p>
        </div>
        <PageList />
      </div>
    </div>
  )
}
