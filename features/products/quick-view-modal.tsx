"use client"

import { useState } from "react"
import Image from "next/image"
import { motion, AnimatePresence } from "framer-motion"
import type { Product } from "@/lib/types"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog"
import { formatPrice } from "@/lib/utils"
import { ShoppingCart, Check, Heart, Minus, Plus, X } from "lucide-react"
import { useCart } from "@/lib/cart-context"
import { useAuth } from "@/lib/auth-context"
import { useWishlist } from "@/lib/wishlist-context"
import { useToast } from "@/hooks/use-toast"
import Link from "next/link"

interface QuickViewModalProps {
  product: Product
  open: boolean
  onClose: () => void
}

export function QuickViewModal({ product, open, onClose }: QuickViewModalProps) {
  const [quantity, setQuantity] = useState(1)
  const [isAdding, setIsAdding] = useState(false)
  const { addToCart } = useCart()
  const { user } = useAuth()
  const { isInWishlist, addToWishlist, removeFromWishlist } = useWishlist()
  const { toast } = useToast()

  const inWishlist = isInWishlist(product.id)

  const handleAddToCart = () => {
    setIsAdding(true)
    for (let i = 0; i < quantity; i++) {
      addToCart(product)
    }

    toast({
      title: "¡Producto agregado!",
      description: `${quantity}x ${product.name} se agregó a tu carrito.`,
      duration: 2000,
    })

    setTimeout(() => {
      setIsAdding(false)
      setQuantity(1)
      onClose()
    }, 1000)
  }

  const handleWishlist = async () => {
    if (!user) {
      toast({
        title: "Inicia sesión",
        description: "Necesitas una cuenta para guardar favoritos",
        variant: "destructive",
      })
      return
    }

    if (inWishlist) {
      await removeFromWishlist(product.id)
      toast({
        title: "Eliminado de favoritos",
        description: `${product.name} se eliminó de tu lista`,
      })
    } else {
      await addToWishlist(product)
      toast({
        title: "¡Agregado a favoritos!",
        description: `${product.name} se guardó en tu lista`,
      })
    }
  }

  const [activeImage, setActiveImage] = useState(product.image_url || "/placeholder.svg")
  const hasLifestyle = !!product.lifestyle_image_url
  const images = [
    { url: product.image_url || "/placeholder.svg", type: "product" },
    ...(hasLifestyle ? [{ url: product.lifestyle_image_url!, type: "lifestyle" }] : [])
  ]

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl p-0 overflow-hidden bg-black border-white/10">
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.95 }}
          className="grid md:grid-cols-2 gap-0"
        >
          <div className="relative flex flex-col bg-[#0A0A0A]">
            <div className="relative aspect-square w-full overflow-hidden">
              <AnimatePresence mode="wait">
                <motion.div
                  key={activeImage}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.3 }}
                  className="w-full h-full"
                >
                  <Image
                    src={activeImage}
                    alt={product.name}
                    fill
                    className="object-cover"
                    style={product.image_position ? { objectPosition: product.image_position } : undefined}
                  />
                </motion.div>
              </AnimatePresence>
              
              {product.compare_at_price && product.compare_at_price > product.price && (
                <div className="absolute top-4 left-4 bg-red-600 text-white px-3 py-1 text-[10px] font-bold uppercase tracking-widest rounded-none z-10">
                  -{Math.round((1 - product.price / product.compare_at_price) * 100)}% OFF
                </div>
              )}
            </div>

            {/* Thumbnails */}
            {hasLifestyle && (
              <div className="flex gap-2 p-4 bg-black/40 backdrop-blur-sm border-t border-white/5">
                {images.map((img, i) => (
                  <button
                    key={i}
                    onClick={() => setActiveImage(img.url)}
                    className={`relative w-16 h-16 border transition-all duration-300 overflow-hidden ${
                      activeImage === img.url ? "border-white" : "border-white/10 hover:border-white/30"
                    }`}
                  >
                    <Image
                      src={img.url}
                      alt={`${product.name} - ${img.type}`}
                      fill
                      className="object-cover"
                    />
                    <div className={`absolute inset-0 bg-black/20 transition-opacity ${activeImage === img.url ? "opacity-0" : "opacity-40"}`} />
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="p-6 md:p-10 flex flex-col bg-black text-white">
            <DialogHeader className="text-left">
              <p className="text-[10px] uppercase tracking-[0.3em] text-white/40 mb-2">{product.category?.name || "Premium Selection"}</p>
              <DialogTitle className="text-3xl md:text-4xl font-serif font-light text-white leading-tight">{product.name}</DialogTitle>
              <DialogDescription className="sr-only">
                Vista rápida del producto {product.name}
              </DialogDescription>
            </DialogHeader>

            <div className="flex items-center gap-4 mt-6">
              <span className="text-4xl font-light text-white">{formatPrice(product.price)}</span>
              {product.compare_at_price && product.compare_at_price > product.price && (
                <span className="text-xl text-white/30 line-through font-light">
                  {formatPrice(product.compare_at_price)}
                </span>
              )}
            </div>

            {product.description && (
              <p className="mt-8 text-white/60 font-light leading-relaxed text-sm line-clamp-4 italic border-l border-white/10 pl-6">
                {product.description}
              </p>
            )}

            <div className="mt-8">
              <p className="text-[10px] uppercase tracking-widest flex items-center gap-2">
                <span className="text-white/40">Disponibilidad:</span>
                <span className={product.in_stock ? "text-green-500" : "text-red-500"}>
                  {product.in_stock ? `En stock (${product.stock_quantity} unidades)` : "Agotado"}
                </span>
              </p>
            </div>

            <div className="flex items-center gap-6 mt-10">
              <span className="text-[10px] uppercase tracking-widest text-white/40">Cantidad:</span>
              <div className="flex items-center border border-white/10 bg-white/5">
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-10 w-10 rounded-none text-white hover:bg-white/10"
                  onClick={() => setQuantity(Math.max(1, quantity - 1))}
                  disabled={quantity <= 1}
                >
                  <Minus className="h-3 w-3" />
                </Button>
                <span className="w-12 text-center text-xs font-medium text-white">{quantity}</span>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-10 w-10 rounded-none text-white hover:bg-white/10"
                  onClick={() => setQuantity(Math.min(product.stock_quantity, quantity + 1))}
                  disabled={quantity >= product.stock_quantity}
                >
                  <Plus className="h-3 w-3" />
                </Button>
              </div>
            </div>

            <div className="flex gap-4 mt-auto pt-10">
              <Button
                className="flex-1 h-14 rounded-none bg-white text-black border border-white hover:bg-black hover:text-white transition-all duration-500 uppercase tracking-[0.2em] text-xs font-bold"
                disabled={!product.in_stock || isAdding}
                onClick={handleAddToCart}
              >
                {isAdding ? (
                  <>
                    <Check className="mr-3 h-4 w-4" />
                    Añadido
                  </>
                ) : (
                  <>
                    <ShoppingCart className="mr-3 h-4 w-4" />
                    Añadir al Carrito
                  </>
                )}
              </Button>
              <Button
                size="icon"
                className="h-14 w-14 rounded-none bg-transparent text-white border border-white/10 hover:bg-white hover:text-black transition-all duration-500"
                onClick={handleWishlist}
              >
                <Heart className={`h-5 w-5 ${inWishlist ? "fill-red-500 text-red-500" : ""}`} />
              </Button>
            </div>

            <Link
              href={`/producto/${product.slug}`}
              className="mt-8 text-center text-[10px] uppercase tracking-[0.3em] text-white/40 hover:text-white transition-colors py-2 border-t border-white/5"
              onClick={onClose}
            >
              Ver detalles completos
            </Link>
          </div>
        </motion.div>
      </DialogContent>
    </Dialog>
  )
}
