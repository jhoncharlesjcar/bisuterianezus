import { Suspense } from "react";
import { Loader2 } from "lucide-react";
import { createPublicClient } from "@/lib/supabase/server";
import { TiendaContent } from "@/app/tienda/tienda-content";
import type { Product } from "@/lib/types";

export const revalidate = 60; // ISR: revalidate every 60 seconds

// Upcoming Handbag Mock Products if 0 items in DB
const upcomingCarterasProducts: Product[] = [
  {
    id: "cartera-1",
    name: "Cartera Tote Monograma Nezus",
    slug: "cartera-tote-monograma-nezus",
    short_description: "Piel Vacuna & Herrajes Bañados en Oro 18K",
    description: "Espaciosa, elegante y confeccionada a mano por nuestros maestros artesanos. Perfecta para llevar el lujo cotidiano.",
    price: 480,
    compare_at_price: 550,
    image_url: "https://images.unsplash.com/photo-1584917865442-de89df76afd3?q=80&w=1000&auto=format&fit=crop",
    lifestyle_image_url: "https://images.unsplash.com/photo-1590874103328-eac38a683ce7?q=80&w=1000&auto=format&fit=crop",
    in_stock: true,
    stock_quantity: 10,
    low_stock_threshold: 2,
    featured: true,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: "cartera-2",
    name: "Mini Clutch Cristal Octagon",
    slug: "mini-clutch-cristal-octagon",
    short_description: "Seda Rígida & Incrustaciones de Cristal Fino",
    description: "Inspirada en la geometría sagrada del octágono. Diseñada para eventos nocturnos de alta costura.",
    price: 350,
    image_url: "https://images.unsplash.com/photo-1566150905458-1bf1fc113f0d?q=80&w=1000&auto=format&fit=crop",
    lifestyle_image_url: "https://images.unsplash.com/photo-1598532163257-ae3c6b2524b6?q=80&w=1000&auto=format&fit=crop",
    in_stock: true,
    stock_quantity: 10,
    low_stock_threshold: 2,
    featured: true,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: "cartera-3",
    name: "Crossbody Cuero Artesanal",
    slug: "crossbody-cuero-artesanal",
    short_description: "Piel Grabada con Textura Atelier",
    description: "Bandolera versátil con correa ajustable y compartimentos optimizados. La síntesis perfecta de practicidad y distinción.",
    price: 390,
    compare_at_price: 420,
    image_url: "https://images.unsplash.com/photo-1548036328-c9fa89d128fa?q=80&w=1000&auto=format&fit=crop",
    lifestyle_image_url: "https://images.unsplash.com/photo-1584917865442-de89df76afd3?q=80&w=1000&auto=format&fit=crop",
    in_stock: true,
    stock_quantity: 10,
    low_stock_threshold: 2,
    featured: false,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: "cartera-4",
    name: "Bolso Satchel Lujo Silencioso",
    slug: "bolso-satchel-lujo-silencioso",
    short_description: "Piel Lisa Italiana & Cierre Magnético",
    description: "Líneas puras, estructurada y sin estridencias. Transmite una elegancia atemporal y táctil.",
    price: 520,
    image_url: "https://images.unsplash.com/photo-1590874103328-eac38a683ce7?q=80&w=1000&auto=format&fit=crop",
    lifestyle_image_url: "https://images.unsplash.com/photo-1566150905458-1bf1fc113f0d?q=80&w=1000&auto=format&fit=crop",
    in_stock: true,
    stock_quantity: 10,
    low_stock_threshold: 2,
    featured: false,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: "cartera-5",
    name: "Cartera de Mano Perlas & Seda",
    slug: "cartera-de-mano-perlas-seda",
    short_description: "Asa Trenzada con Perlas Cultivadas",
    description: "Una joya en forma de bolso. Cada asa es engarzada individualmente combinando la joyería con la marroquinería de lujo.",
    price: 420,
    image_url: "https://images.unsplash.com/photo-1598532163257-ae3c6b2524b6?q=80&w=1000&auto=format&fit=crop",
    lifestyle_image_url: "https://images.unsplash.com/photo-1575032617751-6dface0060fe?q=80&w=1000&auto=format&fit=crop",
    in_stock: true,
    stock_quantity: 10,
    low_stock_threshold: 2,
    featured: true,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: "cartera-6",
    name: "Bolsito Baguette Elegancia Dorada",
    slug: "bolsito-baguette-elegancia-dorada",
    short_description: "Diseño Estilo 90s & Cadena Bañada en Oro",
    description: "Compacto y sofisticado para llevar al hombro. Diseñado para acompañar tus siluetas más elegantes.",
    price: 310,
    image_url: "https://images.unsplash.com/photo-1575032617751-6dface0060fe?q=80&w=1000&auto=format&fit=crop",
    lifestyle_image_url: "https://images.unsplash.com/photo-1548036328-c9fa89d128fa?q=80&w=1000&auto=format&fit=crop",
    in_stock: true,
    stock_quantity: 10,
    low_stock_threshold: 2,
    featured: false,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
];

export default async function CarterasPage() {
  const supabase = createPublicClient();

  // Fetch products for Carteras category if added in DB
  const { data: initialProducts } = await supabase
    .from("products")
    .select("*, category:categories!products_category_id_fkey(*)")
    .order("featured", { ascending: false })
    .order("created_at", { ascending: false });

  // Fetch initial categories
  const { data: initialCategories } = await supabase
    .from("categories")
    .select("*")
    .order("name");

  const carterasProducts = (initialProducts || []).filter(
    (p) => p.category?.slug === "carteras" || p.category_id === "4"
  );

  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center bg-[#faf8f5]">
          <Loader2 className="h-8 w-8 animate-spin text-black" strokeWidth={1} />
        </div>
      }
    >
      <TiendaContent
        initialProducts={carterasProducts.length > 0 ? carterasProducts : upcomingCarterasProducts}
        initialCategories={initialCategories || []}
        defaultCategory="carteras"
      />
    </Suspense>
  );
}
