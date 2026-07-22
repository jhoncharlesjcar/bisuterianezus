"use client"

import { SiWhatsapp } from "@icons-pack/react-simple-icons"
import { motion, AnimatePresence } from "framer-motion"
import { usePathname } from "next/navigation"
import { useSiteConfig } from "@/hooks/use-site-config"

export function WhatsAppButton() {
  const pathname = usePathname()
  const { config } = useSiteConfig()

  if (pathname.startsWith("/admin")) return null
  const whatsappNumber = config?.whatsapp_number || "51935128673"
  const cleanNumber = whatsappNumber.replace(/\D/g, "")

  return (
    <AnimatePresence>
      <motion.a
        href={`https://wa.me/${cleanNumber}`}
        target="_blank"
        rel="noopener noreferrer"
        initial={{ scale: 0, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        whileHover={{ scale: 1.08 }}
        whileTap={{ scale: 0.95 }}
        className="fixed bottom-8 right-8 z-50 flex h-14 w-14 items-center justify-center rounded-full bg-black text-white border border-white/10 shadow-2xl hover:bg-neutral-900 transition-all duration-300"
        title="Chatea con nosotros"
      >
        <SiWhatsapp className="h-6 w-6" />
        <span className="absolute top-0 right-0 flex h-3.5 w-3.5">
          <span className="absolute inline-flex h-full w-full rounded-full bg-white opacity-75 animate-ping" style={{ animationIterationCount: 3 }}></span>
          <span className="relative inline-flex rounded-full h-3.5 w-3.5 bg-pink-400"></span>
        </span>
      </motion.a>
    </AnimatePresence>
  )
}
