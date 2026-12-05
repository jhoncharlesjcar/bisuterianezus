'use client'
// features/studio/components/pages/page-wizard.tsx

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { ArrowLeft, Check, ChevronRight } from 'lucide-react'
import { createPage } from '@/features/studio/actions/pages.actions'
import type { StudioPage } from '@/features/studio/actions/pages.actions'
import { cn } from '@/lib/utils'

const TEMPLATES: { id: StudioPage['template']; title: string; desc: string; icon: string }[] = [
  { id: 'collection', title: 'Colección', desc: 'Ideal para mostrar un grupo de productos.', icon: '✨' },
  { id: 'campaign', title: 'Campaña', desc: 'Promociones temporales con contador y banners.', icon: '🎯' },
  { id: 'editorial', title: 'Editorial', desc: 'Enfoque en narrativa, imágenes grandes y lookbook.', icon: '📖' },
  { id: 'informational', title: 'Informativa', desc: 'Páginas estáticas como "Nosotros" o "Historia".', icon: 'ℹ️' },
]

export function PageWizard() {
  const router = useRouter()
  const [step, setStep] = useState(1)
  const [template, setTemplate] = useState<StudioPage['template'] | null>(null)
  const [title, setTitle] = useState('')
  const [slug, setSlug] = useState('')
  const [isCreating, setIsCreating] = useState(false)
  const [error, setError] = useState('')

  const handleNext = () => {
    if (step === 1 && template) setStep(2)
  }

  const handleTitleChange = (v: string) => {
    setTitle(v)
    // Auto-generate slug
    if (step === 2) {
      setSlug(v.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, ''))
    }
  }

  const handleCreate = async () => {
    if (!title || !slug || !template) return
    setIsCreating(true)
    setError('')
    
    const res = await createPage({ title, slug, template })
    
    if (res.success && res.data) {
      // Redirect to studio with the new page selected
      router.push(`/admin/studio?pageId=${res.data.id}`)
    } else {
      setError(res.error || 'Error al crear la página')
      setIsCreating(false)
    }
  }

  return (
    <div>
      <button 
        onClick={() => router.push('/admin/studio/pages')}
        className="flex items-center gap-2 text-white/50 hover:text-white mb-8 transition-colors text-sm"
      >
        <ArrowLeft className="w-4 h-4" />
        Volver a páginas
      </button>

      <div className="mb-10">
        <h1 className="text-3xl font-serif font-bold text-white mb-2">Nueva Página</h1>
        <div className="flex items-center gap-2 text-sm">
          <span className={cn(step >= 1 ? "text-[#D4AF37]" : "text-white/30")}>1. Plantilla</span>
          <ChevronRight className="w-4 h-4 text-white/20" />
          <span className={cn(step >= 2 ? "text-[#D4AF37]" : "text-white/30")}>2. Detalles</span>
        </div>
      </div>

      {error && (
        <div className="mb-6 p-4 bg-red-950/30 border border-red-900/50 rounded-lg text-red-400 text-sm">
          {error}
        </div>
      )}

      {step === 1 && (
        <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
          <h2 className="text-xl font-medium text-white mb-6">Selecciona una plantilla base</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
            {TEMPLATES.map((t) => (
              <button
                key={t.id}
                onClick={() => setTemplate(t.id)}
                className={cn(
                  "text-left p-6 rounded-xl border transition-all duration-200",
                  template === t.id 
                    ? "border-[#D4AF37] bg-[#D4AF37]/10" 
                    : "border-white/10 bg-[#111] hover:border-white/30"
                )}
              >
                <div className="text-3xl mb-3">{t.icon}</div>
                <h3 className="text-lg font-medium text-white mb-1 flex justify-between items-center">
                  {t.title}
                  {template === t.id && <Check className="w-5 h-5 text-[#D4AF37]" />}
                </h3>
                <p className="text-sm text-white/50">{t.desc}</p>
              </button>
            ))}
          </div>
          
          <div className="flex justify-end">
            <button
              onClick={handleNext}
              disabled={!template}
              className="bg-[#D4AF37] text-black px-6 py-2.5 rounded-lg font-bold hover:bg-[#C9A84C] disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              Siguiente paso
            </button>
          </div>
        </div>
      )}

      {step === 2 && (
        <div className="animate-in fade-in slide-in-from-right-4 duration-500 max-w-xl">
          <h2 className="text-xl font-medium text-white mb-6">Detalles de la página</h2>
          
          <div className="space-y-6 mb-8">
            <div>
              <label htmlFor="page-nombre-interno-titulo" className="block text-sm font-medium text-white/80 mb-2">Nombre interno (Título)</label>
              <input id="page-nombre-interno-titulo"
                type="text"
                value={title}
                onChange={(e) => handleTitleChange(e.target.value)}
                placeholder="Ej: Campaña San Valentín 2026"
                className="w-full bg-[#1c1c1e] border border-white/10 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-[#D4AF37] focus:ring-1 focus:ring-[#D4AF37]/50"
              />
              <p className="text-xs text-white/40 mt-2">Este nombre es para uso interno en el panel.</p>
            </div>

            <div>
              <label htmlFor="page-url-slug" className="block text-sm font-medium text-white/80 mb-2">URL (Slug)</label>
              <div className="flex">
                <span className="inline-flex items-center px-4 rounded-l-lg border border-r-0 border-white/10 bg-[#111] text-white/40 sm:text-sm">
                  nezus.pe/
                </span>
                <input id="page-url-slug"
                  type="text"
                  value={slug}
                  onChange={(e) => setSlug(e.target.value)}
                  placeholder="campana-san-valentin"
                  className="flex-1 min-w-0 bg-[#1c1c1e] border border-white/10 rounded-none rounded-r-lg px-4 py-3 text-white focus:outline-none focus:border-[#D4AF37] focus:ring-1 focus:ring-[#D4AF37]/50"
                />
              </div>
              <p className="text-xs text-white/40 mt-2">La dirección web pública de tu página.</p>
            </div>
          </div>

          <div className="flex justify-between">
            <button
              onClick={() => setStep(1)}
              className="text-white/60 px-4 py-2 hover:text-white transition-colors"
            >
              Atrás
            </button>
            <button
              onClick={handleCreate}
              disabled={!title || !slug || isCreating}
              className="bg-[#D4AF37] text-black px-6 py-2.5 rounded-lg font-bold hover:bg-[#C9A84C] disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2 transition-colors"
            >
              {isCreating ? (
                <>
                  <div className="w-4 h-4 border-2 border-black/20 border-t-black rounded-full animate-spin" />
                  Creando...
                </>
              ) : (
                'Crear e ir al Studio'
              )}
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
