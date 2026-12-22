"use client"

import { useState, type ReactElement } from "react"
import Image from "next/image"
import Link from "next/link"
import * as Dialog from "@radix-ui/react-dialog"
import { Minus, Plus, X } from "lucide-react"
import type { Product } from "@/lib/types"
import { productReference } from "@/lib/product-presentation"
import { cn, optimizeCloudinaryUrl } from "@/lib/utils"
import { CardFavorite, CardPrice, useCardPurchase } from "./product-card-controls"

interface QuickViewProps {
  product: Product
  alternatives: Product[]
  onPurchase: (piece: Product, quantity: number) => void
}

export function QuickViewModal({ product, alternatives, onPurchase, children }: QuickViewProps & { children: ReactElement }) {
  return (
    <Dialog.Root>
      <Dialog.Trigger asChild>{children}</Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-[80] bg-black/40 store-overlay" />
        <Dialog.Content
          className="fixed inset-x-0 bottom-0 z-[81] mx-auto max-h-[96dvh] w-full max-w-[540px] overflow-hidden bg-white font-sans tracking-[0.025rem] text-black outline-none store-preview md:bottom-auto md:top-1/2 md:max-h-[92dvh] md:w-[94%] md:max-w-[920px] md:-translate-y-1/2"
        >
          <Dialog.Close aria-label="Cerrar vista rápida" className="absolute right-1 top-1 z-10 grid size-11 place-items-center rounded-full border-4 border-transparent bg-white/95 bg-clip-padding md:right-3 md:top-3">
            <X className="size-6" strokeWidth={1.1} />
          </Dialog.Close>
          <QuickViewBody product={product} alternatives={alternatives} onPurchase={onPurchase} />
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  )
}

// The portal mounts this state on demand. Reopening starts at the original piece.
function QuickViewBody({ product, alternatives, onPurchase }: QuickViewProps) {
  const [piece, setPiece] = useState(product)
  const [quantity, setQuantity] = useState(1)
  const { available, remaining, label } = useCardPurchase(piece)
  const href = `/producto/${piece.slug}`
  const amount = Math.min(quantity, remaining)
  const actionClass = "flex min-h-12 w-full items-center justify-center border border-black bg-black px-4 text-center text-sm font-semibold tracking-[0.025rem] text-white transition-colors hover:bg-transparent hover:text-black disabled:pointer-events-none disabled:opacity-50"

  return (
    <div className="max-h-[96dvh] overflow-y-auto overscroll-contain md:grid md:max-h-[92dvh] md:grid-cols-[1.15fr_1fr] md:gap-[5px] md:bg-[#eeece5]">
      <QuickGallery key={piece.id} product={piece} />
      <div className="flex min-w-0 flex-col justify-center bg-white px-[14px] pt-5 md:px-8 md:pt-14 lg:px-10">
        <Dialog.Title className="font-sans text-base font-semibold leading-[1.4] tracking-[0.025rem]">{piece.name}</Dialog.Title>
        <Dialog.Description className="line-clamp-2 text-[14px] leading-[1.4] md:line-clamp-4 md:text-base">
          {piece.short_description || piece.description || piece.category?.name || `Vista rápida de ${piece.name}`}
        </Dialog.Description>
        <div className="my-5 md:my-6">
          <CardPrice product={piece} large />
        </div>

        {alternatives.length > 0 && (
          <fieldset className="border-t border-black/15 pb-2">
            <legend className="float-left w-full pt-3 text-[13px] font-semibold">Elegir referencia</legend>
            <div className="flex clear-both flex-wrap gap-x-5">
              {[product, ...alternatives].map(option => (
                <button
                  type="button"
                  key={option.id}
                  aria-pressed={piece.id === option.id}
                  className="min-h-11 max-w-full wrap-anywhere border-b border-transparent text-[13px] text-black/70 aria-pressed:border-black aria-pressed:text-black"
                  onClick={() => { setPiece(option); setQuantity(1) }}
                >
                  {productReference(option)}{!option.in_stock && " · Agotada"}
                </button>
              ))}
            </div>
          </fieldset>
        )}

        <div className="flex min-h-14 flex-wrap items-center justify-between gap-2 border-t border-black/15 py-2 text-[13px]">
          <span aria-live="polite">
            {!available ? "Agotado" : piece.has_variants || piece.stock_quantity == null ? "Disponible" : `Disponible (${piece.stock_quantity})`}
          </span>
          {!piece.has_variants && remaining > 0 && (
            <div className="flex items-center border border-black/20">
              <button type="button" className="grid size-11 place-items-center disabled:opacity-30" aria-label="Reducir cantidad"
                onClick={() => setQuantity(amount - 1)} disabled={amount <= 1}>
                <Minus className="size-4" strokeWidth={1.2} />
              </button>
              <output className="min-w-6 text-center tabular-nums" aria-label="Cantidad">{amount}</output>
              <button type="button" className="grid size-11 place-items-center disabled:opacity-30" aria-label="Aumentar cantidad"
                onClick={() => setQuantity(amount + 1)} disabled={amount >= remaining}>
                <Plus className="size-4" strokeWidth={1.2} />
              </button>
            </div>
          )}
        </div>

        <div className="bg-white pb-[max(8px,env(safe-area-inset-bottom))] pt-3 md:pb-6">
          {piece.has_variants && available ? (
            <Dialog.Close asChild><Link href={href} className={actionClass}>{label}</Link></Dialog.Close>
          ) : (
            <Dialog.Close asChild>
              <button type="button" className={actionClass} disabled={!amount || !available}
                onClick={() => onPurchase(piece, amount)}>{label}</button>
            </Dialog.Close>
          )}
          <Dialog.Close asChild>
            <Link href={href} className="mt-1 flex min-h-11 items-center justify-center text-[13px] underline underline-offset-[5px] hover:text-black/65">
              Detalles completos
            </Link>
          </Dialog.Close>
        </div>
      </div>
    </div>
  )
}

