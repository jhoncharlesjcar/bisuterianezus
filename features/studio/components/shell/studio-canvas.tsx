'use client'

import { useEffect, useRef, useState, useCallback } from 'react'
import { useStudioStore } from '@/features/studio/store/studio-store'
import { VIEWPORT_SIZES } from '@/features/studio/types/studio.types'
import { cn } from '@/lib/utils'
import { Maximize2, Minimize2, RefreshCcw, MousePointer2, Hand } from 'lucide-react'

/** Pages the draft can be previewed on (header, footer, promotions and theme apply to all). */
const PREVIEW_ROUTES = [
  { path: '/',             label: 'Inicio' },
  { path: '/tienda',       label: 'Tienda' },
  { path: '/carteras', label: 'Carteras' },
  { path: '/buscar?q=perlas', label: 'Búsqueda' },
  { path: '/producto/collar-perlas-con-flor-lila', label: 'Ficha de collar' },
  { path: '/collares',     label: 'Collares' },
  { path: '/aretes',       label: 'Aretes' },
  { path: '/pulseras',     label: 'Pulseras' },
  { path: '/club-nezus',   label: 'Club Nezus' },
  { path: '/nosotros',     label: 'Nosotros' },
] as const

export function StudioCanvas() {
  const { viewport } = useStudioStore()
  const { width } = VIEWPORT_SIZES[viewport]
  const iframeRef = useRef<HTMLIFrameElement>(null)

  const containerRef  = useRef<HTMLDivElement>(null)
  const configRef     = useRef(useStudioStore.getState().config)   // ← BUG-01 fix: ref, no dep
  const [containerWidth, setContainerWidth] = useState(1200)
  const [fitToWidth,     setFitToWidth]     = useState(true)
  const [iframeLoading,  setIframeLoading]  = useState(true)
  const [interactive,    setInteractive]    = useState(false)       // ← BUG-02: scroll toggle
  const [route,          setRoute]          = useState<string>('/')

  // Reload the preview frame to recover from exceptions or network drops
  const handleReload = useCallback(() => {
    setIframeLoading(true)
    if (iframeRef.current) {
      const src = iframeRef.current.src
      iframeRef.current.src = src
    }
  }, [])

  // ─── BUG-01 FIX ────────────────────────────────────────────────────────────
  // Two separate effects with stable dependency arrays:
  // 1) postMessage READY listener — mounted once, never re-created
  // 2) Zustand subscription — mounted once, reads config via ref (no [config] dep)
  // ───────────────────────────────────────────────────────────────────────────

  // Effect 1: keep configRef in sync (no side-effects, just tracks latest config)
  useEffect(() => {
    return useStudioStore.subscribe(
      (state) => state.config,
      (newConfig) => { configRef.current = newConfig }
    )
  }, [])

  // Effect 2: postMessage listener — stable, mounted once
  useEffect(() => {
    const handleMessage = (event: MessageEvent) => {
      if (event.data?.type === 'NEZUS_PREVIEW_READY') {
        setIframeLoading(false)
        // Send current config immediately when iframe signals it is ready
        if (iframeRef.current?.contentWindow) {
          iframeRef.current.contentWindow.postMessage(
            { type: 'NEZUS_STUDIO_UPDATE', config: configRef.current },
            '*'
          )
        }
      }
    }
    window.addEventListener('message', handleMessage)
    return () => window.removeEventListener('message', handleMessage)
  }, []) // ← [] — never re-mounted

  // Effect 3: Zustand subscription with 32ms throttle — stable, mounted once
  useEffect(() => {
    let pendingConfig: typeof configRef.current | null = null
    let throttleTimeout: ReturnType<typeof setTimeout> | null = null
    const THROTTLE_DELAY = 32 // ~30fps

    const sendConfig = (cfg: typeof configRef.current) => {
      if (iframeRef.current?.contentWindow) {
        iframeRef.current.contentWindow.postMessage(
          { type: 'NEZUS_STUDIO_UPDATE', config: cfg },
          '*'
        )
      }
    }

    const unsubscribe = useStudioStore.subscribe(
      (state) => state.config,
      (newConfig) => {
        pendingConfig = newConfig
        if (!throttleTimeout) {
          throttleTimeout = setTimeout(() => {
            if (pendingConfig) {
              sendConfig(pendingConfig)
              pendingConfig = null
            }
            throttleTimeout = null
          }, THROTTLE_DELAY)
        }
      }
    )

    return () => {
      unsubscribe()
      if (throttleTimeout) clearTimeout(throttleTimeout)
    }
  }, []) // ← [] — never re-mounted

  // ResizeObserver to track container width
  useEffect(() => {
    if (!containerRef.current) return
    const observer = new ResizeObserver((entries) => {
      for (const entry of entries) setContainerWidth(entry.contentRect.width)
    })
    observer.observe(containerRef.current)
    return () => observer.disconnect()
  }, [])

  const availableWidth = containerWidth - 48 // 48px padding (p-6)
  const scale          = fitToWidth ? Math.min(1, availableWidth / width) : 1
  const targetHeight   = viewport === 'compact' ? 740 : viewport === 'mobile' ? 844 : 980

  return (
    <div
      ref={containerRef}
      data-lenis-prevent
      className="flex-1 bg-[#0d0d0d] flex flex-col items-center justify-start overflow-auto p-6 relative select-none studio-canvas-container"
    >
      {/* ── Floating controls ── */}
      <div className="absolute top-4 right-4 z-20 flex items-center gap-2 bg-[#161616]/90 backdrop-blur-md border border-white/8 rounded-full px-3 py-1.5 shadow-xl shadow-black/40">
        {iframeLoading && (
          <>
            <span className="flex h-1.5 w-1.5 relative shrink-0">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-400 opacity-75" />
              <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-amber-500" />
            </span>
            <span className="text-[9px] uppercase tracking-wider font-bold text-amber-500 mr-1 animate-pulse">Cargando</span>
            <div className="w-px h-3 bg-white/10" />
          </>
        )}

        <label className="sr-only" htmlFor="studio-preview-route">Página de la vista previa</label>
        <select
          id="studio-preview-route"
          value={route}
          onChange={(e) => { setIframeLoading(true); setRoute(e.target.value) }}
          className="bg-transparent text-[10px] text-white/80 font-medium focus:outline-none focus-visible:ring-1 focus-visible:ring-[#D4AF37]/50 rounded cursor-pointer"
        >
          {PREVIEW_ROUTES.map((r) => (
            <option key={r.path} value={r.path} className="bg-[#161616]">{r.label}</option>
          ))}
        </select>
        <div className="w-px h-3 bg-white/10" />

        <span className="text-[10px] text-white/50 font-mono font-medium">
          Zoom: {Math.round(scale * 100)}%
        </span>
        <div className="w-px h-3 bg-white/10" />

        {/* BUG-02 FIX: Scroll/Interact toggle */}
        <button
          onClick={() => setInteractive((v) => !v)}
          title={interactive ? 'Bloquear interacción (modo diseño)' : 'Activar scroll en previsualización'}
          className={cn(
            'flex items-center gap-1 text-[9px] uppercase tracking-wider font-bold px-2.5 py-0.5 rounded-full transition-all active:scale-[0.9] duration-100 focus-visible:ring-1 focus-visible:ring-[#D4AF37]/50 focus-visible:outline-none',
            interactive
              ? 'bg-emerald-500/20 text-emerald-400 hover:bg-emerald-500/30'
              : 'bg-white/5 text-white/60 hover:bg-white/10'
          )}
        >
          {interactive
            ? <><MousePointer2 className="w-2.5 h-2.5" /><span>Interactivo</span></>
            : <><Hand className="w-2.5 h-2.5" /><span>Diseño</span></>
          }
        </button>
        <div className="w-px h-3 bg-white/10" />

        {/* Zoom toggle */}
        <button
          onClick={() => setFitToWidth(!fitToWidth)}
          className={cn(
            'flex items-center gap-1 text-[9px] uppercase tracking-wider font-bold px-2.5 py-0.5 rounded-full transition-all active:scale-[0.9] duration-100 focus-visible:ring-1 focus-visible:ring-[#D4AF37]/50 focus-visible:outline-none',
            fitToWidth
              ? 'bg-[#D4AF37] text-black'
              : 'bg-white/5 text-white/80 hover:bg-white/10'
          )}
        >
          {fitToWidth
            ? <><Minimize2 className="w-2.5 h-2.5" /><span>Ajustado</span></>
            : <><Maximize2 className="w-2.5 h-2.5" /><span>100%</span></>
          }
        </button>
        <div className="w-px h-3 bg-white/10" />

        {/* Reload */}
        <button
          onClick={handleReload}
          title="Recargar lienzo"
          className="p-1 hover:bg-white/10 rounded-full text-white/60 hover:text-white transition-all active:scale-[0.85] focus-visible:ring-1 focus-visible:ring-[#D4AF37]/50 focus-visible:outline-none"
        >
          <RefreshCcw className="w-3 h-3" />
        </button>
      </div>

      {/* ── Canvas wrapper ── */}
      <div
        className="transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] flex items-start justify-center"
        style={{
          width:  `${width  * scale}px`,
          height: `${targetHeight * scale}px`,
        }}
      >
        <div
          className={cn(
            'relative bg-[#111111] shadow-2xl shadow-black/80 shrink-0 origin-top transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)]',
            (viewport === 'mobile' || viewport === 'compact') && 'rounded-4xl ring-4 ring-white/10 overflow-hidden'
          )}
          style={{ width: `${width}px`, height: `${targetHeight}px`, transform: `scale(${scale})` }}
        >
          {/* Loading skeleton */}
          {iframeLoading && (
            <div className="absolute inset-0 bg-[#0d0d0d] z-10 flex flex-col items-center justify-center gap-4 text-white/50">
              <div className="w-8 h-8 rounded-full border-2 border-t-[#D4AF37] border-white/5 animate-spin" />
              <p className="text-[10px] uppercase tracking-[0.2em] font-semibold text-white/55 animate-pulse">Conectando lienzo...</p>
            </div>
          )}

          <iframe
            ref={iframeRef}
            src={`${route}${route.includes('?') ? '&' : '?'}studio_preview=true`}
            title="Nezus Studio Preview"
            className="w-full h-full border-0"
            style={{
              // BUG-02 FIX: toggle pointer events based on interactive mode
              pointerEvents: interactive ? 'auto' : 'none',
            }}
            sandbox="allow-same-origin allow-scripts"
            onLoad={() => {
              // Fallback: if NEZUS_PREVIEW_READY never fires, show canvas after 800ms
              setTimeout(() => setIframeLoading(false), 800)
            }}
          />
        </div>
      </div>

      {/* Hint when in design mode */}
      {!interactive && (
        <p className="absolute bottom-4 left-1/2 -translate-x-1/2 text-[9px] text-white/55 tracking-widest uppercase font-medium pointer-events-none select-none">
          Modo diseño — activa &ldquo;Interactivo&rdquo; para hacer scroll
        </p>
      )}
    </div>
  )
}
