"use client"

import { useState, useEffect, useLayoutEffect, useRef } from "react"
import { usePathname } from "next/navigation"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { motion, AnimatePresence } from "framer-motion"
import { useStudioConfig } from "@/features/studio/components/shell/studio-preview-provider"
import { getCookieConsent, setCookieConsent, onOpenCookieSettings, openCookieSettings, type CookieConsent } from "@/lib/cookie-consent"

/**
 * Banner de consentimiento. Mientras no se acepte, AnalyticsScripts no carga ningún píxel.
 * Se monta una sola vez en el layout raíz; se oculta en el panel y en la vista previa del Studio.
 */
export function CookieBanner() {
  const pathname = usePathname()
  const { isPreview } = useStudioConfig()
  const [showBanner, setShowBanner] = useState(false)

  const bannerRef = useRef<HTMLDivElement>(null)
  const visible = showBanner && !pathname?.startsWith("/admin") && !isPreview

  useEffect(() => setShowBanner(!getCookieConsent()), [])

  useLayoutEffect(() => {
    const banner = bannerRef.current
    if (!visible || !banner) return
    const root = document.documentElement
    const measure = () => root.style.setProperty("--cookie-height", `${banner.offsetHeight}px`)
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(banner)
    return () => {
      observer.disconnect()
      root.style.removeProperty("--cookie-height")
    }
  }, [visible])

  // "Preferencias de cookies" (política de privacidad) vuelve a abrir el banner
  useEffect(() => onOpenCookieSettings(() => setShowBanner(true)), [])

  const choose = (value: CookieConsent) => {
    setCookieConsent(value)
    setShowBanner(false)
  }

  if (pathname?.startsWith("/admin") || isPreview) return null

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          ref={bannerRef}
          role="dialog"
          aria-modal="false"
          aria-labelledby="cookie-banner-title"
          aria-describedby="cookie-banner-text"
          initial={{ y: 100, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 100, opacity: 0 }}
          transition={{ duration: 0.5, ease: [0.25, 0.1, 0.25, 1] }}
          className="fixed bottom-0 left-0 right-0 z-50 bg-[#fffdf9] border-t border-black/15 px-3 pt-3 pb-[max(12px,env(safe-area-inset-bottom))] sm:px-6 sm:pt-4 sm:pb-4 max-h-[50dvh] overflow-y-auto"
        >
          <div className="container mx-auto max-w-6xl">
            <div className="text-black">
              <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-3 md:gap-6">
                <div className="flex-1 max-w-2xl">
                  <p id="cookie-banner-title" className="sr-only">
                    Tu privacidad
                  </p>
                  <p id="cookie-banner-text" className="text-[13px] md:text-sm text-black/80 leading-snug">
                    Usamos cookies para tu sesión y bolsa. Con tu permiso, también para medición y publicidad. Cambia tu elección en la{" "}
                    <Link href="/politica-privacidad#cookies" className="underline hover:text-black">Política de Privacidad</Link>.
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-2 w-full md:w-auto shrink-0">
                  {/* Same visual weight for both choices: rejecting must be as easy as accepting */}
                  <Button
                    variant="outline"
                    onClick={() => choose("declined")}
                    className="rounded-none border border-black/40 bg-transparent text-black hover:bg-black hover:text-white text-xs sm:text-sm font-medium h-auto min-h-11 px-1 md:px-4 whitespace-normal transition-colors"
                  >
                    Solo necesarias
                  </Button>
                  <Button
                    onClick={() => choose("accepted")}
                    className="rounded-none border border-black/40 bg-transparent text-black hover:bg-black hover:text-white text-xs sm:text-sm font-medium h-auto min-h-11 px-1 md:px-4 whitespace-normal transition-colors"
                  >
                    Aceptar todas
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

/** Botón para reabrir el banner y cambiar la elección (p. ej. desde la política de privacidad). */
export function CookieSettingsButton({ className }: { className?: string }) {
  return (
    <button
      type="button"
      onClick={openCookieSettings}
      className={className ?? "underline underline-offset-2 text-black hover:text-black/70"}
    >
      Cambiar mis preferencias de cookies
    </button>
  )
}
