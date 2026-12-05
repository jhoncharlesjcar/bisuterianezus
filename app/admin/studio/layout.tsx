'use client'
// app/admin/studio/layout.tsx
// The Studio shell — 3-panel layout using react-resizable-panels

import { useEffect, useState } from 'react'
import { PanelGroup, Panel, PanelResizeHandle } from 'react-resizable-panels'
import { StudioTopbar }  from '@/features/studio/components/shell/studio-topbar'
import { StudioSidebar } from '@/features/studio/components/shell/studio-sidebar'
import { StudioCanvas }  from '@/features/studio/components/shell/studio-canvas'
import { StudioPanel }   from '@/features/studio/components/shell/studio-panel'
import { useStudioStore } from '@/features/studio/store/studio-store'
import { getPublishedConfig } from '@/features/studio/actions/config.actions'
import { getDrafts } from '@/features/studio/actions/draft.actions'
import '@/styles/studio.css'

export default function StudioLayout({ children }: { children: React.ReactNode }) {
  const { setConfig, setPublishedConfig, markClean, setActiveModule } = useStudioStore()
  const [ready, setReady] = useState(false)

  // ?module=video-commerce opens that module (used when coming back from TikTok)
  useEffect(() => {
    if (new URLSearchParams(window.location.search).get('module') === 'video-commerce') {
      setActiveModule('video-commerce')
    }
  }, [setActiveModule])

  // Bootstrap: load published config then overlay any user drafts
  // BUG-06 FIX: always reach ready=true even when Supabase calls fail
  useEffect(() => {
    ;(async () => {
      try {
        const published = await getPublishedConfig()
        setPublishedConfig(published)

        const drafts = await getDrafts()
        if (Object.keys(drafts).length > 0) {
          const merged = { ...published, ...drafts }
          setConfig(merged)
          // Drafts identical to what is live are not "unpublished changes"
          if (JSON.stringify(merged) === JSON.stringify(published)) markClean()
        }
      } catch (err) {
        // Non-fatal: Studio opens with default config, no permanent spinner
        console.error('[Studio] Bootstrap failed — using defaults:', err)
      } finally {
        setReady(true)
      }
    })()
  }, [setConfig, setPublishedConfig, markClean])

  if (!ready) {
    return (
      <div className="flex h-screen items-center justify-center bg-[#0a0a0a]">
        <div className="flex flex-col items-center gap-4">
          <div className="w-8 h-8 border border-white/10 border-t-[#D4AF37] rounded-full animate-spin" />
          <p className="text-[10px] uppercase tracking-[0.3em] text-white/55">Cargando Studio…</p>
        </div>
      </div>
    )
  }

  return (
    <div className="flex flex-col h-screen bg-[#0a0a0a] overflow-hidden studio-shell">
      <StudioTopbar />
      <div className="flex flex-1 overflow-hidden h-0">
        <StudioSidebar />

        {/* Main content area — canvas + right panel */}
        <PanelGroup direction="horizontal" className="flex-1">
          <Panel defaultSize={75} minSize={40}>
            {children}
          </Panel>
          <PanelResizeHandle className="w-px bg-white/6 hover:bg-white/20 transition-colors cursor-col-resize" />
          <Panel defaultSize={25} minSize={18} maxSize={40}>
            <StudioPanel />
          </Panel>
        </PanelGroup>
      </div>
    </div>
  )
}
