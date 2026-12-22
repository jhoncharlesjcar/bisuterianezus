"use client"

import { useEffect, useRef, useState } from "react"
import { ChevronLeft, ChevronRight } from "lucide-react"
import { complementaryPieces } from "@/lib/product-presentation"
import { createClient } from "@/lib/supabase/client"
import type { Product } from "@/lib/types"
import { cn } from "@/lib/utils"
import { useScrollReveal } from "@/hooks/use-scroll-reveal"
import ProductCard from "./product-card"

const HISTORY_KEY = "nezus:recent-products"

// Keep only identifiers in this tab. Prices and availability come from the catalog.
async function previousPieces(product: Product, related: Product[], signal: AbortSignal) {
  let raw: unknown
  try {
    raw = JSON.parse(window.sessionStorage.getItem(HISTORY_KEY) || "[]")
  } catch {
    raw = []
  }
  const ids = Array.isArray(raw)
    ? [...new Set(raw.filter((id): id is string => typeof id === "string" && id !== product.id))].slice(0, 8)
    : []
  window.sessionStorage.setItem(HISTORY_KEY, JSON.stringify([product.id, ...ids]))
  const available = new Map(related.map(piece => [piece.id, piece]))
  const missing = ids.filter(id => !available.has(id))
  if (missing.length) {
    const { data } = await createClient().from("products")
      .select("*, category:categories!products_category_id_fkey(*)")
      .in("id", missing).abortSignal(signal)
    for (const piece of data ?? []) {
      if (!piece.is_deleted && (!piece.status || piece.status === "active")) available.set(piece.id, piece)
    }
  }
  return complementaryPieces(product, ids.flatMap(id => available.get(id) ?? []))
}

export function ProductRecommendations({ product, related }: { product: Product; related: Product[] }) {
  const reveal = useScrollReveal()
  const [recent, setRecent] = useState<Product[]>([])
  const [showRecent, setShowRecent] = useState(false)
  useEffect(() => {
    const controller = new AbortController()
    previousPieces(product, related, controller.signal).then(pieces => {
      if (!controller.signal.aborted) setRecent(pieces)
    }).catch(() => {
      // The recommendations still work with storage blocked or an unavailable catalog.
    })
    return () => controller.abort()
  }, [product, related])

  const history = (showRecent && recent.length > 0) || !related.length
  const pieces = history ? recent : related
  if (!pieces.length) return null
  const hasChoice = related.length > 0 && recent.length > 0
  const title = history ? "Vistos recientemente" : "Para combinar"

  return (
    <section aria-label="Selección de productos" className={cn("overflow-x-clip py-[34px] text-black", history && "bg-[#e8e5dc]")}>
      <div ref={reveal} className="mb-5 px-4 text-center font-serif text-[21px] font-medium leading-[1.2] md:mb-[30px] md:text-[30px]">
        <h2 className={hasChoice ? "sr-only" : "text-inherit font-medium"}>{title}</h2>
        {hasChoice && (
          <div className="flex items-center justify-center gap-[5vw] whitespace-nowrap text-[min(5vw,21px)] md:gap-10 md:text-[30px]">
            {["Para combinar", "Vistos recientemente"].map(label => (
              <button key={label} type="button" aria-pressed={title === label}
                onClick={() => setShowRecent(label === "Vistos recientemente")}
                className="-my-2 min-h-11 py-2 text-black/60 underline-offset-[7px] hover:text-black aria-pressed:text-black aria-pressed:underline aria-pressed:decoration-1">
                {label}
              </button>
            ))}
          </div>
        )}
      </div>
      <PiecesCarousel key={title} pieces={pieces} />
    </section>
  )
}

function PiecesCarousel({ pieces }: { pieces: Product[] }) {
  const reveal = useScrollReveal()
  const track = useRef<HTMLUListElement>(null)
  const [edges, setEdges] = useState({ start: true, end: true })

  useEffect(() => {
    const list = track.current!
    function measure() {
      const start = list.scrollLeft < 1
      const end = list.scrollWidth - list.clientWidth - list.scrollLeft < 1
      setEdges(old => old.start === start && old.end === end ? old : { start, end })
    }
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(list)
    list.addEventListener("scroll", measure)
    return () => {
      observer.disconnect()
      list.removeEventListener("scroll", measure)
    }
  }, [pieces.length])

  function move(step: number) {
    const list = track.current!
    const [first, second] = list.children
    if (!second) return
    const distance = second.getBoundingClientRect().left - first.getBoundingClientRect().left
    list.scrollBy({ left: step * distance, behavior: "auto" })
  }

  return (
    <div ref={reveal} data-reveal="carousel" className="relative px-[18px]">
      <ul ref={track} className="grid snap-x snap-mandatory auto-cols-[calc((100%-15px)/2)] grid-flow-col gap-[15px] overflow-x-auto overscroll-x-contain motion-safe:scroll-smooth [scrollbar-width:none] md:auto-cols-[calc((100%-30px)/3)] lg:auto-cols-[calc((100%-45px)/4)] [&::-webkit-scrollbar]:hidden">
        {pieces.map(piece => (
          <li key={piece.id} className="min-w-0 snap-start">
            <ProductCard catalog recommendation product={piece} />
          </li>
        ))}
      </ul>
      {[-1, 1].map(step => {
        const previous = step < 0
        const Icon = previous ? ChevronLeft : ChevronRight
        return (
          <button type="button" key={step} aria-label={previous ? "Producto anterior" : "Producto siguiente"}
            disabled={previous ? edges.start : edges.end}
            onClick={() => move(step)}
            className={cn("absolute top-1/2 grid size-11 -translate-y-1/2 place-items-center text-white disabled:hidden max-md:top-[min(50%,calc(50vw-58px))]",
              previous ? "left-0" : "right-0")}>
            <span className="grid size-[30px] place-items-center bg-black hover:bg-black/85 md:size-10">
              <Icon aria-hidden className="size-4 md:size-6" strokeWidth={1} />
            </span>
          </button>
        )
      })}
    </div>
  )
}
