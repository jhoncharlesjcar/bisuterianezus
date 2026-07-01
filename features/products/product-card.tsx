"use client"

import { useState, useRef, useEffect } from "react"
import Image from "next/image"
import Link from "next/link"
import { motion, AnimatePresence } from "framer-motion"
import type { Product } from "@/lib/types"
import { Button } from "@/components/ui/button"
import { formatPrice, optimizeCloudinaryUrl } from "@/lib/utils"
import { ShoppingCart, Check, Heart, Eye } from "lucide-react"
import { useCart } from "@/lib/cart-context"
import { useAuth } from "@/lib/auth-context"
import { useWishlist } from "@/lib/wishlist-context"
import { useToast } from "@/hooks/use-toast"
import { QuickViewModal } from "@/features/products/quick-view-modal"
import { cn } from "@/lib/utils"

interface ProductCardProps {
  product: Product
  index?: number
}

export default function ProductCard({ product, index = 0 }: ProductCardProps) {
  const { addToCart } = useCart()
  const { user } = useAuth()
  const { isInWishlist, addToWishlist, removeFromWishlist } = useWishlist()
  const { toast } = useToast()
  const [isAdding, setIsAdding] = useState(false)
  const [showQuickView, setShowQuickView] = useState(false)

  const inWishlist = isInWishlist(product.id)

  const timerRef = useRef<ReturnType<typeof setTimeout>>(undefined)

  // C05: Cleanup timeout on unmount to prevent memory leaks
  useEffect(() => () => { clearTimeout(timerRef.current) }, [])

  const handleAddToCart = (e: React.MouseEvent) => {
    e.preventDefault()
    e.stopPropagation()
    setIsAdding(true)
    addToCart(product)

    toast({
      title: "Agregado",
      description: `${product.name} en tu bolsa.`,
      duration: 2000,
    })

    timerRef.current = setTimeout(() => setIsAdding(false), 1500)
  }

  const handleWishlist = async (e: React.MouseEvent) => {
    e.preventDefault()
    e.stopPropagation()

    if (!user) {
      toast({
        title: "Ingresa a tu cuenta",
        description: "Inicia sesión para guardar favoritos.",
        variant: "destructive",
      })
      return
    }

    if (inWishlist) {
      await removeFromWishlist(product.id)
    } else {
      await addToWishlist(product)
    }
  }

  const handleQuickView = (e: React.MouseEvent) => {
    e.preventDefault()
    e.stopPropagation()
    setShowQuickView(true)
  }

  return (
    <>
      <motion.div
        initial={{ opacity: 0, y: 30, scale: 0.97 }}
        whileInView={{ opacity: 1, y: 0, scale: 1 }}
        viewport={{ once: true, margin: "-50px" }}
        transition={{ duration: 0.7, delay: index * 0.08, ease: [0.25, 0.4, 0, 1] }}
        whileHover={{ y: -6, transition: { duration: 0.35, ease: [0.23, 1, 0.32, 1] } }}
        className="group flex flex-col h-full bg-white transition-all duration-700 shadow-none md:shadow-sm border border-black/10 md:border-black/5 rounded-none"
      >
        <div className="relative overflow-hidden bg-transparent w-full h-full aspect-4/5">
          <div className="absolute inset-0 z-0">
            {/* Mobile Carousel / Desktop Overlap */}
            <div className="flex w-full h-full overflow-x-auto snap-x snap-mandatory [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none] md:block md:overflow-visible">
              
              {/* Product Image */}
              <Link href={`/producto/${product.slug}`} className="relative block w-full h-full shrink-0 snap-center">
                <Image
                  src={optimizeCloudinaryUrl(product.image_url, "4:5") || "/placeholder.svg"}
                  alt={`Joya Nezus: ${product.name}`}
                  fill
                  className="object-cover object-[50%_90%] transition-opacity duration-1000 ease-in-out md:group-hover:opacity-0"
                  style={product.image_position ? { objectPosition: product.image_position } : undefined}
                  sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                />
              </Link>

              {/* Lifestyle Image */}
              {product.lifestyle_image_url ? (
                <Link href={`/producto/${product.slug}`} className="relative block w-full h-full shrink-0 snap-center md:absolute md:inset-0 md:opacity-0 md:group-hover:opacity-100 transition-[opacity,transform] duration-[1200ms,1500ms] ease-out md:group-hover:scale-105">
                  <Image
                    src={optimizeCloudinaryUrl(product.lifestyle_image_url, "4:5")}
                    alt={`${product.name} lifestyle`}
                    fill
                    loading="lazy"
                    className="object-cover object-[50%_90%]"
                    sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                  />
                </Link>
              ) : (
                <div className="hidden md:block absolute inset-0 bg-black/5 opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none" />
              )}
            </div>
          </div>

          {/* Quick Actions overlay */}
          <div className="absolute top-2 right-2 md:top-4 md:right-4 flex flex-col gap-3 z-30 translate-x-0 opacity-100 md:translate-x-12 md:opacity-0 md:group-hover:translate-x-0 md:group-hover:opacity-100 transition-all duration-500">
            {/* U04: focus-visible ring for keyboard accessibility */}
            <button
              onClick={handleWishlist}
              className="w-10 h-10 md:w-10 md:h-10 bg-transparent md:bg-white/90 backdrop-blur-none md:backdrop-blur-sm rounded-full flex items-center justify-center transition-colors shadow-none md:shadow-sm text-black md:hover:bg-black md:hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-black focus-visible:ring-offset-1"
              aria-label="Añadir a favoritos"
            >
              <Heart className={cn("h-4 w-4 md:h-4 md:w-4", inWishlist && "fill-current text-red-500")} strokeWidth={inWishlist ? 2 : 1.5} />
            </button>
            <button
              onClick={handleQuickView}
              className="hidden md:flex w-11 h-11 md:w-10 md:h-10 bg-white/90 backdrop-blur-sm rounded-full items-center justify-center transition-colors shadow-sm text-black md:hover:bg-black md:hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-black focus-visible:ring-offset-1"
              aria-label="Vista rápida"
            >
              <Eye className="h-3.5 w-3.5 md:h-4 md:w-4" />
            </button>
          </div>

          {!product.in_stock && (
            <div className="absolute top-4 left-4 z-20">
              <span className="bg-black/80 backdrop-blur-sm text-white px-3 py-1 text-[10px] font-medium tracking-widest uppercase rounded-sm">
                Agotado
              </span>
            </div>
          )}

        </div>

        {/* Content Overlaid at Bottom on Desktop, Below Image on Mobile */}
        <div className="relative md:absolute md:bottom-0 md:left-0 md:right-0 z-20 flex flex-col justify-end flex-1 md:flex-none">
          {/* Gradient background for text readability - Desktop Only */}
          <div className="hidden md:block absolute inset-0 bg-linear-to-t from-black/80 via-black/40 to-transparent pointer-events-none opacity-0 md:group-hover:opacity-100 transition-opacity duration-500" />

          <div className="relative w-full flex flex-col transition-transform duration-500 ease-out translate-y-0 md:translate-y-[50px] md:group-hover:translate-y-0">
            <div className="px-4 py-4 md:p-6 w-full text-left bg-white md:bg-transparent flex-1">
              <Link href={`/producto/${product.slug}`} className="block">
                <h3 className="text-xs md:text-base font-bold text-black md:!text-white mb-0.5 md:mb-1 transition-colors drop-shadow-none md:drop-shadow-md">
                  {product.name}
                </h3>
                {product.short_description && (
                  <p className="text-[10px] md:text-xs text-black/60 md:!text-white/80 font-normal md:font-light mb-1 md:mb-2 line-clamp-1 drop-shadow-none md:drop-shadow-sm">
                    {product.short_description}
                  </p>
                )}
                <div className="flex items-center gap-2">
                  <span className="text-[11px] md:text-sm font-medium tracking-widest text-black md:!text-white drop-shadow-none md:drop-shadow-md">
                    {formatPrice(product.price)}
                  </span>
                  {product.compare_at_price && product.compare_at_price > product.price && (
                    <span className="text-[10px] md:text-xs text-black/40 md:!text-white/60 line-through">
                      {formatPrice(product.compare_at_price)}
                    </span>
                  )}
                </div>
              </Link>
            </div>

              {/* Desktop Add to Cart */}
              {product.in_stock && (
                <div className="w-full hidden md:block h-[50px]">
                  <button
                    className="bg-[#FFDEE3] hover:bg-[#FFC4CC] w-full h-full border border-black text-black text-xs font-medium tracking-widest uppercase active:opacity-80 transition-all duration-700 flex items-center justify-center gap-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-black focus-visible:ring-inset"
                    onClick={handleAddToCart}
                    disabled={isAdding}
                  >
                    {isAdding ? "AÑADIDO" : "AÑADIR A LA BOLSA"}
                  </button>
                </div>
              )}
            </div>
          </div>
        {/* Mobile Add to Cart removed to match clean grid layout */}
      </motion.div>

      <QuickViewModal
        product={product}
        open={showQuickView}
        onClose={() => setShowQuickView(false)}
      />
    </>
  )
}

