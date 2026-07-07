'use client'

import { useEffect, useState, useCallback } from 'react'
import { FolderHeart, Loader2 } from 'lucide-react'
import { useStudioStore } from '@/features/studio/store/studio-store'
import { saveDraft } from '@/features/studio/actions/draft.actions'
import { cn } from '@/lib/utils'

interface Category {
  id: string
  name: string
  slug: string
  image_url: string
}

function SectionHeader({ children }: { children: React.ReactNode }) {
  return (
    <p className="px-4 pt-5 pb-2 text-[9px] font-bold uppercase tracking-[0.3em] text-white/30">
      {children}
    </p>
  )
}

export function CategoriesBuilder() {
  const { config, updateConfig } = useStudioStore()
  const categoriesConfig = config.categories || { featuredIds: [] }
  const featuredIds = categoriesConfig.featuredIds || []

  const [dbCategories, setDbCategories] = useState<Category[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    async function fetchCategories() {
      try {
        const res = await fetch('/api/admin/categories')
        if (res.ok) {
          const data = await res.json()
          if (data.categories) {
            setDbCategories(data.categories)
          }
        } else {
          setError('Error al cargar categorías')
        }
      } catch (err) {
        setError('Falla de red')
      } finally {
        setLoading(false)
      }
    }
    fetchCategories()
  }, [])

  const toggleCategory = useCallback((id: string) => {
    let nextFeaturedIds = [...featuredIds]
    if (nextFeaturedIds.includes(id)) {
      nextFeaturedIds = nextFeaturedIds.filter(item => item !== id)
    } else {
      if (nextFeaturedIds.length >= 3) {
        alert('El escaparate de la Home está optimizado para exactamente 3 categorías destacadas.')
        return
      }
      nextFeaturedIds.push(id)
    }

    const nextConfig = { featuredIds: nextFeaturedIds }
    updateConfig('categories', nextConfig, 'Updated featured categories')
    saveDraft('categories', nextConfig).catch(() => null)
  }, [featuredIds, updateConfig])

  if (loading) {
    return (
      <div className="flex h-48 items-center justify-center">
        <div className="flex flex-col items-center gap-2">
          <Loader2 className="w-5 h-5 animate-spin text-white/20" />
          <span className="text-[9px] uppercase tracking-widest text-white/20">Cargando categorías...</span>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="p-4 text-center">
        <p className="text-[10px] text-red-400 font-bold uppercase tracking-wider">{error}</p>
      </div>
    )
  }

  return (
    <div className="pb-8">
      <SectionHeader>Selector (Máximo 3)</SectionHeader>
      <p className="px-4 pb-4 text-[10px] text-white/55 leading-relaxed">
        Elige las 3 categorías premium que se mostrarán en la vitrina de la página de inicio.
      </p>

      <div className="space-y-2 px-3">
        {dbCategories.map((category) => {
          const isFeatured = featuredIds.includes(category.id)
          return (
            <div
              key={category.id}
              onClick={() => toggleCategory(category.id)}
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault()
                  toggleCategory(category.id)
                }
              }}
              className={cn(
                "group p-1 bg-[#161616] border border-white/6 rounded-2xl transition-all duration-200 active:scale-[0.98] cursor-pointer focus:outline-none focus:ring-1 focus:ring-[#D4AF37]/50 focus:border-[#D4AF37]",
                isFeatured ? "border-white/15 bg-white/4" : "hover:bg-white/2 hover:border-white/10"
              )}
            >
              {/* Inner core */}
              <div className="flex items-center gap-3 px-3 py-2 rounded-[calc(1rem-4px)] bg-transparent">
                <div className="relative w-8 h-8 rounded-full overflow-hidden bg-white/5 shrink-0 border border-white/6 shadow-inner">
                  {category.image_url ? (
                    <img src={category.image_url} alt="" className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-white/20">
                      <FolderHeart className="w-4 h-4" />
                    </div>
                  )}
                </div>

                <div className="flex-1 min-w-0">
                  <p className="text-[11px] text-white/85 font-medium truncate transition-colors group-hover:text-white">{category.name}</p>
                  <p className="text-[9px] text-white/50 font-mono truncate">slug: {category.slug}</p>
                </div>

                {/* Switch toggle with active press */}
                <button
                  aria-checked={isFeatured}
                  role="switch"
                  tabIndex={-1}
                  className={cn(
                    "relative w-8 h-4 rounded-full transition-colors shrink-0 active:scale-[0.9] duration-150 focus:outline-none",
                    isFeatured ? "bg-[#D4AF37]" : "bg-white/10"
                  )}
                >
                  <span className={cn(
                    "absolute top-0.5 w-3 h-3 bg-white rounded-full shadow transition-all",
                    isFeatured ? "left-4.5" : "left-0.5"
                  )} />
                </button>
              </div>
            </div>
          )
        })}
      </div>

      <div className="mx-4 mt-6 p-4 bg-white/3 border border-white/6 rounded-xl text-[10px] text-white/55 space-y-1">
        <p className="font-bold text-white/80">Seleccionadas: {featuredIds.length} / 3</p>
        <p>Las categorías se mostrarán en la grilla principal en el orden en que las selecciones.</p>
      </div>
    </div>
  )
}
