"use client"

import { useState } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { X } from "lucide-react"
import { Button } from "@/components/ui/button"
import { useRouter } from "next/navigation"

interface SearchOverlayProps {
  isOpen: boolean
  onClose: () => void
}

export function SearchOverlay({ isOpen, onClose }: SearchOverlayProps) {
  const [searchQuery, setSearchQuery] = useState("")
  const router = useRouter()

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault()
    if (searchQuery.trim()) {
      router.push(`/buscar?q=${encodeURIComponent(searchQuery)}`)
      onClose()
      setSearchQuery("")
    }
  }

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0, y: "-100%" }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: "-100%" }}
          transition={{ duration: 0.4, ease: [0.23, 1, 0.32, 1] }}
          className="fixed inset-0 z-[100] bg-white h-screen w-screen"
        >
          <div className="container mx-auto px-4 h-full flex flex-col justify-center relative">
            <Button
              variant="ghost"
              size="icon"
              onClick={onClose}
              className="absolute right-4 top-8 hover:bg-black/5 rounded-none text-black"
            >
              <X className="w-8 h-8" strokeWidth={1.5} />
            </Button>

            <form onSubmit={handleSearch} className="max-w-4xl mx-auto w-full space-y-12">
              <div className="text-center space-y-4">
                <h3 className="text-4xl md:text-5xl lg:text-6xl font-serif font-light text-black">Buscar en la tienda</h3>
                <p className="text-black/40 text-xs uppercase tracking-[0.3em] font-sans">Encuentra tu próximo favorito</p>
              </div>

              <div className="relative border-b-2 border-black/10 focus-within:border-black transition-colors">
                <input
                  type="text"
                  placeholder="Ingresa un término..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full py-6 bg-transparent text-2xl md:text-4xl font-light focus:outline-none placeholder:text-black/20 text-center text-black font-sans"
                  autoFocus
                />
              </div>

              <div className="flex flex-col items-center gap-6">
                <span className="text-[10px] uppercase tracking-[0.2em] text-black/40 font-sans">Sugerencias</span>
                <div className="flex flex-wrap justify-center gap-4">
                  {["Aretes de Gota", "Collares Artesanales", "Pulseras Finas"].map((tag) => (
                    <button
                      key={tag}
                      type="button"
                      onClick={() => {
                        setSearchQuery(tag);
                        router.push(`/buscar?q=${encodeURIComponent(tag)}`);
                        onClose();
                      }}
                      className="px-6 py-2 border border-black text-white bg-black hover:bg-white hover:text-black text-xs font-medium tracking-wide transition-all duration-300 font-sans"
                    >
                      {tag}
                    </button>
                  ))}
                </div>
              </div>
            </form>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
