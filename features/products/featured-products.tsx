import { createPublicClient } from "@/lib/supabase/server"
import type { Product } from "@/lib/types"
import { FeaturedProductsContent } from "./featured-products-content"
import { serverCache, CACHE_KEYS, CACHE_TTL } from "@/lib/cache"

export async function FeaturedProducts() {
  // Check server-side cache first
  const cached = serverCache.get<Product[]>(CACHE_KEYS.FEATURED_PRODUCTS)
  if (cached) {
    return <FeaturedProductsContent products={cached} />
  }

  const supabase = createPublicClient()

  let products: Product[] = []

  try {
    const { data } = await supabase
      .from("products")
      .select("*")
      .eq("featured", true)
      .eq("in_stock", true)
      .limit(8)

    if (data) {
      products = data
      serverCache.set(CACHE_KEYS.FEATURED_PRODUCTS, products, CACHE_TTL.FEATURED_PRODUCTS)
    }
  } catch (err) {
    console.error("Error fetching featured products", err)
  }

  return <FeaturedProductsContent products={products} />
}

