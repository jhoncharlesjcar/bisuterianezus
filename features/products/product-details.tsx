"use client"

import { useState, useEffect, useRef } from "react"
import { useBusinessWhatsApp, useShippingRules, useSiteConfig } from "@/hooks/use-site-config"
import { formatThreshold, getGiftWrap } from "@/lib/store-settings"
import Image from "next/image"
import Link from "next/link"
import { motion, AnimatePresence } from "framer-motion"
import type { Product } from "@/lib/types"
import { Button } from "@/components/ui/button"
import { AnimatedAddToCartButton } from "@/components/ui/animated-add-cart-button"
import { Badge } from "@/components/ui/badge"
import { formatPrice, cn, optimizeCloudinaryUrl } from "@/lib/utils"
import {
  Heart, Minus, Plus, Truck, RotateCcw, Gift, Gem, Sparkles,
  Lock, CheckCircle2, Star
} from "lucide-react"
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion"
import { ProductGallery } from "@/features/products/product-gallery"
import { normalizeSpecs, specRows } from "@/lib/product-specs"
import { useCart } from "@/lib/cart-context"
import { useAuth } from "@/lib/auth-context"
import { useWishlist } from "@/lib/wishlist-context"
import { useToast } from "@/hooks/use-toast"
import { SiWhatsapp } from "@icons-pack/react-simple-icons"
import ProductCard from "@/features/products/product-card"
import { activeVariants, defaultVariant, variantPrice } from "@/lib/variants"

interface ProductDetailsProps {
  product: Product
  relatedProducts?: Product[]
  /** Approved reviews summary, computed on the server */
  rating?: { average: number; count: number } | null
}

/** Category pages that exist as their own route; others open the shop filtered */
const CATEGORY_ROUTES = new Set(["aretes", "collares", "pulseras", "carteras"])

const DEFAULT_SHIPPING_COPY = (threshold: string) =>
  `Envío asegurado a todo el Perú. Gratis en compras desde ${threshold}.`
const DEFAULT_RETURNS_COPY = "Cambios sin costo dentro de los 7 días si la pieza presenta algún defecto de fabricación."

