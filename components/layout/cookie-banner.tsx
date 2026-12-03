"use client"

import { useState, useEffect } from "react"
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

  useEffect(() => {
    if (getCookieConsent()) return
    const timer = setTimeout(() => setShowBanner(true), 1500)
    return () => clearTimeout(timer)
  }, [])

  // "Preferencias de cookies" (política de privacidad) vuelve a abrir el banner
  useEffect(() => onOpenCookieSettings(() => setShowBanner(true)), [])

  const choose = (value: CookieConsent) => {
    setCookieConsent(value)
    setShowBanner(false)
  }

  if (pathname?.startsWith("/admin") || isPreview) return null

  return (
    <AnimatePresence>
      {showBanner && (
        <motion.div
          role="dialog"
          aria-modal="false"
          aria-labelledby="cookie-banner-title"
          aria-describedby="cookie-banner-text"
          initial={{ y: 100, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 100, opacity: 0 }}
          transition={{ duration: 0.5, ease: [0.25, 0.1, 0.25, 1] }}
          className="fixed bottom-0 left-0 right-0 z-50 p-4 md:p-6"
        >
          <div className="container mx-auto max-w-4xl">
            <div className="bg-white border border-black/10 shadow-2xl p-6 md:p-8">
              <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
                <div className="flex-1 max-w-2xl">
                  <p id="cookie-banner-title" className="text-[11px] font-bold uppercase tracking-widest text-black mb-2">
                    Tu privacidad
                  </p>
                  <p id="cookie-banner-text" className="text-xs text-black/70 font-light leading-relaxed">
                    Usamos cookies necesarias para que la tienda funcione (sesión y carrito). Con tu permiso, también
                    usaremos cookies de medición y publicidad para entender qué piezas te interesan. Puedes cambiar tu
                    elección cuando quieras desde la{" "}
                    <Link href="/politica-privacidad#cookies" className="underline hover:text-black">Política de Privacidad</Link>.
                  </p>
                </div>

                <div className="flex items-center gap-3 w-full md:w-auto shrink-0">
                  {/* Same visual weight for both choices: rejecting must be as easy as accepting */}
                  <Button
                    variant="outline"
                    onClick={() => choose("declined")}
                    className="flex-1 md:flex-none rounded-none border-black text-black hover:bg-black/5 text-[10px] uppercase tracking-widest font-medium h-10 px-5 transition-colors"
                  >
                    Solo necesarias
                  </Button>
                  <Button
                    onClick={() => choose("accepted")}
                    className="flex-1 md:flex-none bg-black text-white hover:bg-black/90 rounded-none text-[10px] uppercase tracking-widest font-medium h-10 px-5 transition-colors"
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