function QuickGallery({ product }: { product: Product }) {
  const [current, setCurrent] = useState(0)
  const images = [product.image_url || "/placeholder.svg"]
  if (product.lifestyle_image_url) images.push(product.lifestyle_image_url)

  return (
    <div className="relative flex flex-col justify-center bg-white">
      <div className="relative mx-auto aspect-square w-full max-w-[44dvh] overflow-hidden bg-(--surface-warm) md:max-w-none">
        <Image
          src={optimizeCloudinaryUrl(images[current], "1:1")}
          alt={current ? `${product.name} en uso` : product.image_alt || product.name}
          fill
          loading="eager"
          className="object-cover"
          style={!current && product.image_position ? { objectPosition: product.image_position } : undefined}
          sizes="(max-width: 540px) 100vw, 510px"
        />
        {product.compare_at_price != null && product.compare_at_price > product.price && (
          <span className="absolute bottom-4 left-4 bg-white/95 px-2 py-1 text-xs">
            −{Math.round((1 - product.price / product.compare_at_price) * 100)}%
          </span>
        )}
      </div>
      <div className="absolute left-1 top-1 md:left-auto md:right-4 md:top-4">
        <CardFavorite product={product} />
      </div>
      {images.length > 1 && (
        <div className="flex justify-center md:gap-2 md:py-3">
          {images.map((url, i) => (
            <button type="button" key={i} aria-label={i ? "Ver pieza en uso" : "Ver pieza"} aria-pressed={current === i}
              onClick={() => setCurrent(i)}
              className="relative grid size-11 place-items-center transition-colors md:size-14 md:border-b md:border-transparent md:hover:border-black/50 md:aria-pressed:border-black">
              <span className={cn("size-2.5 rounded-full border border-black md:hidden", current === i && "bg-black")} />
              <Image src={optimizeCloudinaryUrl(url, "1:1")} alt="" fill sizes="56px" className="hidden object-cover pb-1 md:block" />
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
