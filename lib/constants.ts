import type { Category, Product } from "@/lib/types"

export const categoryImages: Record<string, string> = {
    aretes: "/images/banners/aretes-banner-premium.png",
    collares: "/images/banners/collares-banner-premium.png",
    pulseras: "/images/banners/pulseras-banner-premium.png",
    carteras: "/images/banners/carteras-banner-premium.png",
}

export const fallbackCategories: Category[] = [
    {
        id: "1",
        name: "Aretes",
        slug: "aretes",
        image_url: categoryImages.aretes,
        created_at: new Date().toISOString(),
    },
    {
        id: "2",
        name: "Collares",
        slug: "collares",
        image_url: categoryImages.collares,
        created_at: new Date().toISOString(),
    },
    {
        id: "3",
        name: "Pulseras",
        slug: "pulseras",
        image_url: categoryImages.pulseras,
        created_at: new Date().toISOString(),
    },
    {
        id: "4",
        name: "Carteras",
        slug: "carteras",
        image_url: categoryImages.carteras,
        created_at: new Date().toISOString(),
    },
]

export const upcomingCarterasProducts: Product[] = [
  {
    id: "cartera-1",
    name: "Cartera Tote Monograma Nezus",
    slug: "cartera-tote-monograma-nezus",
    price: 480,
    image_url: "https://images.unsplash.com/photo-1584917865442-de89df76afd3?q=80&w=1000&auto=format&fit=crop",
    in_stock: false,
    stock_quantity: 0,
    low_stock_threshold: 2,
    featured: true,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: "cartera-2",
    name: "Mini Clutch Cristal Octagon",
    slug: "mini-clutch-cristal-octagon",
    price: 350,
    image_url: "https://images.unsplash.com/photo-1566150905458-1bf1fc113f0d?q=80&w=1000&auto=format&fit=crop",
    in_stock: false,
    stock_quantity: 0,
    low_stock_threshold: 2,
    featured: true,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: "cartera-3",
    name: "Crossbody Cuero Artesanal",
    slug: "crossbody-cuero-artesanal",
    price: 390,
    image_url: "https://images.unsplash.com/photo-1548036328-c9fa89d128fa?q=80&w=1000&auto=format&fit=crop",
    in_stock: false,
    stock_quantity: 0,
    low_stock_threshold: 2,
    featured: false,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: "cartera-4",
    name: "Bolso Satchel Lujo Silencioso",
    slug: "bolso-satchel-lujo-silencioso",
    price: 520,
    image_url: "https://images.unsplash.com/photo-1590874103328-eac38a683ce7?q=80&w=1000&auto=format&fit=crop",
    in_stock: false,
    stock_quantity: 0,
    low_stock_threshold: 2,
    featured: false,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: "cartera-5",
    name: "Cartera de Mano Perlas & Seda",
    slug: "cartera-de-mano-perlas-seda",
    price: 420,
    image_url: "https://images.unsplash.com/photo-1598532163257-ae3c6b2524b6?q=80&w=1000&auto=format&fit=crop",
    in_stock: false,
    stock_quantity: 0,
    low_stock_threshold: 2,
    featured: true,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: "cartera-6",
    name: "Bolsito Baguette Elegancia Dorada",
    slug: "bolsito-baguette-elegancia-dorada",
    price: 310,
    image_url: categoryImages.carteras,
    in_stock: false,
    stock_quantity: 0,
    low_stock_threshold: 2,
    featured: false,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
]

// Existing guest bags may still contain a preview with the old simulated stock.
export function isUpcomingPiece(product: Pick<Product, "id">) {
  return upcomingCarterasProducts.some(preview => preview.id === product.id)
}
