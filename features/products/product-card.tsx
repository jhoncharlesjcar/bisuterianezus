"use client"

import { useEffect, useRef, useState } from "react"
import Image from "next/image"
import Link from "next/link"
import { ChevronLeft, ChevronRight, Eye } from "lucide-react"
import type { Product } from "@/lib/types"
import { cn, optimizeCloudinaryUrl } from "@/lib/utils"
import { CardFavorite, CardPrice, useCardPurchase } from "./product-card-controls"
import { QuickViewModal } from "./quick-view-modal"

interface ProductCardProps {
  product: Product
  single?: boolean
  catalog?: boolean
  recommendation?: boolean
  imageSizes?: string
  alternatives?: Product[]
  index?: number
  badge?: string
}

function CardGallery({ product, single, catalog, index, badge, imageSizes, recommendation }: ProductCardProps) {
  const track = useRef<HTMLDivElement>(null)
  const [current, setCurrent] = useState(0)
  const [preview, setPreview] = useState(false)
  const sizes = single
    ? "(max-width: 480px) 100vw, 448px"
    : imageSizes ?? "(max-width: 767px) 50vw, (max-width: 1023px) 33vw, 25vw"
  const images = [product.image_url || "/placeholder.svg"]
  // Inside a product carousel, horizontal gestures belong to the whole row.
  if (!recommendation && product.lifestyle_image_url) images.push(product.lifestyle_image_url)

  function move(step: number) {
    const el = track.current
    if (!el) return
    setPreview(false)
    const next = (current + step + images.length) % images.length
    el.scrollTo({ left: next * el.clientWidth, behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth" })
  }

  return (
    <div
      className={cn("relative w-full overflow-hidden bg-(--surface-warm)", catalog ? "aspect-square" : "aspect-4/5")}
      onPointerEnter={event => {
        if (product.video_url && event.pointerType === "mouse" && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) setPreview(true)
      }}
      onPointerLeave={() => setPreview(false)}
    >
      <div
        ref={track}
        className={cn("flex size-full", images.length > 1 && "snap-x snap-mandatory overflow-x-auto overscroll-x-contain scrollbar-none [&::-webkit-scrollbar]:hidden")}
        onScroll={({ currentTarget }) => setCurrent(Math.round(currentTarget.scrollLeft / currentTarget.clientWidth))}
      >
        {images.map((url, i) => (
          <Link
            key={i}
            href={`/producto/${product.slug}`}
            tabIndex={i === current ? 0 : -1}
            className={cn("relative block size-full shrink-0 overflow-hidden focus-visible:outline-2 focus-visible:-outline-offset-4", images.length > 1 && "snap-center")}
          >
            <Image
              src={optimizeCloudinaryUrl(url, catalog ? "1:1" : "4:5")}
              alt={i ? `${product.name} en uso` : product.image_alt || `Joya Nezus: ${product.name}`}
              loading={!i && index != null && index < 4 ? "eager" : "lazy"}
              fill
              className={cn("object-cover", (!catalog || recommendation) && "store-product-image")}
              style={!i && product.image_position ? { objectPosition: product.image_position } : undefined}
              sizes={sizes}
            />
            {!i && preview && product.video_url && (
              <video src={product.video_url} muted autoPlay loop playsInline preload="none"
                className="pointer-events-none absolute inset-0 size-full object-cover motion-safe:animate-in motion-safe:fade-in motion-safe:duration-300" />
            )}
          </Link>
        ))}
      </div>

      {images.length > 1 && (
        <>
          {([-1, 1] as const).map(step => {
            const Arrow = step < 0 ? ChevronLeft : ChevronRight
            return (
              <button
                key={step}
                type="button"
                onClick={() => move(step)}
                aria-label={step < 0 ? "Imagen anterior" : "Imagen siguiente"}
                className={cn("absolute top-1/2 hidden size-11 -translate-y-1/2 place-items-center text-black opacity-0 transition-opacity group-hover/card:opacity-100 focus-visible:opacity-100 md:grid md:pointer-coarse:opacity-100", step < 0 ? "left-0" : "right-0")}
              >
                <Arrow className="size-7 drop-shadow-[0_0_2px_white]" strokeWidth={1} />
              </button>
            )
          })}
          <div aria-hidden className="absolute inset-x-0 bottom-0 h-[2px] bg-white/75 transition-opacity md:opacity-0 md:group-hover/card:opacity-100 md:group-focus-within/card:opacity-100 md:pointer-coarse:opacity-100">
            <div className="h-full bg-black/75 motion-safe:transition-transform"
              style={{ width: `${100 / images.length}%`, transform: `translateX(${current * 100}%)` }} />
          </div>
        </>
      )}
      <div className="absolute right-0 top-0 lg:right-4 lg:top-4">
        <CardFavorite product={product} />
      </div>
      {badge && <span className="pointer-events-none absolute left-3 top-3 bg-white/95 px-2 py-1 text-[11px] tracking-[0.025em] lg:left-6 lg:top-6">{badge}</span>}
    </div>
  )
}

export default function ProductCard({ product, index, single, catalog, alternatives = [], badge, imageSizes, recommendation }: ProductCardProps) {
  const { available, remaining, label, addToCart, lastAdded } = useCardPurchase(product)
  const quickTrigger = useRef<HTMLButtonElement>(null)
  const purchaseOrigin = useRef<HTMLButtonElement | null>(null)

  // The bag confirmation replaces the dialog, so its own trigger is gone on close.
  useEffect(() => {
    if (lastAdded || !purchaseOrigin.current) return
    const origin = purchaseOrigin.current
    purchaseOrigin.current = null
    const target = origin.disabled ? quickTrigger.current : origin
    target?.focus({ preventScroll: true })
  }, [lastAdded])

  function purchase(piece: Product, quantity: number, origin = quickTrigger.current) {
    purchaseOrigin.current = origin
    addToCart(piece, quantity)
  }
  const grouped = alternatives.length > 0
  const href = `/producto/${product.slug}`
  const caption = product.short_description || product.description
  const actionClass = "inline-flex min-h-11 items-center text-left text-[11px] underline underline-offset-4 transition-colors hover:text-black/65 disabled:text-black/60 md:rounded-full md:border-y-[6px] md:border-transparent md:bg-white/95 md:bg-clip-padding md:px-4 md:text-xs md:no-underline md:hover:bg-white"

  return (
    <div className={cn("product-card-gsap group/card relative flex h-full min-w-0 flex-col font-sans text-black", catalog && "bg-white")}>
      <div className="relative">
        <CardGallery product={product} index={index} single={single} catalog={catalog} imageSizes={imageSizes} recommendation={recommendation} badge={badge || (!available ? "Agotado" : undefined)} />
        <div className={cn("flex h-[52px] items-center justify-between pl-[13px] pr-1 max-[360px]:pl-2 max-[360px]:pr-0 md:absolute md:inset-x-3 md:bottom-2 md:h-11 md:p-0 lg:inset-x-6 lg:bottom-3",
          recommendation && "h-11 pl-2 pr-0 md:inset-x-2 lg:inset-x-3",
          !grouped && "md:pointer-events-none md:opacity-0 md:transition-opacity md:group-hover/card:pointer-events-auto md:group-hover/card:opacity-100 md:group-focus-within/card:pointer-events-auto md:group-focus-within/card:opacity-100 md:pointer-coarse:pointer-events-auto md:pointer-coarse:opacity-100")}>
          {!grouped && available && (product.has_variants
            ? <Link className={actionClass} href={href}>{label}</Link>
            : <button className={actionClass} type="button" disabled={!remaining} aria-label={label}
                onClick={event => purchase(product, 1, event.currentTarget)}>
                {remaining ? <span>Añadir<span className="max-[360px]:hidden"> a la bolsa</span></span> : label}
              </button>
          )}
          <QuickViewModal product={product} alternatives={alternatives} onPurchase={purchase}>
            <button
              ref={quickTrigger}
              type="button"
              className={cn("flex min-h-11 items-center justify-between focus-visible:outline-2", grouped ? "w-full" : "ml-auto")}
              aria-label={`Vista rápida de ${product.name}${grouped ? ", elegir referencia" : ""}`}
              title="Vista rápida"
            >
              {grouped && <span className="rounded-full border border-black/10 bg-white/95 px-2 py-1 text-[10px] tracking-[0.025em] max-[360px]:px-1 md:text-[11px]">{alternatives.length + 1} referencias</span>}
              <span className={cn("grid size-11 shrink-0 place-items-center rounded-full border-[5px] border-transparent bg-white/95 bg-clip-padding hover:bg-white",
                grouped && "transition-opacity md:opacity-0 md:group-hover/card:opacity-100 md:group-focus-within/card:opacity-100 md:pointer-coarse:opacity-100")}>
                <Eye className="size-5" strokeWidth={1.35} aria-hidden />
              </span>
            </button>
          </QuickViewModal>
        </div>
      </div>
      <Link href={href} className={cn("flex min-w-0 flex-1 flex-col pt-2",
        recommendation ? "px-2 pb-5 text-center md:min-h-[88px] md:pt-4" : "px-[13px] pb-4 md:px-[10.8%] md:pb-4 md:pt-8")}>
        <div className={recommendation ? "flex min-h-8 flex-1 items-center justify-center" : "min-h-[32px] md:min-h-10"}>
          <h3 title={product.name} className={cn("font-sans text-xs leading-[1.2] tracking-[0.025em]",
            recommendation ? "line-clamp-2 text-balance font-semibold leading-[1.3]" : "font-normal md:text-[15px] md:leading-[1.4]",
            !recommendation && (caption ? "truncate" : "line-clamp-2"))}>
            {product.name}
          </h3>
          {!recommendation && caption && <p className="mt-[5px] truncate text-[10px] leading-[1.2] tracking-[0.025em] text-black/80 md:text-[11px]">{caption}</p>}
        </div>
        <div className={recommendation ? "pt-2 [&>div]:justify-center [&_span]:text-sm" : "mt-auto pt-5 md:pt-6"}>
          <CardPrice product={product} />
        </div>
      </Link>
    </div>
  )
}

