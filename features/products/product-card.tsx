"use client"

import { useState, useRef, useEffect } from "react"
import Image from "next/image"
import Link from "next/link"
import { AnimatePresence, motion } from "framer-motion"
import type { Product } from "@/lib/types"
import { Button } from "@/components/ui/button"
import { formatPrice, optimizeCloudinaryUrl } from "@/lib/utils"
import { ShoppingCart, Check, Heart, Eye, ChevronLeft, ChevronRight } from "lucide-react"
import { useCart } from "@/lib/cart-context"
import { useAuth } from "@/lib/auth-context"
import { useWishlist } from "@/lib/wishlist-context"
import { useToast } from "@/hooks/use-toast"
import { QuickViewModal } from "@/features/products/quick-view-modal"
import { useRouter } from "next/navigation"
import { cn } from "@/lib/utils"

interface ProductCardProps {
  product: Product
  index?: number
  badge?: string
  customButtonText?: string
  onCustomClick?: (e: React.MouseEvent) => void
}

export default function ProductCard({
  product,
  index = 0,
  badge,
  customButtonText,
  onCustomClick,
}: ProductCardProps) {
  const { addToCart } = useCart()
  const { user } = useAuth()
  const { isInWishlist, addToWishlist, removeFromWishlist } = useWishlist()
  const { toast } = useToast()
  const [isAdding, setIsAdding] = useState(false)
  const [showQuickView, setShowQuickView] = useState(false)
  const [currentImageIndex, setCurrentImageIndex] = useState(0)
  const [isHovering, setIsHovering] = useState(false)
  const videoRef = useRef<HTMLVideoElement>(null)

  const images = [
    product.image_url || "/placeholder.svg",
    ...(product.lifestyle_image_url ? [product.lifestyle_image_url] : [])
  ]

  const handlePrevImage = (e: React.MouseEvent) => {
    e.preventDefault()
    e.stopPropagation()
    setCurrentImageIndex((prev) => (prev - 1 + images.length) % images.length)
  }

  const handleNextImage = (e: React.MouseEvent) => {
    e.preventDefault()
    e.stopPropagation()
    setCurrentImageIndex((prev) => (prev + 1) % images.length)
  }

  const inWishlist = isInWishlist(product.id)
  const router = useRouter()

  const timerRef = useRef<ReturnType<typeof setTimeout>>(undefined)

  // C05: Cleanup timeout on unmount to prevent memory leaks
  useEffect(() => () => { clearTimeout(timerRef.current) }, [])

  const handleAddToCart = (e: React.MouseEvent) => {
    e.preventDefault()
    e.stopPropagation()
    // Pieces with options (largo, talla…) are chosen on their page
    if (product.has_variants) {
      router.push(`/producto/${product.slug}`)
      return
    }
    setIsAdding(true)
    addToCart(product) // confirmed by the mini-bag

    timerRef.current = setTimeout(() => setIsAdding(false), 2450)
  }

  const handleWishlist = async (e: React.MouseEvent) => {
    e.preventDefault()
    e.stopPropagation()

    // Guests keep favorites in this browser; they join the account when signing in
    if (inWishlist) {
      await removeFromWishlist(product.id)
    } else {
      await addToWishlist(product)
      toast({
        title: "Guardado en favoritos",
        description: user ? product.name : "Inicia sesión cuando quieras para verlos en todos tus dispositivos.",
      })
    }
  }

  const handleQuickView = (e: React.MouseEvent) => {
    e.preventDefault()
    e.stopPropagation()
    setShowQuickView(true)
  }

  return (
    <>
      <div
        className="relative group flex flex-col h-full bg-white transition-all duration-700 shadow-none border-0 rounded-none product-card-gsap"
      >
        <div className="relative overflow-hidden bg-transparent w-full h-full aspect-4/5">
          <div className="absolute inset-0 z-0">
            {/* Mobile/Tablet: Scroll snap carousel */}
            <div className="flex w-full h-full overflow-x-auto snap-x snap-mandatory [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] scrollbar-none md:hidden">
              {/* Product Image */}
              <Link href={`/producto/${product.slug}`} className="relative block w-full h-full shrink-0 snap-center">
                <Image
                  src={optimizeCloudinaryUrl(product.image_url, "4:5") || "/placeholder.svg"}
                  alt={product.image_alt || `Joya Nezus: ${product.name}`}
                  fill
                  className="object-cover object-center"
                  style={product.image_position ? { objectPosition: product.image_position } : undefined}
                  sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
                />
              </Link>

              {/* Lifestyle Image */}
              {product.lifestyle_image_url && (
                <Link href={`/producto/${product.slug}`} className="relative block w-full h-full shrink-0 snap-center">
                  <Image
                    src={optimizeCloudinaryUrl(product.lifestyle_image_url, "4:5")}
                    alt={`${product.name} lifestyle`}
                    fill
                    loading="lazy"
                    className="object-cover object-center"
                    sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
                  />
                </Link>
              )}
            </div>

            {/* Desktop: State-controlled single image with hover arrows */}
            <div
              className="hidden md:block relative w-full h-full group/image overflow-hidden"
              onMouseEnter={() => setIsHovering(true)}
              onMouseLeave={() => setIsHovering(false)}
            >
              <Link href={`/producto/${product.slug}`} className="relative block w-full h-full">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={currentImageIndex}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.35, ease: "easeInOut" }}
                    className="absolute inset-0 w-full h-full bg-(--surface-warm) overflow-hidden"
                  >
                    <Image
                      src={optimizeCloudinaryUrl(images[currentImageIndex], "4:5")}
                      alt={product.image_alt || `Joya Nezus: ${product.name}`}
                      fill
                      className="object-cover object-center transition-transform duration-[2s] ease-[cubic-bezier(0.25,0.4,0,1)] group-hover/image:scale-103"
                      style={product.image_position ? { objectPosition: product.image_position } : undefined}
                      sizes="(max-width: 1200px) 50vw, 33vw"
                    />
                  </motion.div>
                </AnimatePresence>

                {/* Micro-video hover overlay */}
                {product.video_url && (
                  <AnimatePresence>
                    {isHovering && (
                      <motion.div
                        key="hover-video"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.6, ease: "easeOut" }}
                        className="absolute inset-0 z-10 w-full h-full"
                      >
                        <video
                          ref={videoRef}
                          src={product.video_url}
                          muted
                          autoPlay
                          loop
                          playsInline
                          preload="none"
                          className="w-full h-full object-cover"
                        />
                      </motion.div>
                    )}
                  </AnimatePresence>
                )}
              </Link>

              {/* Desktop Carousel Arrows */}
              {images.length > 1 && (
                <>
                  <button
                    onClick={handlePrevImage}
                    className="absolute left-2 top-1/2 -translate-y-1/2 z-30 w-11 h-11 bg-white/20 backdrop-blur-md border border-white/30 text-black flex items-center justify-center rounded-none shadow-xs transition-all duration-300 opacity-0 group-hover/image:opacity-100 hover:bg-white/35 hover:border-white/50 focus-visible:outline-none"
                    aria-label="Imagen anterior"
                  >
                    <ChevronLeft className="h-5.5 w-5.5" strokeWidth={1.2} />
                  </button>
                  <button
                    onClick={handleNextImage}
                    className="absolute right-2 top-1/2 -translate-y-1/2 z-30 w-11 h-11 bg-white/20 backdrop-blur-md border border-white/30 text-black flex items-center justify-center rounded-none shadow-xs transition-all duration-300 opacity-0 group-hover/image:opacity-100 hover:bg-white/35 hover:border-white/50 focus-visible:outline-none"
                    aria-label="Imagen siguiente"
                  >
                    <ChevronRight className="h-5.5 w-5.5" strokeWidth={1.2} />
                  </button>
                </>
              )}
            </div>
          </div>

          {/* Quick Actions overlay */}
          <div className="absolute top-2 right-2 md:top-4 md:right-4 flex flex-col gap-3 z-30 opacity-100 md:opacity-0 md:group-hover:opacity-100 focus-within:opacity-100 transition-opacity duration-700">
            {/* U04: focus-visible ring for keyboard accessibility */}
            <button
              onClick={handleWishlist}
              className="w-11 h-11 md:w-10 md:h-10 bg-transparent md:bg-white/90 backdrop-blur-none md:backdrop-blur-sm rounded-full flex items-center justify-center transition-colors shadow-none md:shadow-sm text-black md:hover:bg-black md:hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-black focus-visible:ring-offset-1"
              aria-label="Añadir a favoritos"
            >
              <Heart className={cn("h-4 w-4 md:h-4 md:w-4", inWishlist && "fill-favorite text-favorite")} strokeWidth={inWishlist ? 2 : 1.5} />
            </button>
            <button
              onClick={handleQuickView}
              className="hidden md:flex w-11 h-11 md:w-10 md:h-10 bg-white/90 backdrop-blur-sm rounded-full items-center justify-center transition-colors shadow-sm text-black md:hover:bg-black md:hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-black focus-visible:ring-offset-1"
              aria-label="Vista rápida"
            >
              <Eye className="h-3.5 w-3.5 md:h-4 md:w-4" />
            </button>
          </div>

          {badge ? (
            <div className="absolute top-4 left-4 z-20">
              <span className="bg-black text-white px-3 py-1 text-[10px] font-bold tracking-[0.2em] uppercase rounded-none shadow-sm">
                {badge}
              </span>
            </div>
          ) : !product.in_stock && (
            <div className="absolute top-4 left-4 z-20">
              <span className="bg-black/80 backdrop-blur-sm text-white px-3 py-1 text-[10px] font-medium tracking-widest uppercase rounded-sm">
                Agotado
              </span>
            </div>
          )}

        </div>

        <div className="relative flex flex-col justify-end flex-1 bg-white">
          <div className="p-3 md:p-5 lg:p-6 w-full text-left flex-1 flex flex-col justify-between">
            <Link href={`/producto/${product.slug}`} className="block flex-1">
              <h3 className="text-xs md:text-base font-bold text-black mb-0.5 md:mb-1 transition-colors">
                {product.name}
              </h3>
              {product.short_description && (
                <p className="text-[10px] md:text-xs text-black/60 font-normal md:font-light mb-1 md:mb-2 line-clamp-1">
                  {product.short_description}
                </p>
              )}
              <div className="flex items-center gap-2">
                <span className="text-[11px] md:text-sm font-medium tracking-widest text-black">
                  {formatPrice(product.price)}
                </span>
                {product.compare_at_price && product.compare_at_price > product.price && (
                  <span className="text-[10px] md:text-xs text-black/60 line-through">
                    {formatPrice(product.compare_at_price)}
                  </span>
                )}
              </div>
            </Link>

            {/* Action Button */}
            {customButtonText ? (
              <button
                className="block mt-3 bg-transparent text-black text-xs font-bold tracking-widest uppercase underline underline-offset-[5px] hover:text-black/70 active:opacity-80 transition-all duration-300 text-left w-fit opacity-100 md:opacity-0 md:group-hover:opacity-100 focus-visible:opacity-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-black focus-visible:ring-offset-1 focus-visible:relative focus-visible:z-40"
                onClick={onCustomClick}
              >
                {customButtonText}
              </button>
            ) : product.in_stock && (
              <button
                className="relative block mt-3 bg-transparent text-black text-xs font-bold tracking-widest uppercase underline underline-offset-[5px] hover:text-black/70 active:opacity-80 transition-all duration-300 text-left w-fit opacity-100 md:opacity-0 md:group-hover:opacity-100 focus-visible:opacity-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-black focus-visible:ring-offset-1 focus-visible:relative focus-visible:z-40"
                onClick={handleAddToCart}
                disabled={isAdding}
              >
                {isAdding ? "AÑADIDO" : product.has_variants ? "ELEGIR OPCIÓN" : "AÑADIR A LA BOLSA"}
                {isAdding && (
                  <div className="absolute left-1/2 top-1/2 pointer-events-none cart-button-item-drop z-50">
                    <div className="w-4 h-4 bg-[#D4AF37] rounded-full shadow-[0_0_10px_rgba(212,175,55,0.5)]" />
                  </div>
                )}
              </button>
            )}
          </div>
        </div>
      </div>

      <QuickViewModal
        product={product}
        open={showQuickView}
        onClose={() => setShowQuickView(false)}
      />
    </>
  )
}

