import { Suspense } from "react"
import { Loader2 } from "lucide-react"
import { createPublicClient } from "@/lib/supabase/server"
import { TiendaContent } from "./tienda-content"

export const revalidate = 60 // ISR: revalidate every 60 seconds

export default async function TiendaPage() {
  const supabase = createPublicClient()

  // Fetch initial products
  const { data: initialProducts } = await supabase
    .from("products")
    .select("*, category:categories!products_category_id_fkey(*)")
    .order("featured", { ascending: false })
    .order("created_at", { ascending: false })
    .limit(24)

  // Fetch initial categories
  const { data: initialCategories } = await supabase
    .from("categories")
    .select("*")
    .in("slug", [
      "aretes",
      "collares",
      "pulseras",
      "carteras",
      "resplandor-estival",
      "elegancia-nocturna",
      "geometria-del-lujo",
      "coleccion-estelar",
      "edicion-limitada",
    ])
    .order("name")

  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center bg-[#f2efe9]">
          <Loader2
            className="h-8 w-8 animate-spin text-black"
            strokeWidth={1}
          />
        </div>
      }
    >
      <TiendaContent
        initialProducts={initialProducts || []}
        initialCategories={initialCategories || []}
      />
    </Suspense>
  )
}
