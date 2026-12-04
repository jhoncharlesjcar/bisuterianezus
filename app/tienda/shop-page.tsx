// Server render shared by /tienda and the base category pages (/aretes, /collares…):
// first page of products, real total and the categories the store shows.
import { Suspense } from "react"
import type { Metadata } from "next"
import { Loader2 } from "lucide-react"
import { TiendaContent } from "@/app/tienda/tienda-content"
import { getShopFirstPage } from "@/lib/catalog-server"
import { upcomingCarterasProducts } from "@/lib/constants"
import type { Product } from "@/lib/types"

const COPY: Record<string, { title: string; description: string }> = {
  tienda: {
    title: "Tienda",
    description: "Aretes, collares, pulseras y colecciones de bisutería fina Nezus. Envíos a todo el Perú.",
  },
  aretes: {
    title: "Aretes",
    description: "Aretes de bisutería fina Nezus: diseños artesanales para cada ocasión. Envíos a todo el Perú.",
  },
  collares: {
    title: "Collares",
    description: "Collares de bisutería fina Nezus, hechos para destacar con elegancia. Envíos a todo el Perú.",
  },
  pulseras: {
    title: "Pulseras",
    description: "Pulseras de bisutería fina Nezus para combinar y regalar. Envíos a todo el Perú.",
  },
  carteras: {
    title: "Carteras",
    description: "Carteras Nezus: muy pronto. Regístrate para enterarte antes del lanzamiento.",
  },
}

export function shopMetadata(slug: keyof typeof COPY): Metadata {
  const { title, description } = COPY[slug]
  const path = slug === "tienda" ? "/tienda" : `/${slug}`
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: { title: `${title} | Nezus Bisutería`, description, url: path },
  }
}

export async function ShopPage({ category }: { category?: string }) {
  const { products, count, categories } = await getShopFirstPage(category)
  const isCarteras = category === "carteras" && products.length === 0
  const initialProducts = isCarteras ? (upcomingCarterasProducts as Product[]) : products

  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center bg-[#f2efe9]">
          <Loader2 className="h-8 w-8 animate-spin text-black" strokeWidth={1} aria-hidden="true" />
          <span className="sr-only">Cargando la tienda…</span>
        </div>
      }
    >
      <TiendaContent
        initialProducts={initialProducts}
        initialCount={isCarteras ? initialProducts.length : count}
        initialCategories={categories}
        defaultCategory={category}
      />
    </Suspense>
  )
}
