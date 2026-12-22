'use client'
// features/studio/components/shell/studio-topbar.tsx

import { useCallback, useEffect } from 'react'
import {
  Monitor, Tablet, Smartphone, Undo2, Redo2, Eye,
  Upload, Save, Loader2, RotateCcw, ArrowLeft, FileText, AlertCircle,
} from 'lucide-react'
import { toast } from 'sonner'
import { useRouter } from 'next/navigation'
import { useStudioStore, type SaveState } from '@/features/studio/store/studio-store'
import { publishConfig, resetConfigToDefaults } from '@/features/studio/actions/config.actions'
import { useDraftAutosave } from '@/features/studio/lib/use-draft-autosave'
import { cn } from '@/lib/utils'
import type { ViewportSize } from '@/features/studio/types/studio.types'
import Link from 'next/link'
import { useConfirm } from '@/components/admin/confirm-dialog'

const VIEWPORT_BUTTONS: { id: ViewportSize; icon: React.ElementType; label: string }[] = [
  { id: 'desktop', icon: Monitor,    label: 'Desktop (1440px)' },
  { id: 'tablet',  icon: Tablet,     label: 'Tablet (768px)'   },
  { id: 'mobile',  icon: Smartphone, label: 'Móvil (390 × 844)' },
  { id: 'compact', icon: Smartphone, label: 'Móvil compacto (320 × 740)' },
]

/** Keyboard shortcuts must not steal Ctrl+Z from the field the admin is typing in. */
function isEditableTarget(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false
  if (target.isContentEditable) return true
  const tag = target.tagName
  return tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT'
}

// Draft save state and publish state, always visible, never empty
function StatusBadge({
  saveState,
  saveError,
  isDirty,
  lastSavedAt,
  onRetry,
}: {
  saveState:   SaveState
  saveError:   string | null
  isDirty:     boolean
  lastSavedAt: Date | null
  onRetry:     () => void
}) {
  const time = lastSavedAt?.toLocaleTimeString('es-PE', { hour: '2-digit', minute: '2-digit' })

  if (saveState === 'error') {
    return (
      <span role="alert" className="text-[10px] text-red-400 tracking-wide font-medium flex items-center gap-1.5">
        <AlertCircle className="w-3 h-3 shrink-0" />
        <span className="hidden lg:inline max-w-56 truncate" title={saveError || undefined}>{saveError}</span>
        <button onClick={onRetry} className="underline underline-offset-2 hover:text-red-300 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-red-400 rounded">
          Reintentar
        </button>
      </span>
    )
  }
  if (saveState === 'saving' || saveState === 'pending') {
    return (
      <span role="status" className="text-[10px] text-amber-400/80 tracking-wide font-medium hidden sm:flex items-center gap-1">
        <Loader2 className="w-3 h-3 animate-spin" />
        {saveState === 'saving' ? 'Guardando borrador…' : 'Cambios sin guardar…'}
      </span>
    )
  }
  if (isDirty) {
    return (
      <span role="status" className="text-[10px] text-amber-400/80 tracking-wide font-medium hidden sm:flex items-center gap-1.5">
        <span className="w-1.5 h-1.5 rounded-full bg-amber-400" />
        {time ? `Borrador guardado ${time} · sin publicar` : 'Borrador sin publicar'}
      </span>
    )
  }
  return (
    <span role="status" className="text-[10px] text-white/55 tracking-wide font-medium hidden sm:block">
      Todo publicado
    </span>
  )
}

