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
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.9 }}
        className="fixed bottom-8 right-8 z-50 flex h-14 w-14 items-center justify-center rounded-full bg-[#25D366] text-white shadow-lg hover:shadow-[#25D366]/40 transition-shadow duration-300"
        title="Chatea con nosotros"
      >
        <SiWhatsapp className="h-7 w-7" />
        <span className="absolute -top-1 -right-1 flex h-4 w-4">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-white opacity-75"></span>
          <span className="relative inline-flex rounded-full h-4 w-4 bg-white/20"></span>
        </span>
      </motion.a>
    </AnimatePresence>
  )
}
