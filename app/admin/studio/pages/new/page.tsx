// app/admin/studio/pages/new/page.tsx
import { PageWizard } from '@/features/studio/components/pages/page-wizard'

export const metadata = {
  title: 'Nueva Página | Nezus Experience Studio',
}

export default function NewStudioPageRoute() {
  return (
    <div className="min-h-screen bg-[#0a0a0a] text-white">
      <div className="max-w-3xl mx-auto px-4 py-8">
        <PageWizard />
      </div>
    </div>
  )
}
