"use client"

// Store promotion shown once per session. Built on Radix Dialog: keeps focus inside while
// open, closes with Escape or the overlay, and returns focus where it was.

import { useState, useEffect } from "react"
import * as DialogPrimitive from "@radix-ui/react-dialog"
import { X, ArrowRight } from "lucide-react"
import { useSiteConfig } from "@/hooks/use-site-config"
import { usePathname } from "next/navigation"
import Link from "next/link"

export function MarketingPopup() {
  const pathname = usePathname()
  const { config, loading } = useSiteConfig()
  const [isOpen, setIsOpen] = useState(false)

  useEffect(() => {
    if (!loading && config?.popup_active && !pathname.startsWith("/admin") && !pathname.startsWith("/checkout")) {
      // Shown after 2 seconds so it does not interrupt the first look at the page
      const timer = setTimeout(() => {
        if (!sessionStorage.getItem("nezus-popup-seen")) setIsOpen(true)
      }, 2000)
      return () => clearTimeout(timer)
    }
  }, [config, loading, pathname])

  const onOpenChange = (open: boolean) => {
    setIsOpen(open)
    if (!open) sessionStorage.setItem("nezus-popup-seen", "true")
  }

  if (!config) return null

  return (
    <DialogPrimitive.Root open={isOpen} onOpenChange={onOpenChange}>
      <DialogPrimitive.Portal>
        <DialogPrimitive.Overlay className="fixed inset-0 z-100 bg-black/60 backdrop-blur-sm data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 motion-reduce:animate-none" />
        <DialogPrimitive.Content
          className="fixed left-1/2 top-1/2 z-101 -translate-x-1/2 -translate-y-1/2 w-[calc(100%-2rem)] max-w-2xl max-h-[calc(100dvh-2rem)] overflow-y-auto bg-[#0a0a0a] border border-white/10 shadow-2xl outline-none data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95 duration-300 motion-reduce:animate-none"
        >
          <DialogPrimitive.Close
            aria-label="Cerrar promoción"
            className="absolute top-4 right-4 z-10 p-2 bg-black/40 text-white hover:bg-black/60 transition-colors border border-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </DialogPrimitive.Close>

          <div className="flex flex-col md:flex-row h-full">
            <div className="w-full md:w-1/2 h-48 md:h-auto relative bg-[#111]">
              {config.popup_image_url ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={config.popup_image_url} alt="" className="w-full h-full object-cover" />
              ) : (
                <div className="w-full h-full flex items-center justify-center" aria-hidden="true">
                  <span className="font-serif text-3xl text-white/10 italic">NEZUS</span>
                </div>
              )}
              <div className="absolute inset-0 bg-linear-to-t from-black/60 to-transparent md:hidden" />
            </div>

            <div className="w-full md:w-1/2 p-8 md:p-12 flex flex-col justify-center text-center md:text-left">
              <span className="text-[10px] uppercase tracking-[0.4em] text-white/70 font-medium mb-4 block">Oferta exclusiva</span>
              <DialogPrimitive.Title className="text-2xl md:text-3xl font-serif text-white mb-4 leading-tight">
                {config.popup_title}
              </DialogPrimitive.Title>
              <DialogPrimitive.Description className="text-white/70 text-sm mb-8 leading-relaxed font-light font-sans">
                {config.popup_content}
              </DialogPrimitive.Description>

              <Link
                href={config.popup_link || "/tienda"}
                onClick={() => onOpenChange(false)}
                className="group inline-flex w-full items-center justify-center bg-black text-white border border-white/20 hover:bg-white hover:text-black transition-all duration-300 font-medium uppercase tracking-widest text-[10px] py-4 font-sans focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
              >
                Obtener beneficio
                <ArrowRight className="w-4 h-4 ml-2 transition-transform group-hover:translate-x-1" aria-hidden="true" />
              </Link>

              <DialogPrimitive.Close className="mt-6 text-[10px] uppercase tracking-widest text-white/70 hover:text-white transition-colors font-sans focus-visible:outline-none focus-visible:underline">
                No por ahora, gracias
              </DialogPrimitive.Close>
            </div>
          </div>
        </DialogPrimitive.Content>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  )
}
