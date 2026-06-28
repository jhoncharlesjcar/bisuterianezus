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
        className="group flex flex-col h-full bg-white transition-all duration-700 shadow-sm border border-black/5"
      >
        <div className="relative overflow-hidden bg-transparent w-full h-full aspect-2/3">
          <Link href={`/producto/${product.slug}`} className="block absolute inset-0 z-0">
            <Image
              src={optimizeCloudinaryUrl(product.image_url, "2:3") || "/placeholder.svg"}
              alt={`Joya Nezus: ${product.name}`}
              fill
              className="object-cover transition-opacity duration-1000 ease-in-out group-hover:opacity-0"
              style={product.image_position ? { objectPosition: product.image_position } : undefined}
              sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
            />

            {/* P03: Lifestyle image loaded lazily — only visible on hover */}
            {product.lifestyle_image_url && (
              <Image
                src={optimizeCloudinaryUrl(product.lifestyle_image_url, "2:3")}
                alt={`${product.name} lifestyle`}
                fill
                loading="lazy"
                className="object-cover absolute inset-0 opacity-0 group-hover:opacity-100 transition-[opacity,transform] duration-[1200ms,1500ms] ease-out group-hover:scale-105"
                sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
              />
            )}
            {!product.lifestyle_image_url && (
              <div className="absolute inset-0 bg-black/5 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
            )}
          </Link>

          {/* Quick Actions overlay */}
          <div className="absolute top-4 right-4 flex flex-col gap-3 z-30 translate-x-0 opacity-100 md:translate-x-12 md:opacity-0 md:group-hover:translate-x-0 md:group-hover:opacity-100 transition-all duration-500">
            {/* U04: focus-visible ring for keyboard accessibility */}
            <button
              onClick={handleWishlist}
              className="w-11 h-11 md:w-10 md:h-10 bg-white/90 backdrop-blur-sm rounded-full flex items-center justify-center transition-colors shadow-sm text-black md:hover:bg-black md:hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-black focus-visible:ring-offset-1"
              aria-label="Añadir a favoritos"
            >
              <Heart className={cn("h-3.5 w-3.5 md:h-4 md:w-4", inWishlist && "fill-current text-red-500")} />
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

          {/* Content Overlaid at Bottom */}
          <div className="absolute bottom-0 left-0 right-0 z-20 flex flex-col justify-end">
            {/* Gradient background for text readability */}
            <div className="absolute inset-0 bg-linear-to-t from-black/80 via-black/40 to-transparent pointer-events-none" />
            
            <div className="relative w-full flex flex-col transition-transform duration-500 ease-out translate-y-0 md:translate-y-[50px] md:group-hover:translate-y-0">
              <div className="p-5 md:p-6 w-full text-left">
                <Link href={`/producto/${product.slug}`} className="block">
                  <h3 className="font-sans text-sm md:text-base font-bold text-white mb-1 transition-colors drop-shadow-md">
                    {product.name}
                  </h3>
                  {product.short_description && (
                    <p className="text-[11px] md:text-xs text-white/80 font-light mb-2 line-clamp-1 drop-shadow-sm">
                      {product.short_description}
                    </p>
                  )}
                  <div className="flex items-center gap-2">
                    <span className="text-xs md:text-sm font-medium tracking-widest text-white drop-shadow-md">
                      {formatPrice(product.price)}
                    </span>
                    {product.compare_at_price && product.compare_at_price > product.price && (
                      <span className="text-[10px] md:text-xs text-white/60 line-through">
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
        </div>

        {/* Mobile Only: Always visible Add to Cart (Edge-to-edge inside white card) */}
        {product.in_stock && (
          <button
            className="md:hidden bg-[#FFDEE3] hover:bg-[#FFC4CC] w-full text-[10px] tracking-[0.2em] uppercase border border-black text-black transition-all duration-300 h-10 flex items-center justify-center font-bold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-black focus-visible:ring-inset"
            onClick={handleAddToCart}
            disabled={isAdding}
          >
            {isAdding ? "AÑADIDO" : "AÑADIR A LA BOLSA"}
          </button>
        )}
      </motion.div>

      <QuickViewModal
        product={product}
        open={showQuickView}
        onClose={() => setShowQuickView(false)}
      />
    </>
  )
}