export function ProductDetails({ product, relatedProducts = [], rating = null }: ProductDetailsProps) {
  const [quantity, setQuantity] = useState(1)
  const [isAdding, setIsAdding] = useState(false)
  const [stickyVisible, setStickyVisible] = useState(false)
  const { addToCart } = useCart()
  const { user } = useAuth()
  const businessPhone = useBusinessWhatsApp()
  const { freeShippingThreshold } = useShippingRules()
  const { config: siteConfig } = useSiteConfig()
  const giftWrap = getGiftWrap(siteConfig)
  const specs = normalizeSpecs(product.details)
  const rows = specRows(product.details)
  const { isInWishlist, addToWishlist, removeFromWishlist } = useWishlist()
  const { toast } = useToast()
  const ctaRef = useRef<HTMLDivElement>(null)

  const inWishlist = isInWishlist(product.id)

  // Options (largo, talla…): price and stock follow the one chosen
  const variants = activeVariants(product)
  const [variantId, setVariantId] = useState<string | null>(() => defaultVariant(product)?.id ?? null)
  const selected = variants.find((v) => v.id === variantId) ?? null
  const unitPrice = variantPrice(product, selected)
  const stock = selected ? selected.stock_quantity : product.stock_quantity
  const inStock = selected ? selected.stock_quantity > 0 : variants.length > 0 ? false : product.in_stock
  const displayName = selected ? `${product.name} (${selected.name})` : product.name
  const isLowStock = inStock && stock <= (product.low_stock_threshold || 5) && stock > 0
  const optionLabel = product.variant_label || "Opción"

  const chooseVariant = (id: string) => {
    setVariantId(id)
    setQuantity(1)
  }



  // Sticky CTA observer
  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => setStickyVisible(!entry.isIntersecting),
      { threshold: 0 }
    )
    if (ctaRef.current) observer.observe(ctaRef.current)
    return () => observer.disconnect()
  }, [])

  const handleAddToCart = () => {
    setIsAdding(true)
    // The mini-bag (components/layout/mini-bag.tsx) confirms the add with the piece and a checkout shortcut
    addToCart({ ...product, category: product.category }, quantity, selected)

    setTimeout(() => {
      setIsAdding(false)
    }, 2450)
  }

  const handleWishlist = async () => {
    // Guests keep favorites in this browser; they join the account when signing in
    if (inWishlist) {
      await removeFromWishlist(product.id)
      toast({ title: "Quitado de favoritos", description: product.name })
    } else {
      await addToWishlist(product)
      toast({
        title: "Guardado en favoritos",
        description: user ? product.name : "Inicia sesión cuando quieras para verlos en todos tus dispositivos.",
      })
    }
  }

  const whatsappMessage = encodeURIComponent(
    `Hola, me interesa el producto: ${displayName} - ${formatPrice(unitPrice)}`
  )

  // Main photo, hover photo, then the gallery, each with the alt text written in the panel
  const images = [
    { src: product.image_url || "/placeholder.svg", alt: product.image_alt || product.name },
    ...(product.lifestyle_image_url ? [{ src: product.lifestyle_image_url, alt: `${product.name} puesto` }] : []),
    ...(Array.isArray(product.gallery) ? product.gallery : [])
      .filter((g) => g && g.url)
      .map((g, i) => ({ src: g.url, alt: g.alt || `${product.name}, foto ${i + 2}` })),
  ]
  const onSale = Boolean(product.compare_at_price && product.compare_at_price > unitPrice)
  const categoryHref = product.category
    ? CATEGORY_ROUTES.has(product.category.slug) ? `/${product.category.slug}` : `/tienda?category=${product.category.slug}`
    : null

  return (
    <>
      <div className="bg-transparent min-h-screen">
        <div className="container mx-auto px-4 py-8 lg:py-16 max-w-7xl">

          {/* Breadcrumb pseudo-element */}
          <nav aria-label="Ruta de navegación" className="mb-8 text-xs text-black/70">
            <ol className="flex flex-wrap items-center gap-2">
              <li><Link href="/" className="hover:text-black transition-colors">Inicio</Link></li>
              <li aria-hidden="true">/</li>
              <li><Link href="/tienda" className="hover:text-black transition-colors">Tienda</Link></li>
              {product.category && categoryHref && (
                <>
                  <li aria-hidden="true">/</li>
                  <li><Link href={categoryHref} className="hover:text-black transition-colors">{product.category.name}</Link></li>
                </>
              )}
              <li aria-hidden="true">/</li>
              <li aria-current="page" className="text-black truncate max-w-[50vw]">{product.name}</li>
            </ol>
          </nav>

          <div className="grid lg:grid-cols-[1fr_1fr] gap-8 lg:gap-12 items-start">
            {/* Image Gallery area */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.8 }}
              className="relative lg:sticky lg:top-32"
            >
              <ProductGallery
                images={images}
                firstImagePosition={product.image_position}
                badge={onSale ? (
                  <div className="absolute top-6 left-6 z-10 bg-black text-white px-3 py-1 text-[10px] uppercase tracking-widest font-medium pointer-events-none">
                    Oferta
                  </div>
                ) : null}
              />
            </motion.div>

            {/* Product Info */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.2 }}
              className="flex flex-col pt-4 lg:pt-12"
            >

              <h1 className="text-2xl sm:text-3xl md:text-4xl lg:text-6xl font-serif font-thin tracking-normal leading-tight mb-4 text-black">{product.name}</h1>

              {rating && rating.count > 0 && (
                <a href="#resenas" className="mb-5 inline-flex items-center gap-2 text-xs text-black/70 hover:text-black w-fit">
                  <span className="flex" aria-hidden="true">
                    {[1, 2, 3, 4, 5].map((n) => (
                      <Star key={n} className={cn("w-3.5 h-3.5", n <= Math.round(rating.average) ? "fill-favorite text-favorite" : "text-black/25")} strokeWidth={1.5} />
                    ))}
                  </span>
                  <span>
                    {rating.average.toFixed(1)} · {rating.count} reseña{rating.count === 1 ? "" : "s"}
                    <span className="sr-only"> (calificación de {rating.average.toFixed(1)} sobre 5)</span>
                  </span>
                </a>
              )}

              <div className="flex items-end gap-3 mb-8">
                <span className="text-2xl font-light tracking-wide text-black" aria-live="polite">
                  {formatPrice(unitPrice)}
                </span>
                {onSale && (
                  <span className="text-sm text-black/60 line-through mb-1">
                    <span className="sr-only">Antes </span>{formatPrice(product.compare_at_price!)}
                  </span>
                )}
              </div>

              <div className="w-full h-px bg-black/5 mb-8" />

              {product.description && (
                <p className="text-black/70 mb-8 leading-relaxed text-sm font-light">
                  {product.description}
                </p>
              )}

              {/* Options: largo, talla, baño… */}
              {variants.length > 0 && (
                <fieldset className="mb-8">
                  <legend className="text-xs uppercase tracking-[0.2em] text-black/70 mb-3">
                    {optionLabel}: <span className="text-black normal-case tracking-normal">{selected?.name ?? "elige una opción"}</span>
                  </legend>
                  <div className="flex flex-wrap gap-2">
                    {variants.map((v) => {
                      const soldOut = v.stock_quantity <= 0
                      const checked = v.id === variantId
                      const price = variantPrice(product, v)
                      return (
                        <button
                          key={v.id}
                          type="button"
                          aria-pressed={checked}
                          onClick={() => chooseVariant(v.id)}
                          className={cn(
                            "min-h-11 min-w-11 px-4 border text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-black focus-visible:ring-offset-2",
                            checked ? "border-black bg-black text-white" : "border-black/20 text-black hover:border-black",
                            soldOut && !checked && "text-black/60 line-through decoration-black/30",
                          )}
                        >
                          {v.name}
                          {price !== Number(product.price) && <span className="ml-1.5 text-xs opacity-80">{formatPrice(price)}</span>}
                          {soldOut && <span className="sr-only"> (agotado)</span>}
                        </button>
                      )
                    })}
                  </div>
                </fieldset>
              )}

              {/* Stock Indicator */}
              {isLowStock ? (
                <p className="mb-8 flex items-center gap-2.5 text-sm text-black/80" aria-live="polite">
                  <span className="w-1.5 h-1.5 rounded-full bg-warning shrink-0" aria-hidden="true" />
                  {stock === 1 ? "Última pieza disponible." : `Quedan ${stock} piezas.`}
                </p>
              ) : !inStock && (
                <div className="mb-8 p-4 bg-black/5 text-center" aria-live="polite">
                  <p className="text-sm text-black">
                    {selected ? `${optionLabel} ${selected.name} agotado por ahora.` : "Agotado por ahora."} Escríbenos por WhatsApp y te avisamos cuando vuelva.
                  </p>
                </div>
              )}

              {/* Add to Cart Actions */}
              <div className="space-y-4 mb-12">
                <div className="flex gap-4">
                  {/* Quantity selector */}
                  <div className="flex items-center border border-black/20 h-14 bg-white shrink-0" role="group" aria-label="Cantidad">
                    <button
                      className="h-full w-10 sm:w-12 flex items-center justify-center text-black/70 hover:text-black transition-colors disabled:opacity-30"
                      onClick={() => setQuantity(Math.max(1, quantity - 1))}
                      disabled={quantity <= 1 || !inStock}
                      aria-label="Reducir cantidad"
                    >
                      <Minus className="h-3 w-3" />
                    </button>
                    <span className="w-8 text-center font-medium text-sm tabular-nums" aria-live="polite">
                      {quantity}
                    </span>
                    <button
                      className="h-full w-10 sm:w-12 flex items-center justify-center text-black/70 hover:text-black transition-colors disabled:opacity-30"
                      onClick={() => setQuantity(Math.min(stock, quantity + 1))}
                      disabled={quantity >= stock || !inStock}
                      aria-label="Aumentar cantidad"
                    >
                      <Plus className="h-3 w-3" />
                    </button>
                  </div>

                  <div ref={ctaRef} className="flex-1 flex flex-col gap-2">
                    <AnimatedAddToCartButton
                      className="w-full h-14 bg-black text-white border border-black hover:bg-white hover:text-black rounded-none uppercase tracking-widest text-xs font-medium transition-all duration-700 group"
                      disabled={!inStock || isAdding}
                      onClick={handleAddToCart}
                      isAdding={isAdding}
                    >
                      <AnimatePresence mode="wait">
                        {isAdding ? (
                          <motion.div key="added" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="flex items-center gap-2">
                            <CheckCircle2 className="h-4 w-4" />
                            Añadido
                          </motion.div>
                        ) : (
                          <motion.div key="default" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="flex items-center gap-3">
                            <span className="flex-1 text-center">Añadir a la bolsa</span>
                            <span className="w-px h-4 bg-white/30 group-hover:bg-black/20 transition-colors" />
                            <span>{formatPrice(unitPrice * quantity)}</span>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </AnimatedAddToCartButton>
                    {inStock ? (
                      <Button
                        asChild
                        className="w-full h-14 bg-transparent text-black border border-black/15 hover:border-black/40 hover:bg-black/5 rounded-none uppercase tracking-widest text-xs font-medium transition-all duration-300 group flex items-center justify-center gap-3"
                      >
                        <a
                          href={`https://wa.me/${businessPhone}?text=${encodeURIComponent(`¡Hola! Quiero comprar:\n\n• ${displayName}\n• Cantidad: ${quantity}\n• Precio: ${formatPrice(unitPrice * quantity)}`)}`}
                          target="_blank"
                          rel="noopener noreferrer"
                        >
                          <SiWhatsapp className="h-4 w-4 text-black/70 group-hover:text-black transition-colors" aria-hidden="true" />
                          Comprar por WhatsApp
                          <span className="sr-only"> (se abre en una pestaña nueva)</span>
                        </a>
                      </Button>
                    ) : (
                      <Button
                        asChild
                        className="w-full h-14 bg-transparent text-black border border-black/15 hover:border-black/40 hover:bg-black/5 rounded-none uppercase tracking-widest text-xs font-medium transition-all duration-300 group flex items-center justify-center gap-3"
                      >
                        <a
                          href={`https://wa.me/${businessPhone}?text=${encodeURIComponent(`¡Hola! Quisiera saber cuándo vuelve a estar disponible: ${product.name}`)}`}
                          target="_blank"
                          rel="noopener noreferrer"
                        >
                          <SiWhatsapp className="h-4 w-4 text-black/70" aria-hidden="true" />
                          Avísame por WhatsApp
                          <span className="sr-only"> (se abre en una pestaña nueva)</span>
                        </a>
                      </Button>
                    )}
                  </div>

                  {/* Wishlist */}
                  <Button
                    variant="outline"
                    className="h-14 w-14 rounded-none border border-black bg-black text-white hover:bg-white hover:text-black transition-all duration-700 shrink-0 group"
                    onClick={handleWishlist}
                    aria-label={inWishlist ? "Quitar de favoritos" : "Añadir a favoritos"}
                    aria-pressed={inWishlist}
                  >
                    <Heart className={cn("h-4 w-4 transition-all duration-300", inWishlist ? "fill-favorite text-favorite scale-110" : "text-white group-hover:text-black")} strokeWidth={1} />
                  </Button>
                </div>


              </div>

              {/* Piece details, care, shipping, returns and gift wrapping */}
              <Accordion type="multiple" defaultValue={rows.length > 0 ? ["detalles"] : []} className="border-t border-black/10 mt-auto">
                {rows.length > 0 && (
                  <AccordionItem value="detalles" className="border-black/10">
                    <AccordionTrigger className="text-xs uppercase tracking-[0.18em] font-normal hover:no-underline py-5">
                      <span className="flex items-center gap-3"><Gem className="w-4 h-4 text-black/60" strokeWidth={1} aria-hidden="true" />Detalles de la pieza</span>
                    </AccordionTrigger>
                    <AccordionContent>
                      <dl className="grid grid-cols-[auto_1fr] gap-x-6 gap-y-2.5 text-sm pb-2">
                        {rows.map((r) => (
                          <div key={r.label} className="contents">
                            <dt className="text-black/60">{r.label}</dt>
                            <dd className="text-black">{r.value}</dd>
                          </div>
                        ))}
                      </dl>
                    </AccordionContent>
                  </AccordionItem>
                )}
                {specs.care && (
                  <AccordionItem value="cuidados" className="border-black/10">
                    <AccordionTrigger className="text-xs uppercase tracking-[0.18em] font-normal hover:no-underline py-5">
                      <span className="flex items-center gap-3"><Sparkles className="w-4 h-4 text-black/60" strokeWidth={1} aria-hidden="true" />Cuidados</span>
                    </AccordionTrigger>
                    <AccordionContent>
                      <p className="text-sm text-black/80 leading-relaxed whitespace-pre-line pb-2">{specs.care}</p>
                    </AccordionContent>
                  </AccordionItem>
                )}
                <AccordionItem value="envios" className="border-black/10">
                  <AccordionTrigger className="text-xs uppercase tracking-[0.18em] font-normal hover:no-underline py-5">
                    <span className="flex items-center gap-3"><Truck className="w-4 h-4 text-black/60" strokeWidth={1} aria-hidden="true" />Envíos</span>
                  </AccordionTrigger>
                  <AccordionContent>
                    <p className="text-sm text-black/80 leading-relaxed whitespace-pre-line pb-2">
                      {siteConfig?.shipping_policy?.trim() || DEFAULT_SHIPPING_COPY(formatThreshold(freeShippingThreshold))}
                    </p>
                  </AccordionContent>
                </AccordionItem>
                <AccordionItem value="devoluciones" className="border-black/10">
                  <AccordionTrigger className="text-xs uppercase tracking-[0.18em] font-normal hover:no-underline py-5">
                    <span className="flex items-center gap-3"><RotateCcw className="w-4 h-4 text-black/60" strokeWidth={1} aria-hidden="true" />Cambios y devoluciones</span>
                  </AccordionTrigger>
                  <AccordionContent>
                    <p className="text-sm text-black/80 leading-relaxed whitespace-pre-line pb-2">
                      {siteConfig?.return_policy?.trim() || DEFAULT_RETURNS_COPY}
                    </p>
                  </AccordionContent>
                </AccordionItem>
                {giftWrap.enabled && (
                <AccordionItem value="regalo" className="border-black/10">
                  <AccordionTrigger className="text-xs uppercase tracking-[0.18em] font-normal hover:no-underline py-5">
                    <span className="flex items-center gap-3"><Gift className="w-4 h-4 text-black/60" strokeWidth={1} aria-hidden="true" />Empaque de regalo</span>
                  </AccordionTrigger>
                  <AccordionContent>
                    <p className="text-sm text-black/80 leading-relaxed pb-2">
                      Al finalizar la compra puedes pedir empaque de regalo{giftWrap.price > 0 ? ` (${formatPrice(giftWrap.price)})` : " sin costo"} con una tarjeta con tu mensaje.
                    </p>
                  </AccordionContent>
                </AccordionItem>
                )}
              </Accordion>
              <p className="flex items-center gap-2 text-xs text-black/60 pt-5">
                <Lock className="w-3.5 h-3.5" strokeWidth={1} aria-hidden="true" /> Pago seguro y datos protegidos.
              </p>

            </motion.div>
          </div>

          {/* Cross-Sell Section */}
          {relatedProducts.length > 0 && (
            <motion.div
              initial={{ opacity: 0, y: 40 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-100px" }}
              transition={{ duration: 0.8 }}
              className="mt-32 pt-16 border-t border-black/10"
            >
              <div className="flex flex-col md:flex-row justify-between items-end mb-12 gap-6">
                <div>
                  <h3 className="text-3xl md:text-4xl font-serif font-light mb-2">Para Combinar</h3>
                  <p className="text-sm text-black/70 font-light">Piezas seleccionadas para complementar tu estilo.</p>
                </div>
              </div>

              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-x-4 gap-y-12 md:gap-x-8">
                {relatedProducts.map((p, i) => (
                  <ProductCard key={p.id} product={p} index={i} />
                ))}
              </div>
            </motion.div>
          )}
        </div>
      </div>

      {/* Sticky Mobile CTA */}
      <AnimatePresence>
        {stickyVisible && inStock && (
          <motion.div
            initial={{ y: "100%" }}
            animate={{ y: 0 }}
            exit={{ y: "100%" }}
            transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
            className="fixed bottom-0 left-0 right-0 z-50 bg-white border-t border-black/10 px-4 py-4 lg:hidden pb-safe"
          >
            <div className="flex items-center gap-4 max-w-lg mx-auto">
              <div className="flex-1 min-w-0">
                <p className="font-serif text-sm truncate leading-tight">{displayName}</p>
                <p className="text-xs text-black/60 tracking-widest">{formatPrice(unitPrice)}</p>
              </div>
              <Button
                className="h-12 px-8 bg-black text-white border border-black hover:bg-white hover:text-black rounded-none uppercase tracking-widest text-[10px] font-medium transition-all duration-300"
                onClick={handleAddToCart}
                disabled={isAdding}
              >
                {isAdding ? "Añadido" : "Añadir"}
              </Button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}
