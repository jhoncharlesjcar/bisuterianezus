import { createPublicClient } from "@/lib/supabase/server"
import type { Product } from "@/lib/types"
import { FeaturedProductsContent } from "./featured-products-content"

/**
 * The home page is pre-rendered (ISR) and refreshed when the catalog changes
 * (refreshStorefront), so this reads the database directly: a cache in one server's memory
 * could put stale products back into a page regenerated on that server.
 */
export async function FeaturedProducts() {
  let products: Product[] = []

  try {
    const { data } = await createPublicClient()
      .from("products")
      .select("*")
      .eq("featured", true)
      .eq("in_stock", true)
      .limit(8)

    if (data) products = data
  } catch (err) {
    console.error("Error fetching featured products", err)
  }

  return <FeaturedProductsContent products={products} />
}
