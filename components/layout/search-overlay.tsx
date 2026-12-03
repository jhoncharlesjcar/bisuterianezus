"use client"

import { useEffect, useRef, useState } from "react"
import { createPortal } from "react-dom"
import Image from "next/image"
import Link from "next/link"
import { motion, AnimatePresence } from "framer-motion"
import { Loader2, Search, X } from "lucide-react"
import { useRouter } from "next/navigation"
import { formatPrice } from "@/lib/utils"

interface SearchOverlayProps {
  isOpen: boolean
  onClose: () => void
}

type ResultProduct = {
  id: string
  name: string
  slug: string
  price: number
  image_url?: string | null
}

const SUGGESTIONS = ["Aretes de Gota", "Collares Artesanales", "Pulseras Finas"]
const MIN_CHARS = 2

/**
 * Full-screen search. Rendered in a portal on <body>: the header moves with translateY when
 * it hides on scroll, and a transformed parent would drag a `fixed` overlay off-screen.
 */
export function SearchOverlay({ isOpen, onClose }: SearchOverlayProps) {
  const [searchQuery, setSearchQuery] = useState("")
  const [results, setResults] = useState<ResultProduct[]>([])
  const [total, setTotal] = useState(0)
  const [loading, setLoading] = useState(false)
  const [mounted, setMounted] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)
  const returnFocusRef = useRef<HTMLElement | null>(null)
  const router = useRouter()
  // The header passes a new onClose on every render; keep the latest without re-running effects
  const onCloseRef = useRef(onClose)
  onCloseRef.current = onClose

  useEffect(() => setMounted(true), [])

  // Scroll lock, focus in, Escape to close, focus back to the trigger on close
  useEffect(() => {
    if (!isOpen) return
    returnFocusRef.current = document.activeElement as HTMLElement | null
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = "hidden"
    const focusTimer = setTimeout(() => inputRef.current?.focus(), 50)

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onCloseRef.current()
    }
    window.addEventListener("keydown", onKeyDown)

    return () => {
      clearTimeout(focusTimer)
      document.body.style.overflow = previousOverflow
      window.removeEventListener("keydown", onKeyDown)
      returnFocusRef.current?.focus?.()
    }
  }, [isOpen])

  // Predictive results while typing (debounced, cancels stale requests)
  useEffect(() => {
    const term = searchQuery.trim()
    if (!isOpen || term.length < MIN_CHARS) {
      setResults([])
      setTotal(0)
      setLoading(false)
      return
    }
    const controller = new AbortController()
    setLoading(true)
    const timer = setTimeout(async () => {
      try {
        const res = await fetch(`/api/search?q=${encodeURIComponent(term)}&perPage=6&inStock=true`, { signal: controller.signal })
        const data = await res.json()
        setResults(res.ok ? data.products || [] : [])
        setTotal(res.ok ? data.total || 0 : 0)
      } catch (err) {
        if ((err as Error).name !== "AbortError") setResults([])
      } finally {
        if (!controller.signal.aborted) setLoading(false)
      }
    }, 250)
    return () => {
      clearTimeout(timer)
      controller.abort()
    }
  }, [searchQuery, isOpen])

  const close = () => {
    onClose()
    setSearchQuery("")
  }

  const goToResults = (term: string) => {
    if (!term.trim()) return
    router.push(`/buscar?q=${encodeURIComponent(term.trim())}`)
    close()
  }

  const term = searchQuery.trim()

  if (!mounted) return null

  return createPortal(
    <AnimatePresence>
      {isOpen && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label="Buscar en la tienda"
          initial={{ opacity: 0, y: "-100%" }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: "-100%" }}
          transition={{ duration: 0.4, ease: [0.23, 1, 0.32, 1] }}
          className="fixed inset-0 z-100 bg-white h-dvh w-screen overflow-y-auto overscroll-contain"
        >
          <div className="container mx-auto px-4 min-h-full flex flex-col relative py-20 md:py-24">
            <button
              type="button"
              onClick={close}
              aria-label="Cerrar búsqueda"
              className="absolute right-4 top-6 p-2 hover:bg-black/5 text-black transition-colors"
            >
              <X className="w-7 h-7" strokeWidth={1.5} />
            </button>

            <form
              role="search"
              onSubmit={(e) => {
                e.preventDefault()
                goToResults(searchQuery)
              }}
              className="max-w-4xl mx-auto w-full space-y-10"
            >
              <div className="text-center space-y-3">
                <h2 className="text-4xl md:text-5xl lg:text-6xl font-serif font-light text-black">Buscar en la tienda</h2>
                <p className="text-black/50 text-xs uppercase tracking-[0.3em] font-sans">Encuentra tu próximo favorito</p>
              </div>

              <div className="relative border-b-2 border-black/10 focus-within:border-black transition-colors">
                <label htmlFor="site-search" className="sr-only">Buscar productos</label>
                <Search className="absolute left-0 top-1/2 -translate-y-1/2 w-6 h-6 text-black/30" strokeWidth={1.5} aria-hidden="true" />
                <input
                  ref={inputRef}
                  id="site-search"
                  type="search"
                  enterKeyHint="search"
                  autoComplete="off"
                  placeholder="Aretes, collares, pulseras…"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full py-5 pl-10 pr-10 bg-transparent text-2xl md:text-4xl font-light focus:outline-none placeholder:text-black/25 text-center text-black font-sans"
                />
                {loading && <Loader2 className="absolute right-0 top-1/2 -translate-y-1/2 w-5 h-5 animate-spin text-black/40" aria-hidden="true" />}
              </div>

              <div aria-live="polite">
                {term.length >= MIN_CHARS ? (
                  results.length > 0 ? (
                    <div className="space-y-6">
                      <ul className="grid grid-cols-2 sm:grid-cols-3 gap-x-4 gap-y-8">
                        {results.map((p) => (
                          <li key={p.id}>
                            <Link href={`/producto/${p.slug}`} onClick={close} className="group block">
                              <div className="relative aspect-4/5 bg-[#FAFAFA] overflow-hidden">
                                <Image
                                  src={p.image_url || "/placeholder.svg"}
                                  alt={p.name}
                                  fill
                                  sizes="(max-width: 640px) 50vw, 33vw"
                                  className="object-cover transition-transform duration-700 group-hover:scale-105"
                                />
                              </div>
                              <p className="mt-3 font-serif text-sm text-black leading-tight">{p.name}</p>
                              <p className="text-xs text-black/60 mt-1">{formatPrice(Number(p.price))}</p>
                            </Link>
                          </li>
                        ))}
                      </ul>
                      <div className="text-center">
                        <button
                          type="submit"
                          className="text-[11px] uppercase tracking-widest font-medium border-b border-black pb-1 hover:text-black/60 transition-colors"
                        >
                          Ver {total > results.length ? `los ${total} resultados` : "todos los resultados"}
                        </button>
                      </div>
                    </div>
                  ) : !loading ? (
                    <p className="text-center text-sm text-black/60 font-light">
                      No encontramos piezas para “{term}”. Prueba con otra palabra o explora las sugerencias.
                    </p>
                  ) : null
                ) : null}
              </div>

              {results.length === 0 && (
                <div className="flex flex-col items-center gap-6">
                  <span className="text-[10px] uppercase tracking-[0.2em] text-black/50 font-sans">Sugerencias</span>
                  <div className="flex flex-wrap justify-center gap-4">
                    {SUGGESTIONS.map((tag) => (
                      <button
                        key={tag}
                        type="button"
                        onClick={() => goToResults(tag)}
                        className="px-6 py-2 border border-black text-white bg-black hover:bg-white hover:text-black text-xs font-medium tracking-wide transition-all duration-300 font-sans"
                      >
                        {tag}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </form>
          </div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body
  )
}
