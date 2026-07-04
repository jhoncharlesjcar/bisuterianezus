'use client'
// features/studio/components/shell/studio-topbar.tsx

import { useCallback } from 'react'
import { Monitor, Tablet, Smartphone, Undo2, Redo2, Eye, Upload, Save, Loader2, RotateCcw } from 'lucide-react'
import { useStudioStore } from '@/features/studio/store/studio-store'
import { publishConfig, resetConfigToDefaults } from '@/features/studio/actions/config.actions'
import { saveDraft } from '@/features/studio/actions/draft.actions'
import { cn } from '@/lib/utils'
import type { ViewportSize } from '@/features/studio/types/studio.types'
import Link from 'next/link'

const VIEWPORT_BUTTONS: { id: ViewportSize; icon: React.ElementType; label: string }[] = [
  { id: 'desktop', icon: Monitor,    label: 'Desktop (1440px)' },
  { id: 'tablet',  icon: Tablet,     label: 'Tablet (768px)' },
  { id: 'mobile',  icon: Smartphone, label: 'Mobile (390px)' },
]

export function StudioTopbar() {
  const {
    isDirty, isPublishing, isSaving, lastSavedAt,
    config, viewport,
    setViewport, setIsPublishing, setIsSaving, setLastSavedAt, markClean, setPublishedConfig,
    undo, redo, canUndo, canRedo,
  } = useStudioStore()

  const handleSaveDraft = useCallback(async () => {
    setIsSaving(true)
    try {
      for (const key of Object.keys(config) as (keyof typeof config)[]) {
        await saveDraft(key, config[key])
      }
      setLastSavedAt(new Date())
    } finally {
      setIsSaving(false)
    }
  }, [config, setIsSaving, setLastSavedAt])

  const handlePublish = useCallback(async () => {
    setIsPublishing(true)
    try {
      const result = await publishConfig(config)
      if (result.success) {
        setPublishedConfig(config)
        markClean()
      }
    } finally {
      setIsPublishing(false)
    }
  }, [config, setIsPublishing, setPublishedConfig, markClean])

  const handleReset = useCallback(async () => {
    if (!confirm('¿Restablecer todo el Studio a los valores de fábrica (incluyendo los videos originales de Cloudinary)? Esto eliminará tus borradores y la configuración activa.')) return
    const result = await resetConfigToDefaults()
    if (result.success) {
      window.location.reload()
    } else {
      alert('Error al restablecer la configuración.')
    }
  }, [])

  const formattedTime = lastSavedAt
    ? lastSavedAt.toLocaleTimeString('es-PE', { hour: '2-digit', minute: '2-digit' })
    : null

  return (
    <header className="h-12 bg-[#0a0a0a] border-b border-white/6 flex items-center justify-between px-4 z-50 shrink-0">
      {/* Left: Brand + Nav */}
      <div className="flex items-center gap-6">
        <Link href="/admin" className="flex items-center gap-2.5 group">
          <span className="font-serif text-white text-sm tracking-widest uppercase">Nezus</span>
          <span className="text-[9px] tracking-[0.3em] text-white/30 uppercase font-semibold group-hover:text-white/50 transition-colors">Studio</span>
        </Link>

        <div className="h-4 w-px bg-white/10" />

        {/* Undo / Redo */}
        <div className="flex items-center gap-1">
          <button
            onClick={undo}
            disabled={!canUndo()}
            title="Deshacer (Ctrl+Z)"
            className={cn(
              "w-7 h-7 flex items-center justify-center rounded transition-colors",
              canUndo()
                ? "text-white/60 hover:text-white hover:bg-white/10"
                : "text-white/20 cursor-not-allowed"
            )}
          >
            <Undo2 className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={redo}
            disabled={!canRedo()}
            title="Rehacer (Ctrl+Y)"
            className={cn(
              "w-7 h-7 flex items-center justify-center rounded transition-colors",
              canRedo()
                ? "text-white/60 hover:text-white hover:bg-white/10"
                : "text-white/20 cursor-not-allowed"
            )}
          >
            <Redo2 className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Center: Viewport Toggle */}
      <div className="flex items-center gap-1 bg-white/5 rounded-md p-1">
        {VIEWPORT_BUTTONS.map(({ id, icon: Icon, label }) => (
          <button
            key={id}
            onClick={() => setViewport(id)}
            title={label}
            className={cn(
              "w-7 h-7 flex items-center justify-center rounded transition-all",
              viewport === id
                ? "bg-white/15 text-white"
                : "text-white/40 hover:text-white/70"
            )}
          >
            <Icon className="w-3.5 h-3.5" />
          </button>
        ))}
      </div>

      {/* Right: Status + Actions */}
      <div className="flex items-center gap-3">
        {/* Save status */}
        <span className="text-[10px] text-white/30 tracking-wide hidden sm:block">
          {isSaving ? 'Guardando…' : formattedTime ? `Guardado ${formattedTime}` : ''}
          {isDirty && !isSaving && !formattedTime ? '● Sin guardar' : ''}
        </span>

        {/* Reset Defaults */}
        <button
          onClick={handleReset}
          className="flex items-center gap-1.5 text-[10px] uppercase tracking-widest text-red-400/80 hover:text-red-400 transition-colors font-semibold mr-2"
          title="Restablecer Studio a la configuración inicial"
        >
          <RotateCcw className="w-3 h-3 animate-spin-reverse-once" />
          <span className="hidden md:inline">Restablecer</span>
        </button>

        {/* Preview */}
        <Link
          href="/"
          target="_blank"
          className="flex items-center gap-1.5 text-[10px] uppercase tracking-widest text-white/40 hover:text-white/70 transition-colors font-semibold"
        >
          <Eye className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">Vista previa</span>
        </Link>

        {/* Save Draft */}
        <button
          onClick={handleSaveDraft}
          disabled={isSaving || !isDirty}
          className={cn(
            "flex items-center gap-1.5 px-3 h-7 rounded text-[10px] uppercase tracking-widest font-semibold transition-all",
            isDirty
              ? "bg-white/10 text-white/80 hover:bg-white/15"
              : "bg-transparent text-white/20 cursor-not-allowed"
          )}
        >
          {isSaving ? <Loader2 className="w-3 h-3 animate-spin" /> : <Save className="w-3 h-3" />}
          <span className="hidden sm:inline">Borrador</span>
        </button>

        {/* Publish */}
        <button
          onClick={handlePublish}
          disabled={isPublishing || !isDirty}
          className={cn(
            "flex items-center gap-1.5 px-3 h-7 rounded text-[10px] uppercase tracking-widest font-semibold transition-all",
            isDirty && !isPublishing
              ? "bg-[#D4AF37] text-black hover:bg-[#C9A84C]"
              : "bg-white/5 text-white/20 cursor-not-allowed"
          )}
        >
          {isPublishing
            ? <Loader2 className="w-3 h-3 animate-spin" />
            : <Upload className="w-3 h-3" />
          }
          <span>{isPublishing ? 'Publicando…' : 'Publicar'}</span>
        </button>
      </div>
    </header>
  )
}
