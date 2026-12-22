"use client"

import { useState, useEffect, useRef } from "react"
import { useBusinessWhatsApp } from "@/hooks/use-site-config"
import Link from "next/link"
import { motion, AnimatePresence } from "framer-motion"
import type { Product } from "@/lib/types"
import { Button } from "@/components/ui/button"
import { AnimatedAddToCartButton } from "@/components/ui/animated-add-cart-button"
import { formatPrice } from "@/lib/utils"
import { CheckCircle2 } from "lucide-react"
import { CardFavorite } from "./product-card-controls"
import { QuantitySelector, VariantSelector } from "./purchase-selectors"
import { maxQuantityFor } from "@/lib/cart-utils"
import { ProductInformation } from "./product-information"
import { ProductGallery } from "@/features/products/product-gallery"
import { StarRating } from "./star-rating"
import { productReference } from "@/lib/product-presentation"
import { normalizeSpecs } from "@/lib/product-specs"
import { useCart } from "@/lib/cart-context"
import { SiWhatsapp } from "@icons-pack/react-simple-icons"
import { ProductRecommendations } from "./product-recommendations"
import { activeVariants, cartLineKey, cartLineStock, defaultVariant, variantPrice } from "@/lib/variants"

interface ProductDetailsProps {
  product: Product
  relatedProducts?: Product[]
  /** Approved reviews summary, computed on the server */
  rating?: { average: number; count: number } | null
}

/** Category pages that exist as their own route; others open the shop filtered */
const CATEGORY_ROUTES = new Set(["aretes", "collares", "pulseras", "carteras"])

