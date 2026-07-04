'use client'
// features/studio/components/shell/studio-canvas.tsx
// Live Preview iframe — renders the storefront with studio-preview param

import { useEffect, useRef } from 'react'
import { useStudioStore } from '@/features/studio/store/studio-store'
import { VIEWPORT_SIZES } from '@/features/studio/types/studio.types'
import { cn } from '@/lib/utils'

export function StudioCanvas() {
  const { viewport, config } = useStudioStore()
  const { width } = VIEWPORT_SIZES[viewport]
  const iframeRef = useRef<HTMLIFrameElement>(null)

  // Listen for configuration updates and post them to the preview iframe
  useEffect(() => {
    const handleMessage = (event: MessageEvent) => {
      if (event.data?.type === 'NEZUS_PREVIEW_READY') {
        // Send current configuration immediately when iframe is ready
        if (iframeRef.current && iframeRef.current.contentWindow) {
          iframeRef.current.contentWindow.postMessage(
            { type: 'NEZUS_STUDIO_UPDATE', config },
            '*'
          )
        }
      }
    }

    window.addEventListener('message', handleMessage)

    // Subscribe to store config changes to push them dynamically
    const unsubscribe = useStudioStore.subscribe(
      (state) => state.config,
      (newConfig) => {
        if (iframeRef.current && iframeRef.current.contentWindow) {
          iframeRef.current.contentWindow.postMessage(
            { type: 'NEZUS_STUDIO_UPDATE', config: newConfig },
            '*'
          )
        }
      }
    )

    return () => {
      window.removeEventListener('message', handleMessage)
      unsubscribe()
    }
  }, [config])

  return (
    <div className="flex-1 bg-[#0d0d0d] flex items-start justify-center overflow-auto p-6">
      {/* Device frame */}
      <div
        className={cn(
          "relative bg-white shadow-2xl shadow-black/60 transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)]",
          viewport === 'mobile' && "rounded-4xl ring-2 ring-white/10"
        )}
        style={{
          width:     `${width}px`,
          minHeight: '100%',
        }}
      >
        <iframe
          ref={iframeRef}
          src="/?studio_preview=true"
          title="Nezus Studio Preview"
          className="w-full border-0"
          style={{
            height:        '100vh',
            minHeight:     '800px',
            pointerEvents: 'none',       // prevent navigation inside iframe
          }}
          // Allow same-origin scripts for live preview
          sandbox="allow-same-origin allow-scripts"
        />
      </div>
    </div>
  )
}
