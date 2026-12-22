"use client"

// Favorites for everyone: guests keep them in this browser and they join the account
// when signing in; signed-in customers see the ones saved in their account.

import Link from "next/link"
import { Loader2, MessageCircle } from "lucide-react"
import { Header } from "@/components/layout/header"
import { ProductGrid, catalogAction } from "@/features/products/product-grid"
import { useWishlist } from "@/lib/wishlist-context"
import { useAuth } from "@/lib/auth-context"
import { useBusinessWhatsApp } from "@/hooks/use-site-config"
import { formatPrice } from "@/lib/utils"
import type { Product } from "@/lib/types"

export default function FavoritosPage() {
  const { items, loading, loadError, retryLoad } = useWishlist()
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
    <div className="min-h-screen bg-(--surface-warm) text-black tracking-[0.025rem]">
      <Header variant="solid" />
      <main className="mx-auto max-w-[1920px] pt-[calc(var(--store-header,56px)+44px)] pb-20 lg:pt-[calc(var(--store-header,100px)+44px)]">
        <h1 className="collection-title px-4 text-center">Mis favoritos</h1>

        {loading ? (
          <div role="status" className="flex justify-center py-24">
            <Loader2 className="size-8 animate-spin" strokeWidth={1} aria-hidden />
            <span className="sr-only">Cargando favoritos…</span>
          </div>
        ) : loadError ? (
          <div className="px-4 py-20 text-center">
            <p role="alert" className="mb-8">No pudimos cargar tus favoritos.</p>
            <button className={catalogAction} onClick={retryLoad}>Volver a intentar</button>
          </div>
        ) : (
          <>
            <div className="mx-auto mt-5 max-w-2xl px-[13px] text-center lg:mt-12">
              <p className="text-base leading-[1.4] text-pretty">
                {products.length
                  ? user ? "Tus piezas guardadas en Nezus." : "Tus favoritos se guardan en este navegador."
                  : "Toca el corazón de una pieza para guardarla en tus favoritos."}
              </p>
              {whatsappHref ? (
                <a href={whatsappHref} target="_blank" rel="noopener noreferrer"
                  className={`${catalogAction} mt-8 gap-2`}>
                  <MessageCircle className="size-4 shrink-0" aria-hidden />
                  Pedir por WhatsApp
                </a>
              ) : (
                <Link href="/tienda" className={`${catalogAction} mt-8`}>Explorar la tienda</Link>
              )}
              {!user && (
                <p className="mt-3 text-[13px] leading-5 text-black/75 text-pretty">
                  <Link href="/login?redirect=/favoritos" className="inline-flex min-h-11 items-center underline underline-offset-2 hover:text-black focus-visible:outline-2">
                    Inicia sesión
                  </Link>{" "}
                  para verlos en otros dispositivos.
                </p>
              )}
            </div>
            <p aria-live="polite" className={products.length
              ? "mt-7 px-4 py-5 text-[13px] tabular-nums lg:mt-10 lg:px-7"
              : "mx-[13px] border-b border-black/20 pt-[68px] pb-20 text-center lg:pt-[116px]"}>
              {products.length === 0 ? "Tu lista de favoritos está vacía."
                : products.length === 1 ? "1 pieza guardada" : `${products.length} piezas guardadas`}
            </p>
            {products.length > 0 && <ProductGrid groups={products.map(product => [product])} />}
          </>
        )}
      </main>
    </div>
  )
}
