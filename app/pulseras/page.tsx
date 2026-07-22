import { Suspense } from "react";
import { Loader2 } from "lucide-react";
import { createPublicClient } from "@/lib/supabase/server";
import { TiendaContent } from "@/app/tienda/tienda-content";

export const revalidate = 60; // ISR: revalidate every 60 seconds

export default async function PulserasPage() {
  const supabase = createPublicClient();

  // Fetch products for Pulseras category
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

  // Filter products for Pulseras category if present
  const pulserasProducts = (initialProducts || []).filter(
    (p) => p.category?.slug === "pulseras" || p.category_id === "3"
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
        initialProducts={pulserasProducts.length > 0 ? pulserasProducts : initialProducts || []}
        initialCategories={initialCategories || []}
        defaultCategory="pulseras"
      />
    </Suspense>
  );
}
