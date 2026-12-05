'use client'
// features/studio/components/version/version-history.tsx

import { useEffect, useState, useCallback } from 'react'
import { Clock, RotateCcw, Tag, Eye } from 'lucide-react'
import { listVersions, rollbackToVersion, labelVersion, getVersionPreview } from '@/features/studio/actions/version.actions'
import type { VersionPreviewSummary } from '@/features/studio/actions/version.actions'
import { useStudioStore } from '@/features/studio/store/studio-store'
import type { StudioVersion } from '@/features/studio/types/studio.types'
import { SECTION_LABELS } from '@/features/studio/types/section.types'
import { cn } from '@/lib/utils'
import { formatDistanceToNow } from 'date-fns'
import { es } from 'date-fns/locale'

export function VersionHistory() {
  const [versions, setVersions]     = useState<StudioVersion[]>([])
  const [loading, setLoading]       = useState(true)
  const [rollingBack, setRollingBack] = useState<string | null>(null)
  const [confirmingRollback, setConfirmingRollback] = useState<string | null>(null)
  const [editingLabel, setEditingLabel] = useState<string | null>(null)
  const [labelInput, setLabelInput] = useState('')
  const [previewingId, setPreviewingId] = useState<string | null>(null)
  const [previewData, setPreviewData] = useState<VersionPreviewSummary | null>(null)
  const [restoredBanner, setRestoredBanner] = useState(false)
  const [actionError, setActionError] = useState<string | null>(null)
  const { setConfig, setPublishedConfig, markClean } = useStudioStore()

  const load = useCallback(async () => {
    setLoading(true)
    const data = await listVersions()
    setVersions(data)
    setLoading(false)
  }, [])

  useEffect(() => { load() }, [load])

  const handleRollback = useCallback(async (v: StudioVersion) => {
    setConfirmingRollback(null)
    setActionError(null)
    setRollingBack(v.id)
    const result = await rollbackToVersion(v.id)
    if (!result.success) setActionError(result.error || 'No se pudo restaurar la versión.')
    if (result.success && result.config) {
      setConfig(result.config)
      setPublishedConfig(result.config)
      markClean()
      setRestoredBanner(true)
      setTimeout(() => setRestoredBanner(false), 3000)
      await load()
    }
    setRollingBack(null)
  }, [setConfig, setPublishedConfig, markClean, load])

  const handleSaveLabel = useCallback(async (id: string) => {
    if (!labelInput.trim()) return
    const result = await labelVersion(id, labelInput.trim())
    if (!result.success) {
      setActionError(result.error || 'No se pudo guardar el nombre.')
      return
    }
    setActionError(null)
    setEditingLabel(null)
    setLabelInput('')
    await load()
  }, [labelInput, load])

  const handlePreview = useCallback(async (versionId: string) => {
    if (previewingId === versionId) {
      setPreviewingId(null)
      setPreviewData(null)
      return
    }
    setPreviewingId(versionId)
    setPreviewData(null)
    const result = await getVersionPreview(versionId)
    if (result.success && result.preview) {
      setPreviewData(result.preview)
    }
  }, [previewingId])

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="w-5 h-5 border border-white/20 border-t-white/60 rounded-full animate-spin" />
      </div>
    )
  }

  if (versions.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-12 gap-3 px-4 text-center">
        <Clock className="w-8 h-8 text-white/10" />
        <p className="text-[11px] text-white/55">No hay versiones guardadas aún.</p>
        <p className="text-[10px] text-white/15">Publica cambios para crear una versión.</p>
      </div>
    )
  }

  return (
    <div className="pb-8">
      {/* Success banner */}
      {restoredBanner && (
        <div className="mx-2 mb-3 px-3 py-2 bg-green-600/15 border border-green-500/20 rounded text-[10px] text-green-400 font-medium flex items-center gap-2">
          <span>✓</span> Versión restaurada correctamente
        </div>
      )}
      {actionError && (
        <div role="alert" className="mx-2 mb-3 px-3 py-2 bg-red-600/15 border border-red-500/20 rounded text-[10px] text-red-300 font-medium">
          {actionError}
        </div>
      )}

      <p className="px-4 pt-5 pb-2 text-[9px] font-bold uppercase tracking-[0.3em] text-white/55">
        {versions.length} {versions.length === 1 ? 'Versión' : 'Versiones'}
      </p>

      <div className="space-y-1 px-2">
        {versions.map((v) => (
          <div
            key={v.id}
            className="bg-white/3 border border-white/6 rounded p-3 space-y-2"
          >
            {/* Label / timestamp */}
            <div className="flex items-start gap-2">
              <div className={cn(
                "w-1.5 h-1.5 rounded-full mt-1.5 shrink-0",
                v.autoSaved ? "bg-white/20" : "bg-[#D4AF37]/60"
              )} />
              <div className="flex-1 min-w-0">
                {v.label ? (
                  <p className="text-[11px] text-white/70 font-medium truncate">{v.label}</p>
                ) : (
                  <p className="text-[10px] text-white/55 italic">
                    {v.autoSaved ? 'Auto-guardado' : 'Publicación manual'}
                  </p>
                )}
                <p className="text-[9px] text-white/55 mt-0.5">
                  {v.authorName && <>{v.authorName} · </>}
                  <time dateTime={v.createdAt} title={new Date(v.createdAt).toLocaleString('es-PE', { timeZone: 'America/Lima' })}>
                    {formatDistanceToNow(new Date(v.createdAt), { locale: es, addSuffix: true })}
                  </time>
                </p>
                {v.changes && (
                  <p className="text-[9px] text-white/55 mt-1 leading-relaxed">
                    {v.changes.length > 0 ? <>Cambia: {v.changes.join(', ')}</> : 'Sin cambios respecto a la versión anterior'}
                  </p>
                )}
              </div>
            </div>

            {/* Label editing */}
            {editingLabel === v.id ? (
              <div className="flex gap-2">
                <input
                  type="text"
                  value={labelInput}
                  onChange={(e) => setLabelInput(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleSaveLabel(v.id)}
                  aria-label="Nombre de la versión"
                  maxLength={80}
                  placeholder="Ej: Black Friday 2025"
                  className="flex-1 bg-white/5 border border-white/10 rounded px-2 py-1 text-[10px] text-white/80 placeholder:text-white/20 focus:outline-none focus:border-white/20"
                />
                <button onClick={() => handleSaveLabel(v.id)} className="text-[#D4AF37] text-[10px] font-bold">OK</button>
                <button onClick={() => setEditingLabel(null)} className="text-white/55 text-[10px]">✕</button>
              </div>
            ) : null}

            {/* Preview panel */}
            {previewingId === v.id && previewData && (
              <div className="bg-white/5 border border-white/8 rounded p-2.5 space-y-1.5">
                <p className="text-[9px] font-bold uppercase tracking-[0.2em] text-white/55">Vista previa del snapshot</p>
                <div className="flex items-center gap-1.5">
                  <span className="text-[9px] text-white/55">Tema:</span>
                  <span className="text-[10px] text-white/70 font-medium">{previewData.themeName}</span>
                </div>
                <div>
                  <span className="text-[9px] text-white/55">Secciones visibles:</span>
                  <div className="flex flex-wrap gap-1 mt-1">
                    {previewData.visibleSections.map((id) => (
                      <span key={id} className="text-[8px] bg-white/8 text-white/50 px-1.5 py-0.5 rounded">
                        {SECTION_LABELS[id as keyof typeof SECTION_LABELS] || id}
                      </span>
                    ))}
                  </div>
                </div>
                {previewData.heroImage && (
                  <div>
                    <span className="text-[9px] text-white/55">Hero:</span>
                    <p className="text-[9px] text-white/50 truncate mt-0.5">{previewData.heroImage}</p>
                  </div>
                )}
              </div>
            )}

            {/* Actions */}
            <div className="flex gap-2">
              <button
                onClick={() => { setEditingLabel(v.id); setLabelInput(v.label ?? '') }}
                className="flex items-center gap-1 text-[10px] text-white/55 hover:text-white/90 transition-colors"
              >
                <Tag className="w-2.5 h-2.5" />
                Etiquetar
              </button>
              <button
                onClick={() => handlePreview(v.id)}
                className={cn(
                  "flex items-center gap-1 text-[10px] transition-colors",
                  previewingId === v.id ? "text-[#D4AF37]" : "text-white/55 hover:text-white/90"
                )}
              >
                <Eye className="w-2.5 h-2.5" />
                Vista previa
              </button>
              <div className="flex-1" />
              {confirmingRollback === v.id ? (
                <div className="flex items-center gap-2">
                  <span className="text-[9px] text-white/55">¿Restaurar?</span>
                  <button
                    onClick={() => handleRollback(v)}
                    className="text-[#D4AF37] text-[10px] font-bold hover:text-[#C9A84C]"
                  >
                    Sí
                  </button>
                  <button
                    onClick={() => setConfirmingRollback(null)}
                    className="text-white/55 text-[10px] hover:text-white/90"
                  >
                    No
                  </button>
                </div>
              ) : (
                <button
                  onClick={() => setConfirmingRollback(v.id)}
                  disabled={rollingBack === v.id}
                  className="flex items-center gap-1 text-[10px] text-white/50 hover:text-[#D4AF37] transition-colors font-semibold disabled:opacity-40"
                >
                  <RotateCcw className={cn("w-2.5 h-2.5", rollingBack === v.id && "animate-spin")} />
                  Restaurar
                </button>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

