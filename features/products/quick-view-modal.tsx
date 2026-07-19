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
import { formatPrice, optimizeCloudinaryUrl } from "@/lib/utils"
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
      <DialogContent className="max-w-2xl p-0 overflow-y-auto md:overflow-hidden bg-black border-white/10 max-h-[90dvh]">
        <motion.div
          initial={{ opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.98 }}
          className="grid md:grid-cols-[1fr_1fr] gap-0"
        >
          <div className="relative bg-[#050505] flex flex-col">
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
                    src={optimizeCloudinaryUrl(activeImage, "2:3")}
                    alt={product.name}
                    fill
                    className="object-cover"
                    style={product.image_position ? { objectPosition: product.image_position } : undefined}
                    sizes="(max-width: 768px) 100vw, 50vw"
                  />
                </motion.div>
              </AnimatePresence>
              
              {product.compare_at_price && product.compare_at_price > product.price && (
                <div className="absolute top-3 left-3 bg-red-600 text-white px-2 py-0.5 text-[8px] font-bold uppercase tracking-widest rounded-none z-10">
                  -{Math.round((1 - product.price / product.compare_at_price) * 100)}%
                </div>
              )}
            </div>
 
            {hasLifestyle && (
              <div className="flex gap-1.5 p-2 bg-black/40 backdrop-blur-md border-t border-white/5">
                {images.map((img, i) => (
                  <button
                    key={i}
                    onClick={() => setActiveImage(img.url)}
                    className={`relative w-10 h-10 border transition-all duration-300 ${
                      activeImage === img.url ? "border-white" : "border-white/10 hover:border-white/30"
                    }`}
                  >
                    <Image src={optimizeCloudinaryUrl(img.url, "2:3")} alt={product.name} fill className="object-cover" sizes="40px" />
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="p-5 md:p-6 flex flex-col bg-black text-white justify-center">
            <DialogHeader className="text-left space-y-0.5">
              <p className="text-[8px] uppercase tracking-[0.3em] text-white/30">{product.category?.name || "Premium"}</p>
              <DialogTitle className="text-xl md:text-2xl font-serif font-light text-white leading-tight">{product.name}</DialogTitle>
              <DialogDescription className="sr-only">
                Vista rápida de {product.name}
              </DialogDescription>
            </DialogHeader>

            <div className="flex items-center gap-3 mt-3">
              <span className="text-2xl font-light text-white">{formatPrice(product.price)}</span>
              {product.compare_at_price && product.compare_at_price > product.price && (
                <span className="text-xs text-white/20 line-through font-light">
                  {formatPrice(product.compare_at_price)}
                </span>
              )}
            </div>

            {product.description && (
              <p className="mt-4 text-white/40 font-light leading-relaxed text-[10px] line-clamp-2 italic border-l border-white/5 pl-3">
                {product.description}
              </p>
            )}

            <div className="mt-4">
              <p className="text-[8px] uppercase tracking-widest flex items-center gap-2">
                <span className={product.in_stock ? "text-green-500/80" : "text-red-500/80"}>
                  {product.in_stock ? `Disponible (${product.stock_quantity})` : "Agotado"}
                </span>
              </p>
            </div>

            <div className="flex items-center gap-3 mt-6">
              <div className="flex items-center border border-white/10 bg-white/5">
                <button
                  className="h-7 w-7 flex items-center justify-center text-white hover:bg-white/10 transition-colors disabled:opacity-10"
                  onClick={() => setQuantity(Math.max(1, quantity - 1))}
                  disabled={quantity <= 1}
                >
                  <Minus className="h-2.5 w-2.5" />
                </button>
                <span className="w-6 text-center text-[10px] font-medium text-white">{quantity}</span>
                <button
                  className="h-7 w-7 flex items-center justify-center text-white hover:bg-white/10 transition-colors disabled:opacity-10"
                  onClick={() => setQuantity(Math.min(product.stock_quantity, quantity + 1))}
                  disabled={quantity >= product.stock_quantity}
                >
                  <Plus className="h-2.5 w-2.5" />
                </button>
              </div>
            </div>

            <div className="flex gap-2 mt-6">
              <Button
                className="flex-1 h-10 rounded-none bg-white text-black border border-white hover:bg-transparent hover:text-white transition-all duration-500 uppercase tracking-[0.2em] text-[9px] font-bold"
                disabled={!product.in_stock || isAdding}
                onClick={handleAddToCart}
              >
                {isAdding ? "Añadido" : "Añadir"}
              </Button>
              <Button
                size="icon"
                className="h-10 w-10 rounded-none bg-transparent text-white border border-white/10 hover:bg-white hover:text-black transition-all duration-500"
                onClick={handleWishlist}
              >
                <Heart className={`h-3.5 w-3.5 ${inWishlist ? "fill-red-500 text-red-500" : ""}`} />
              </Button>
            </div>

            <Link
              href={`/producto/${product.slug}`}
              className="mt-6 text-center text-[8px] uppercase tracking-[0.3em] text-white/20 hover:text-white transition-colors pt-3 border-t border-white/5"
              onClick={onClose}
            >
              Detalles completos
            </Link>
          </div>
        </motion.div>
      </DialogContent>
    </Dialog>
  )
}
