'use client'
// features/studio/components/shell/studio-topbar.tsx

import { useCallback, useEffect } from 'react'
import {
  Monitor, Tablet, Smartphone, Undo2, Redo2, Eye,
  Upload, Save, Loader2, RotateCcw, ArrowLeft, FileText,
} from 'lucide-react'
import { useStudioStore } from '@/features/studio/store/studio-store'
import { publishConfig, resetConfigToDefaults } from '@/features/studio/actions/config.actions'
import { saveDraft } from '@/features/studio/actions/draft.actions'
import { cn } from '@/lib/utils'
import type { ViewportSize } from '@/features/studio/types/studio.types'
import Link from 'next/link'

const VIEWPORT_BUTTONS: { id: ViewportSize; icon: React.ElementType; label: string }[] = [
  { id: 'desktop', icon: Monitor,    label: 'Desktop (1440px)' },
  { id: 'tablet',  icon: Tablet,     label: 'Tablet (768px)'   },
  { id: 'mobile',  icon: Smartphone, label: 'Mobile (390px)'   },
]

// ─── BUG-04 FIX ──────────────────────────────────────────────────────────────
// 4 mutually-exclusive states, always visible, never empty
function StatusBadge({
  isSaving,
  isDirty,
  lastSavedAt,
}: {
  isSaving:    boolean
  isDirty:     boolean
  lastSavedAt: Date | null
}) {
  if (isSaving) {
    return (
      <span className="text-[10px] text-amber-400/80 tracking-wide font-medium hidden sm:flex items-center gap-1">
        <Loader2 className="w-3 h-3 animate-spin" />
        Guardando…
      </span>
    )
  }
  if (isDirty) {
    return (
      <span className="text-[10px] text-amber-400/80 tracking-wide font-medium hidden sm:flex items-center gap-1.5">
        <span className="w-1.5 h-1.5 rounded-full bg-amber-400 animate-pulse" />
        Sin publicar
      </span>
    )
  }
  if (lastSavedAt) {
    return (
      <span className="text-[10px] text-white/40 tracking-wide font-medium hidden sm:block">
        Guardado {lastSavedAt.toLocaleTimeString('es-PE', { hour: '2-digit', minute: '2-digit' })}
      </span>
    )
  }
  // Initial clean state (just loaded from DB)
  return (
    <span className="text-[10px] text-white/25 tracking-wide font-medium hidden sm:block">
      Publicado
    </span>
  )
}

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

  // ─── BUG-14 FIX ────────────────────────────────────────────────────────────
  // Two-step destructive reset: first confirm, then type keyword to proceed
  const handleReset = useCallback(async () => {
    const firstConfirm = window.confirm(
      '⚠️ ATENCIÓN: Esta acción eliminará todos tus borradores y la configuración activa, restableciendo el Studio a los valores de fábrica.\n\n¿Deseas continuar?'
    )
    if (!firstConfirm) return

    const keyword = window.prompt(
      'Para confirmar, escribe exactamente: RESTABLECER'
    )
    if (keyword !== 'RESTABLECER') {
      alert('Acción cancelada. La clave no coincide.')
      return
    }

    const result = await resetConfigToDefaults()
    if (result.success) {
      window.location.reload()
    } else {
      alert('Error al restablecer la configuración.')
    }
  }, [])

  // ─── BUG-05 FIX ────────────────────────────────────────────────────────────
  // Global keyboard shortcuts: Ctrl+Z → undo, Ctrl+Y / Ctrl+Shift+Z → redo
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const isCtrl = e.ctrlKey || e.metaKey
      if (!isCtrl) return

      if (e.key === 'z' && !e.shiftKey) {
        e.preventDefault()
        if (canUndo()) undo()
        return
      }
      if (e.key === 'y' || (e.key === 'z' && e.shiftKey)) {
        e.preventDefault()
        if (canRedo()) redo()
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [undo, redo, canUndo, canRedo])

  return (
    <header className="h-12 bg-[#0a0a0a] border-b border-white/6 flex items-center justify-between px-4 z-50 shrink-0">
      {/* Left: Brand + Nav */}
      <div className="flex items-center gap-5">
        <Link href="/admin" className="flex items-center gap-1.5 text-white/40 hover:text-white transition-colors group mr-1">
          <ArrowLeft className="w-3.5 h-3.5 transition-transform group-hover:-translate-x-0.5" />
          <span className="text-[10px] uppercase tracking-widest font-semibold hidden md:inline">Volver</span>
        </Link>

        <div className="h-4 w-px bg-white/10" />

        <Link href="/admin" className="flex items-center gap-2 group">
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
              'w-7 h-7 flex items-center justify-center rounded transition-all focus-visible:ring-1 focus-visible:ring-[#D4AF37] focus-visible:outline-none',
              canUndo()
                ? 'text-white/75 hover:text-white hover:bg-white/10 active:scale-[0.95]'
                : 'text-white/20 cursor-not-allowed'
            )}
          >
            <Undo2 className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={redo}
            disabled={!canRedo()}
            title="Rehacer (Ctrl+Y)"
            className={cn(
              'w-7 h-7 flex items-center justify-center rounded transition-all focus-visible:ring-1 focus-visible:ring-[#D4AF37] focus-visible:outline-none',
              canRedo()
                ? 'text-white/75 hover:text-white hover:bg-white/10 active:scale-[0.95]'
                : 'text-white/20 cursor-not-allowed'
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
              'w-7 h-7 flex items-center justify-center rounded transition-all focus-visible:ring-1 focus-visible:ring-[#D4AF37] focus-visible:outline-none active:scale-[0.95]',
              viewport === id
                ? 'bg-white/15 text-white'
                : 'text-white/60 hover:text-white/90'
            )}
          >
            <Icon className="w-3.5 h-3.5" />
          </button>
        ))}
      </div>

      {/* Right: Status + Actions */}
      <div className="flex items-center gap-3">
        {/* BUG-04 FIX: always-visible status */}
        <StatusBadge isSaving={isSaving} isDirty={isDirty} lastSavedAt={lastSavedAt} />

        {/* Reset Defaults — BUG-14: two-step confirm */}
        <button
          onClick={handleReset}
          className="flex items-center gap-1.5 text-[10px] uppercase tracking-widest text-red-400/80 hover:text-red-400 active:scale-[0.96] transition-all focus-visible:ring-1 focus-visible:ring-red-400 focus-visible:outline-none font-semibold mr-2"
          title="Restablecer Studio a la configuración inicial"
        >
          <RotateCcw className="w-3 h-3" />
          <span className="hidden md:inline">Restablecer</span>
        </button>

        {/* Dynamic pages manager (/admin/studio/pages) */}
        <Link
          href="/admin/studio/pages"
          className="flex items-center gap-1.5 text-[10px] uppercase tracking-widest text-white/60 hover:text-white/90 active:scale-[0.96] transition-all focus-visible:ring-1 focus-visible:ring-[#D4AF37] focus-visible:outline-none font-semibold"
        >
          <FileText className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">Páginas</span>
        </Link>

        {/* Preview */}
        <Link
          href="/"
          target="_blank"
          className="flex items-center gap-1.5 text-[10px] uppercase tracking-widest text-white/60 hover:text-white/90 active:scale-[0.96] transition-all focus-visible:ring-1 focus-visible:ring-[#D4AF37] focus-visible:outline-none font-semibold"
        >
          <Eye className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">Vista previa</span>
        </Link>

        {/* Save Draft */}
        <button
          onClick={handleSaveDraft}
          disabled={isSaving || !isDirty}
          className={cn(
            'flex items-center gap-1.5 px-3 h-7 rounded text-[10px] uppercase tracking-widest font-semibold transition-all focus-visible:ring-1 focus-visible:ring-[#D4AF37] focus-visible:outline-none',
            isDirty
              ? 'bg-white/10 text-white/90 hover:bg-white/15 active:scale-[0.96]'
              : 'bg-transparent text-white/20 cursor-not-allowed'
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
            'flex items-center gap-1.5 px-3 h-7 rounded text-[10px] uppercase tracking-widest font-semibold transition-all focus-visible:ring-1 focus-visible:ring-[#D4AF37] focus-visible:outline-none',
            isDirty && !isPublishing
              ? 'bg-[#D4AF37] text-black hover:bg-[#C9A84C] active:scale-[0.96]'
              : 'bg-white/5 text-white/20 cursor-not-allowed'
          )}
        >
          {isPublishing ? <Loader2 className="w-3 h-3 animate-spin" /> : <Upload className="w-3 h-3" />}
          <span>{isPublishing ? 'Publicando…' : 'Publicar'}</span>
        </button>
      </div>
    </header>
  )
}
