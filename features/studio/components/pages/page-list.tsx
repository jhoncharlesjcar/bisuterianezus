'use client'
// features/studio/components/pages/page-list.tsx

import { useEffect, useState, useCallback } from 'react'
import { Plus, Globe, Settings, Trash2, Edit } from 'lucide-react'
import { listPages, deletePage, togglePageStatus } from '@/features/studio/actions/pages.actions'
import type { StudioPage } from '@/features/studio/actions/pages.actions'
import { useRouter } from 'next/navigation'
import { cn } from '@/lib/utils'
import { useConfirm } from "@/components/admin/confirm-dialog"

export function PageList() {
  const [confirm, confirmDialog] = useConfirm()
  const [pages, setPages] = useState<StudioPage[]>([])
  const [loading, setLoading] = useState(true)
  const router = useRouter()

  const load = useCallback(async () => {
    setLoading(true)
    const res = await listPages()
    if (res.success && res.data) {
      setPages(res.data)
    }
    setLoading(false)
  }, [])

  useEffect(() => { load() }, [load])

  const handleDelete = async (id: string) => {
    if (!(await confirm({ title: "¿Eliminar esta página?", description: "Su enlace dejará de funcionar. Esta acción no se puede deshacer.", confirmLabel: "Eliminar página", tone: "danger" }))) return
    await deletePage(id)
    load()
  }

  const handleToggleStatus = async (id: string, currentStatus: string) => {
    await togglePageStatus(id, currentStatus)
    load()
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-end">
        <button
          onClick={() => router.push('/admin/studio/pages/new')}
          className="bg-[#D4AF37] text-black px-4 py-2 rounded-lg text-sm font-bold flex items-center gap-2 hover:bg-[#C9A84C] transition-colors"
        >
          <Plus className="w-4 h-4" />
          Nueva Página
        </button>
      </div>

      {loading ? (
        <div className="py-20 flex justify-center">
          <div className="w-8 h-8 border border-white/20 border-t-[#D4AF37] rounded-full animate-spin" />
        </div>
      ) : pages.length === 0 ? (
        <div className="bg-[#111] border border-white/10 rounded-xl p-12 text-center">
          <Globe className="w-12 h-12 text-white/20 mx-auto mb-4" />
          <h3 className="text-lg font-serif font-bold text-white mb-2">No tienes páginas dinámicas</h3>
          <p className="text-white/50 text-sm mb-6 max-w-sm mx-auto">
            Crea páginas personalizadas a partir de plantillas aprobadas por el Design System.
          </p>
          <button
            onClick={() => router.push('/admin/studio/pages/new')}
            className="bg-white/10 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-white/20 transition-colors"
          >
            Comenzar
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {pages.map((page) => (
            <div key={page.id} className="bg-[#111] border border-white/10 rounded-xl p-5 hover:border-white/20 transition-colors flex flex-col">
              <div className="flex justify-between items-start mb-4">
                <div>
                  <h4 className="text-white font-medium truncate mb-1">{page.title}</h4>
                  <p className="text-white/40 text-[11px] font-mono truncate">/{page.slug}</p>
                </div>
                <div className={cn(
                  "px-2 py-0.5 rounded text-[10px] uppercase font-bold tracking-wider",
                  page.status === 'published' ? "bg-green-950 text-green-400" : "bg-white/10 text-white/50"
                )}>
                  {page.status === 'published' ? 'Pública' : 'Borrador'}
                </div>
              </div>

              <div className="mt-auto pt-4 flex items-center gap-2 border-t border-white/5">
                <button
                  onClick={() => router.push(`/admin/studio?pageId=${page.id}`)}
                  className="flex-1 flex justify-center items-center gap-1.5 py-1.5 bg-white/5 hover:bg-white/10 rounded text-xs text-white/70 transition-colors"
                >
                  <Edit className="w-3.5 h-3.5" />
                  Editar
                </button>
                <button
                  onClick={() => handleToggleStatus(page.id, page.status)}
                  className="p-1.5 text-white/30 hover:text-white/80 transition-colors"
                  title={page.status === 'draft' ? 'Publicar' : 'Ocultar'}
                >
                  <Settings className="w-4 h-4" />
                </button>
                <button
                  onClick={() => handleDelete(page.id)}
                  className="p-1.5 text-red-500/50 hover:text-red-500 transition-colors"
                  title="Eliminar"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
      {confirmDialog}
    </div>
  )
}