export function ProductDetails({ product, relatedProducts = [], rating = null }: ProductDetailsProps) {
  const [requestedQuantity, setQuantity] = useState(1)
  const [stickyVisible, setStickyVisible] = useState(false)
  const { items, addToCart, lastAdded } = useCart()
  const businessPhone = useBusinessWhatsApp()
  const specs = normalizeSpecs(product.details)
  const ctaRef = useRef<HTMLDivElement>(null)
  const purchaseOrigin = useRef<HTMLButtonElement | null>(null)
  const infoRef = useRef<HTMLDivElement>(null)

  // Keep the buying controls beside long galleries. If the panel is taller
  // than the viewport, let it scroll until its last row is visible.
  useEffect(() => {
    const info = infoRef.current
    if (!info || typeof ResizeObserver === "undefined") return
    const observer = new ResizeObserver(([entry]) => {
      info.style.setProperty("--info-height", `${entry.contentRect.height}px`)
    })
    observer.observe(info)
    return () => observer.disconnect()
  }, [])


  // Options (largo, talla…): price and stock follow the one chosen
  const variants = activeVariants(product)
  const [variantId, setVariantId] = useState<string | null>(() => defaultVariant(product)?.id ?? null)
  const selected = variants.find(v => v.id === variantId) ?? defaultVariant(product)
  const unitPrice = variantPrice(product, selected)
  const line = { product, variant: selected }
  const lineKey = cartLineKey(line)
  const stock = cartLineStock(line)
  const limit = maxQuantityFor(stock)
  const inStock = limit > 0
  const inBag = items.find(item => cartLineKey(item) === lineKey)?.quantity ?? 0
  const remaining = Math.max(0, limit - inBag)
  const quantity = Math.min(requestedQuantity, Math.max(1, remaining))
  const isAdding = Boolean(lastAdded && cartLineKey(lastAdded) === lineKey)
  const displayName = selected ? `${product.name} (${selected.name})` : product.name
  const subtitle = product.description?.trim() ? product.short_description?.trim() : null
  const isLowStock = inStock && stock.stock_quantity > 0 && stock.stock_quantity <= (product.low_stock_threshold || 5)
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

  // The confirmation uses a portal, so there is no Dialog.Trigger to restore focus to.
  useEffect(() => {
    if (lastAdded || !purchaseOrigin.current) return
    const origin = purchaseOrigin.current
    purchaseOrigin.current = null
    const target = origin.disabled || !origin.isConnected ? ctaRef.current : origin
    target?.focus({ preventScroll: true })
  }, [lastAdded])

  const handleAddToCart = (event: React.MouseEvent<HTMLButtonElement>) => {
    if (!remaining || isAdding) return
    purchaseOrigin.current = event.currentTarget
    addToCart(product, quantity, selected)
    setQuantity(1)
  }


  const missingSpecs = [
    !specs.material && "material",
    !specs.dimensions && "medidas",
    !specs.closure && "tipo de cierre",
  ].filter(Boolean).join(", ")
  const specsMessage = encodeURIComponent(
    `Hola, me interesa ${displayName} (ref. ${selected?.sku?.trim() || productReference(product)}). ¿Podrían confirmarme estos detalles? ${missingSpecs}.`
  )
  const totalPrice = formatPrice(unitPrice * quantity)
  const whatsappMessage = inStock
    ? `¡Hola! Quiero comprar:\n\n• ${displayName}\n• Cantidad: ${quantity}\n• Precio: ${totalPrice}`
    : `¡Hola! Quisiera saber cuándo vuelve a estar disponible: ${displayName}`
  const purchaseLabel = isAdding ? "Añadido" : !inStock ? "Agotado" : !remaining ? "Máximo en la bolsa" : "Añadir a la bolsa"
  const primaryStyle = "h-auto min-h-12 w-full rounded-none border border-black bg-black px-3 py-3 text-sm font-semibold leading-[1.4] tracking-[0.025rem] whitespace-normal text-white transition-colors hover:bg-transparent hover:text-black focus-visible:ring-2 focus-visible:ring-black focus-visible:ring-offset-2 disabled:opacity-60"

  // Main photo, hover photo, then the gallery, each with the alt text written in the panel
  const images = [
    { src: product.image_url || "/placeholder.svg", alt: product.image_alt || product.name },
    ...(product.lifestyle_image_url ? [{ src: product.lifestyle_image_url, alt: `${product.name} puesto` }] : []),
    ...(Array.isArray(product.gallery) ? product.gallery : [])
      .filter((g) => g && g.url)
      .map((g, i) => ({ src: g.url, alt: g.alt || `${product.name}, foto ${i + (product.lifestyle_image_url ? 3 : 2)}` })),
  ].filter((photo, index, all) => all.findIndex(item => item.src === photo.src) === index)
  const onSale = Boolean(product.compare_at_price && product.compare_at_price > unitPrice)
  const categoryHref = product.category
    ? CATEGORY_ROUTES.has(product.category.slug) ? `/${product.category.slug}` : `/tienda?category=${product.category.slug}`
    : null

  return (
    <>
      <div className="bg-transparent min-h-screen">
        <div className="mx-auto max-w-[1920px]">

          {/* Keep the category route available without displacing the photo on small screens. */}
          <nav aria-label="Ruta de navegación" className="max-lg:sr-only max-lg:focus-within:not-sr-only lg:py-2 px-[5.6%] text-[13px] leading-5 tracking-[0.025rem] text-black/80">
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

          <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,57.8fr)_minmax(0,42.2fr)] lg:gap-[5px] items-start">
            {/* Image Gallery area */}
            <div className="relative min-w-0 bg-white">
              <ProductGallery
                key={product.id}
                images={images}
                firstImagePosition={product.image_position}
                badge={onSale ? (
                  <div className="absolute top-4 left-4 lg:top-6 lg:left-6 z-10 bg-white/90 text-black px-3 py-1.5 text-xs tracking-[0.025rem] pointer-events-none">
                    Oferta
                  </div>
                ) : null}
              />
              <div className="absolute right-2 top-2 z-10 lg:right-5 lg:top-5">
                <CardFavorite product={product} />
              </div>
            </div>

            {/* Product Info */}
            <motion.div
              ref={infoRef}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, ease: "easeInOut" }}
              className="flex min-w-0 flex-col wrap-anywhere tracking-[0.025rem] lg:sticky lg:top-[min(64px,calc(100dvh-var(--info-height,100dvh)))]"
            >

              <div className="bg-white px-[13px] py-[34px] sm:p-[34px]">
                <h1 className="font-sans font-semibold text-base leading-[1.4] tracking-[0.025rem] text-black">{product.name}</h1>

                {rating && rating.count > 0 && (
                  <a href="#resenas" className="flex min-h-11 w-fit flex-wrap items-center gap-x-2 text-[13px] text-black hover:text-black/70">
                    <StarRating rating={rating.average} size="sm" showValue />
                    <span className="underline underline-offset-4">{rating.count} {rating.count === 1 ? "reseña" : "reseñas"}</span>
                  </a>
                )}

                {subtitle && subtitle !== product.description?.trim() && (
                  <p className="text-base text-black leading-[1.4] text-pretty">{subtitle}</p>
                )}
                <div className="mt-[21px] flex flex-wrap items-baseline gap-3">
                  <span className="font-serif text-xl font-medium leading-[1.2] tracking-normal tabular-nums" aria-live="polite">
                    {formatPrice(unitPrice)}
                  </span>
                  {onSale && (
                    <s className="text-sm text-black/70">
                      <span className="sr-only">Antes </span>{formatPrice(product.compare_at_price!)}
                    </s>
                  )}
                </div>
                {missingSpecs && (
                  <a href={`https://wa.me/${businessPhone}?text=${specsMessage}`} target="_blank" rel="noopener noreferrer"
                    className="mt-1 inline-flex min-h-11 items-center gap-2 text-[13px] leading-[1.4] underline underline-offset-4 hover:text-black/70">
                    <SiWhatsapp className="size-4 shrink-0" aria-hidden />
                    Consultar {missingSpecs}
                    <span className="sr-only"> por WhatsApp en otra pestaña</span>
                  </a>
                )}

                <div className="mt-[14px] flex flex-col gap-[21px] border-t border-black/15 pt-[21px] text-sm leading-[1.2] lg:leading-[1.4]">
                  {selected && (
                    <VariantSelector label={optionLabel} options={variants} selectedId={selected.id}
                      basePrice={Number(product.price)} onChange={chooseVariant} />
                  )}
                  {inStock && (
                    <QuantitySelector quantity={quantity} maximum={remaining} onChange={setQuantity} />
                  )}
                  <div className="flex min-w-0 flex-col gap-2">
                    {(!remaining || isLowStock) && (
                      <p role="status" className="mb-2 text-[13px] leading-[1.4]">
                        {!inStock ? `${selected ? selected.name : "Esta pieza"} no está disponible por ahora.`
                          : !remaining ? "Ya tienes el máximo disponible en tu bolsa."
                          : stock.stock_quantity === 1 ? "Última pieza disponible." : `Quedan ${stock.stock_quantity} piezas.`}
                      </p>
                    )}
                    <div ref={ctaRef} tabIndex={-1}>
                      <AnimatedAddToCartButton
                        className={primaryStyle}
                        disabled={!remaining}
                        onClick={handleAddToCart}
                        isAdding={isAdding}
                      >
                        {isAdding && <CheckCircle2 className="mr-2 size-4" aria-hidden />}
                        {purchaseLabel}
                        {remaining > 0 && !isAdding && quantity > 1 && <span className="ml-2 border-l border-current/40 pl-2">{totalPrice}</span>}
                      </AnimatedAddToCartButton>
                    </div>
                    <Button asChild variant="outline"
                      className="h-auto min-h-12 w-full gap-2 rounded-none border-black bg-white py-3 text-sm leading-[1.4] font-semibold tracking-[0.025rem] whitespace-normal text-black shadow-none transition-colors hover:bg-black hover:text-white">
                      <a href={`https://wa.me/${businessPhone}?text=${encodeURIComponent(whatsappMessage)}`} target="_blank" rel="noopener noreferrer">
                        <SiWhatsapp className="size-4" aria-hidden />
                        {inStock ? "Comprar por WhatsApp" : "Avísame por WhatsApp"}
                        <span className="sr-only"> (se abre en una pestaña nueva)</span>
                      </a>
                    </Button>
                  </div>
                </div>
              </div>

              <ProductInformation product={product} />
            </motion.div>
          </div>

          <ProductRecommendations key={product.id} product={product} related={relatedProducts} />
        </div>
      </div>

      {/* Sticky Mobile CTA */}
      <AnimatePresence>
        {stickyVisible && inStock && (
          <motion.div
            initial={{ y: "100%" }}
            animate={{ y: 0 }}
            exit={{ y: "100%" }}
            transition={{ duration: 0.3, ease: "easeInOut" }}
            className="fixed inset-x-0 bottom-[var(--cookie-height,0px)] z-40 border-t border-black/10 bg-white px-[13px] py-2 pb-safe lg:hidden"
          >
            <Button className={primaryStyle} onClick={handleAddToCart} disabled={!remaining || isAdding}>
              <span>{purchaseLabel}</span>
              {remaining > 0 && !isAdding && (
                <span className="min-w-0 truncate border-l border-current/40 pl-2">
                  {selected ? selected.name : totalPrice}
                </span>
              )}
            </Button>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}
