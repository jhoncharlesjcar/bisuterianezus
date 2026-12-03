"use client"

import { useState, useEffect } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { X, ArrowRight } from "lucide-react"
import { Button } from "@/components/ui/button"
import { useSiteConfig } from "@/hooks/use-site-config"
import { usePathname } from "next/navigation"
import Link from "next/link"

export function MarketingPopup() {
  const pathname = usePathname()
  const { config, loading } = useSiteConfig()
  const [isOpen, setIsOpen] = useState(false)

  useEffect(() => {
    if (!loading && config?.popup_active && !pathname.startsWith("/admin") && !pathname.startsWith("/checkout")) {
      // Mostrar después de 2 segundos para no ser intrusivo
      const timer = setTimeout(() => {
        const hasSeenPopup = sessionStorage.getItem("nezus-popup-seen")
        if (!hasSeenPopup) {
          setIsOpen(true)
        }
      }, 2000)
      return () => clearTimeout(timer)
    }
  }, [config, loading])

  const closePopup = () => {
    setIsOpen(false)
    sessionStorage.setItem("nezus-popup-seen", "true")
  }

  return (
    <AnimatePresence>
      {isOpen && config && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.4, ease: [0.23, 1, 0.32, 1] }}
          className="fixed inset-0 z-100 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            transition={{ duration: 0.35, ease: [0.23, 1, 0.32, 1] }}
            className="relative max-w-2xl w-full bg-[#0a0a0a] border border-white/10 rounded-none overflow-hidden shadow-2xl"
          >
            {/* Close Button */}
            <button 
              onClick={closePopup}
              className="absolute top-4 right-4 z-10 p-2 rounded-none bg-black/40 text-white hover:bg-black/60 transition-colors border border-white/10"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex flex-col md:flex-row h-full">
              {/* Image Side */}
              <div className="w-full md:w-1/2 h-48 md:h-auto relative bg-[#111]">
                {config.popup_image_url ? (
                  <img 
                    src={config.popup_image_url} 
                    alt={config.popup_title}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center">
                    <span className="font-serif text-3xl text-white/10 italic">NEZUS</span>
                  </div>
                )}
                <div className="absolute inset-0 bg-linear-to-t from-black/60 to-transparent md:hidden" />
              </div>

              {/* Content Side */}
              <div className="w-full md:w-1/2 p-8 md:p-12 flex flex-col justify-center text-center md:text-left">
                <span className="text-[10px] uppercase tracking-[0.4em] text-white/60 font-medium mb-4 block">Oferta Exclusiva</span>
                <h2 className="text-2xl md:text-3xl font-serif text-white mb-4 leading-tight">
                  {config.popup_title}
                </h2>
                <p className="text-white/60 text-sm mb-8 leading-relaxed font-light font-sans">
                  {config.popup_content}
                </p>
                
                <Link href={config.popup_link || "/tienda"} onClick={closePopup}>
                  <Button className="w-full bg-black text-white border border-white/20 hover:bg-white hover:text-black transition-all duration-300 font-medium uppercase tracking-widest text-[10px] py-6 rounded-none group font-sans">
                    Obtener Beneficio
                    <ArrowRight className="w-4 h-4 ml-2 transition-transform group-hover:translate-x-1" />
                  </Button>
                </Link>

                <button 
                  onClick={closePopup}
                  className="mt-6 text-[10px] uppercase tracking-widest text-white/40 hover:text-white/60 transition-colors font-sans"
                >
                  No por ahora, gracias
                </button>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
