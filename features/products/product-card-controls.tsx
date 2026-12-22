"use client"

import { useState } from "react"
import { Heart } from "lucide-react"
import { useCart } from "@/lib/cart-context"
import { maxQuantityFor } from "@/lib/cart-utils"
import type { Product } from "@/lib/types"
import { cn, formatPrice } from "@/lib/utils"
import { cartLineKey } from "@/lib/variants"
import { useWishlist } from "@/lib/wishlist-context"

export function useCardPurchase(product: Product) {
  const { items, addToCart, lastAdded } = useCart()
  const inBag = items.find(item => cartLineKey(item) === product.id)?.quantity ?? 0
  const remaining = Math.max(0, maxQuantityFor(product) - inBag)
  const available = product.has_variants ? product.in_stock : maxQuantityFor(product) > 0
  const label = !available ? "Agotado" : product.has_variants ? "Elegir opción"
    : remaining ? "Añadir a la bolsa" : "Máximo en bolsa"

  return { available, remaining, label, addToCart, lastAdded }
}

export function CardPrice({ product, large = false }: { product: Product; large?: boolean }) {
  return (
    <div className="flex flex-wrap items-baseline gap-x-2 gap-y-1 tracking-normal">
      <span className={cn("font-serif font-medium leading-none", large ? "text-xl" : "text-sm md:text-lg")}>
        {formatPrice(product.price)}
      </span>
      {product.compare_at_price != null && product.compare_at_price > product.price && (
        <s className={cn("font-sans text-black/65", large ? "text-sm" : "text-[10px] md:text-xs")}>
          <span className="sr-only">Antes </span>{formatPrice(product.compare_at_price)}
        </s>
      )}
    </div>
  )
}

const heartStyle = "col-start-1 row-start-1 size-4 lg:size-[18px] max-lg:motion-safe:transition-opacity max-lg:motion-safe:duration-200 max-lg:motion-safe:ease-[ease]"

export function CardFavorite({ product }: { product: Product }) {
  const { isInWishlist, addToWishlist, removeFromWishlist, loading } = useWishlist()
  const saved = isInWishlist(product.id)
  const [pending, setPending] = useState(false)
  const [message, setMessage] = useState("")

  async function toggleFavorite() {
    if (pending || loading) return
    setPending(true)
    setMessage("")
    try {
      const success = saved ? await removeFromWishlist(product.id) : await addToWishlist(product)
      if (success) {
        setMessage(`${product.name}: ${saved ? "Quitado de favoritos" : "Guardado en favoritos"}`)
      }
    } finally {
      setPending(false)
    }
  }

  return (
    <>
      <button
        type="button"
        onClick={toggleFavorite}
        aria-pressed={saved}
        aria-disabled={pending || loading}
        aria-label={saved ? "Quitar de favoritos" : "Añadir a favoritos"}
        className="grid size-11 place-items-center rounded-full text-black focus-visible:outline-2 focus-visible:-outline-offset-4"
      >
        <span aria-hidden className="grid size-[37px] place-items-center rounded-full bg-[#f9f8f2]/50 lg:size-[42px] lg:bg-white/80">
          <Heart strokeWidth={1.35} className={cn(heartStyle, saved && "opacity-0")} />
          <Heart strokeWidth={1.35} className={cn(heartStyle, "fill-current text-favorite", !saved && "opacity-0")} />
        </span>
      </button>
      <span className="sr-only" role="status">{message}</span>
    </>
  )
}
