"use client"

// Favorites for everyone: guests keep them in this browser and they join the account
// when signing in; signed-in customers see the ones saved in their account.

import Link from "next/link"
import { Heart, Loader2, MessageCircle } from "lucide-react"
import { Header } from "@/components/layout/header"
import { Button } from "@/components/ui/button"
import ProductCard from "@/features/products/product-card"
import { useWishlist } from "@/lib/wishlist-context"
import { useAuth } from "@/lib/auth-context"
import { useBusinessWhatsApp } from "@/hooks/use-site-config"
import { formatPrice } from "@/lib/utils"
import type { Product } from "@/lib/types"

export default function FavoritosPage() {
  const { items, loading } = useWishlist()
  const { user } = useAuth()
  const businessPhone = useBusinessWhatsApp()
  const products = items.map((i) => i.product).filter((p): p is Product => !!p)

  const whatsappHref = (() => {
    if (products.length === 0) return null
    const lines = products.map((p) => `• ${p.name} — ${formatPrice(p.price)}`).join("\n")
    const message = `¡Hola Nezus! Me gustaría comprar estas piezas de mis favoritos:\n\n${lines}\n\n¿Me ayudan a coordinar el pedido?`
    return `https://wa.me/${businessPhone}?text=${encodeURIComponent(message)}`
  })()

  return (
    <div className="min-h-screen flex flex-col bg-[#f2efe9]">
      <Header variant="solid" />
      <main className="flex-1 container mx-auto px-4 max-w-[1600px] pt-36 lg:pt-44 pb-20">
        <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-6 mb-10">
          <div>
            <h1 className="text-4xl md:text-5xl font-serif font-light text-black">Mis favoritos</h1>
            <p className="text-sm text-black/60 mt-3" aria-live="polite">
              {loading ? "Cargando…" : products.length === 1 ? "1 pieza guardada" : `${products.length} piezas guardadas`}
            </p>
          </div>
          {whatsappHref && (
            <Button
              asChild
              className="h-12 px-8 bg-black text-white border border-black hover:bg-white hover:text-black rounded-none uppercase tracking-widest text-[10px] font-medium"
            >
              <a href={whatsappHref} target="_blank" rel="noopener noreferrer">
                <MessageCircle className="w-4 h-4 mr-2" aria-hidden="true" />
                Pedir mis favoritos por WhatsApp
              </a>
            </Button>
          )}
        </div>

        {!user && products.length > 0 && (
          <p className="mb-8 border border-black/10 bg-white px-5 py-4 text-sm text-black/80">
            Tus favoritos se guardan en este navegador.{" "}
            <Link href="/login?redirect=/favoritos" className="underline underline-offset-4 text-black font-medium">
              Inicia sesión
            </Link>{" "}
            para verlos en todos tus dispositivos.
          </p>
        )}

        {loading && products.length === 0 ? (
          <div className="flex justify-center py-24" role="status">
            <Loader2 className="h-8 w-8 animate-spin text-black/60" strokeWidth={1} aria-hidden="true" />
            <span className="sr-only">Cargando favoritos…</span>
          </div>
        ) : products.length === 0 ? (
          <div className="flex flex-col items-center justify-center text-center py-24 border border-black/5 bg-white px-6">
            <div className="w-16 h-16 rounded-full bg-black/5 flex items-center justify-center mb-6">
              <Heart className="w-6 h-6 text-black/60" strokeWidth={1} aria-hidden="true" />
            </div>
            <h2 className="text-2xl font-serif font-light mb-2">Aún no guardas piezas</h2>
            <p className="text-black/60 font-light max-w-md mb-8">
              Toca el corazón de cualquier pieza para guardarla aquí y volver a ella cuando quieras.
            </p>
            <Button
              asChild
              className="h-12 px-8 bg-black text-white border border-black hover:bg-white hover:text-black rounded-none uppercase tracking-widest text-[10px] font-medium"
            >
              <Link href="/tienda">Explorar la tienda</Link>
            </Button>
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-2.5 sm:gap-4 md:gap-6 lg:gap-8">
            {products.map((product, index) => (
              <ProductCard key={product.id} product={product} index={index} />
            ))}
          </div>
        )}
      </main>
    </div>
  )
}
