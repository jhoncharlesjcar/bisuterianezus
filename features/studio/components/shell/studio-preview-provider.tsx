'use client'
// features/studio/components/shell/studio-preview-provider.tsx

import React, { createContext, useContext, useEffect, useState } from 'react'
import type { StudioConfig } from '../../types/studio.types'
import { DEFAULT_STUDIO_CONFIG } from '../../lib/config-defaults'
import { generateCSSVariables } from '../../lib/css-variables'

const StudioPreviewContext = createContext<{
  config: StudioConfig
  isPreview: boolean
}>({
  config: DEFAULT_STUDIO_CONFIG,
  isPreview: false,
})

export function useStudioConfig() {
  return useContext(StudioPreviewContext)
}

interface StudioPreviewProviderProps {
  children: React.ReactNode
  initialConfig: StudioConfig
}

export function StudioPreviewProvider({
  children,
  initialConfig,
}: StudioPreviewProviderProps) {
  const [config, setConfig] = useState<StudioConfig>(initialConfig)
  const [isPreview, setIsPreview] = useState(false)

  useEffect(() => {
    // Check if we are inside the iframe preview (query param present)
    const params = new URLSearchParams(window.location.search)
    const isStudioPreview = params.get('studio_preview') === 'true'
    setIsPreview(isStudioPreview)

    if (!isStudioPreview) return

    // Listen for postMessage from Nezus Experience Studio
    const handleMessage = (event: MessageEvent) => {
      // BUG-15 FIX: only accept messages from the same origin
      if (event.origin !== window.location.origin) return

      if (event.data?.type === 'NEZUS_STUDIO_UPDATE') {
        const nextConfig = event.data.config as StudioConfig
        if (nextConfig) {
          setConfig(nextConfig)
          
          // Apply Theme CSS variables instantly on the document root
          const cssText = generateCSSVariables(nextConfig)
          
          let styleTag = document.getElementById('nezus-studio-tokens')
          if (!styleTag) {
            styleTag = document.createElement('style')
            styleTag.id = 'nezus-studio-tokens'
            document.head.appendChild(styleTag)
          }
          styleTag.innerHTML = cssText
        }
      }
    }

    window.addEventListener('message', handleMessage)
    
    // Notify parent window that preview iframe is ready to receive config updates
    if (window.parent) {
      window.parent.postMessage({ type: 'NEZUS_PREVIEW_READY' }, '*')
    }

    return () => {
      window.removeEventListener('message', handleMessage)
    }
  }, [])

  return (
    <StudioPreviewContext.Provider value={{ config, isPreview }}>
      {children}
    </StudioPreviewContext.Provider>
  )
}
