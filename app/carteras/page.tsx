import { Suspense } from "react";
import { Loader2 } from "lucide-react";
import { createPublicClient } from "@/lib/supabase/server";
import { TiendaContent } from "@/app/tienda/tienda-content";
import type { Product } from "@/lib/types";
import { upcomingCarterasProducts } from "@/lib/constants";

export const revalidate = 60; // ISR: revalidate every 60 seconds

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