export function StudioTopbar() {
  const router = useRouter()
  const {
    isDirty, isPublishing, saveState, saveError, lastSavedAt,
    config, viewport,
    setViewport, setIsPublishing, markClean, setPublishedConfig,
    undo, redo, canUndo, canRedo,
  } = useStudioStore()
  const { flush, markSaved } = useDraftAutosave()
  const [confirm, confirmDialog] = useConfirm()
  const hasUnsaved = saveState === 'pending' || saveState === 'saving' || saveState === 'error'

  const handleSaveDraft = useCallback(async () => {
    const ok = await flush()
    if (ok) toast.success('Borrador guardado')
    else toast.error(useStudioStore.getState().saveError || 'No se pudo guardar el borrador')
  }, [flush])

  const handlePublish = useCallback(async () => {
    const ok = await confirm({
      title: '¿Publicar los cambios?',
      description: 'Se verán en la tienda para todos los visitantes en unos segundos.',
      confirmLabel: 'Publicar',
    })
    if (!ok) return
    setIsPublishing(true)
    try {
      const snapshot = useStudioStore.getState().config
      const result = await publishConfig(snapshot)
      if (result.success) {
        setPublishedConfig(snapshot)
        markClean()
        markSaved()
        toast.success('Cambios publicados en la tienda')
      } else {
        toast.error(`No se pudo publicar: ${result.error || 'inténtalo de nuevo'}. Tus cambios siguen guardados como borrador.`)
      }
    } catch {
      toast.error('No se pudo publicar por un problema de conexión. Tus cambios siguen en el Studio.')
    } finally {
      setIsPublishing(false)
    }
  }, [confirm, setIsPublishing, setPublishedConfig, markClean, markSaved])

  /** In-app links do not fire beforeunload: save first, and ask if saving fails. */
  const leaveTo = useCallback(async (e: React.MouseEvent, href: string) => {
    if (!hasUnsaved) return
    e.preventDefault()
    const ok = await flush()
    if (
      ok ||
      (await confirm({
        title: '¿Salir sin guardar?',
        description: 'Hay cambios que no se pudieron guardar y se perderán.',
        confirmLabel: 'Salir y perderlos',
        cancelLabel: 'Quedarme',
        tone: 'danger',
      }))
    ) router.push(href)
  }, [hasUnsaved, flush, router, confirm])

  // Reset publishes the factory defaults, keeping what is live as a version to restore
  const handleReset = useCallback(async () => {
    const ok = await confirm({
      title: '¿Restablecer el Studio a los valores de fábrica?',
      description: (
        <>
          La tienda mostrará el diseño original en unos segundos y se borrarán tus borradores.
          El diseño actual queda guardado en Historial de versiones como «Antes de restablecer»,
          desde donde puedes restaurarlo.
        </>
      ),
      confirmLabel: 'Restablecer',
      tone: 'danger',
      requireText: 'RESTABLECER',
    })
    if (!ok) return
    const result = await resetConfigToDefaults()
    if (result.success) {
      window.location.reload()
    } else {
      toast.error(result.error || 'No se pudo restablecer el Studio.')
    }
  }, [confirm])

  // ─── BUG-05 FIX ────────────────────────────────────────────────────────────
  // Global keyboard shortcuts: Ctrl+Z → undo, Ctrl+Y / Ctrl+Shift+Z → redo
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const isCtrl = e.ctrlKey || e.metaKey
      if (!isCtrl) return
      // Inside a text field Ctrl+Z undoes the typing, as everywhere else
      if (isEditableTarget(e.target)) return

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
        <Link href="/admin" onClick={(e) => leaveTo(e, '/admin')} className="flex items-center gap-1.5 text-white/55 hover:text-white transition-colors group mr-1">
          <ArrowLeft className="w-3.5 h-3.5 transition-transform group-hover:-translate-x-0.5" />
          <span className="text-[10px] uppercase tracking-widest font-semibold hidden md:inline">Volver</span>
        </Link>

        <div className="h-4 w-px bg-white/10" />

        <Link href="/admin" onClick={(e) => leaveTo(e, '/admin')} className="flex items-center gap-2 group">
          <span className="font-serif text-white text-sm tracking-widest uppercase">Nezus</span>
          <span className="text-[9px] tracking-[0.3em] text-white/55 uppercase font-semibold group-hover:text-white/90 transition-colors">Studio</span>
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
                : 'text-white/55 cursor-not-allowed'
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
                : 'text-white/55 cursor-not-allowed'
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
            aria-label={label}
            aria-pressed={viewport === id}
            className={cn(
              'w-7 h-7 flex items-center justify-center rounded transition-all focus-visible:ring-1 focus-visible:ring-[#D4AF37] focus-visible:outline-none active:scale-[0.95]',
              viewport === id
                ? 'bg-white/15 text-white'
                : 'text-white/60 hover:text-white/90'
            )}
          >
            <Icon className={id === 'compact' ? 'size-3' : 'size-4'} />
          </button>
        ))}
      </div>

      {/* Right: Status + Actions */}
      <div className="flex items-center gap-3">
        {/* BUG-04 FIX: always-visible status */}
        <StatusBadge saveState={saveState} saveError={saveError} isDirty={isDirty} lastSavedAt={lastSavedAt} onRetry={handleSaveDraft} />

        {/* Reset to factory defaults: dialog with typed confirmation, backup version first */}
        <button
          onClick={handleReset}
          aria-label="Restablecer el Studio a los valores de fábrica"
          className="flex items-center gap-1.5 text-[10px] uppercase tracking-widest text-red-400/80 hover:text-red-400 active:scale-[0.96] transition-all focus-visible:ring-1 focus-visible:ring-red-400 focus-visible:outline-none font-semibold mr-2"
          title="Restablecer el Studio a los valores de fábrica"
        >
          <RotateCcw className="w-3 h-3" />
          <span className="hidden md:inline">Restablecer</span>
        </button>

        {/* Dynamic pages manager (/admin/studio/pages) */}
        <Link
          href="/admin/studio/pages"
          onClick={(e) => leaveTo(e, '/admin/studio/pages')}
          className="flex items-center gap-1.5 text-[10px] uppercase tracking-widest text-white/60 hover:text-white/90 active:scale-[0.96] transition-all focus-visible:ring-1 focus-visible:ring-[#D4AF37] focus-visible:outline-none font-semibold"
        >
          <FileText className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">Páginas</span>
        </Link>

        {/* Preview */}
        <Link
          href="/"
          target="_blank"
          rel="noopener"
          title="Abre la tienda tal como la ven los clientes (sin los cambios sin publicar)"
          className="flex items-center gap-1.5 text-[10px] uppercase tracking-widest text-white/60 hover:text-white/90 active:scale-[0.96] transition-all focus-visible:ring-1 focus-visible:ring-[#D4AF37] focus-visible:outline-none font-semibold"
        >
          <Eye className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">Ver tienda</span>
        </Link>

        {/* Save Draft */}
        <button
          onClick={handleSaveDraft}
          disabled={saveState === 'saving' || !hasUnsaved}
          title="Los cambios se guardan solos como borrador; usa este botón para guardar ya"
          className={cn(
            'flex items-center gap-1.5 px-3 h-7 rounded text-[10px] uppercase tracking-widest font-semibold transition-all focus-visible:ring-1 focus-visible:ring-[#D4AF37] focus-visible:outline-none',
            hasUnsaved
              ? 'bg-white/10 text-white/90 hover:bg-white/15 active:scale-[0.96]'
              : 'bg-transparent text-white/55 cursor-not-allowed'
          )}
        >
          {saveState === 'saving' ? <Loader2 className="w-3 h-3 animate-spin" /> : <Save className="w-3 h-3" />}
          <span className="hidden sm:inline">Guardar</span>
        </button>

        {/* Publish */}
        <button
          onClick={handlePublish}
          disabled={isPublishing || !isDirty}
          className={cn(
            'flex items-center gap-1.5 px-3 h-7 rounded text-[10px] uppercase tracking-widest font-semibold transition-all focus-visible:ring-1 focus-visible:ring-[#D4AF37] focus-visible:outline-none',
            isDirty && !isPublishing
              ? 'bg-[#D4AF37] text-black hover:bg-[#C9A84C] active:scale-[0.96]'
              : 'bg-white/5 text-white/55 cursor-not-allowed'
          )}
        >
          {isPublishing ? <Loader2 className="w-3 h-3 animate-spin" /> : <Upload className="w-3 h-3" />}
          <span>{isPublishing ? 'Publicando…' : 'Publicar'}</span>
        </button>
      </div>
      {confirmDialog}
    </header>
  )
}
