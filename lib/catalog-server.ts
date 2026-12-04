import "server-only"
import { createPublicClient } from "@/lib/supabase/server"
import { fallbackCategories, categoryImages } from "@/lib/constants"
import type { Category, Product } from "@/lib/types"
import { buildShopCategories, isBaseCategory, PAGE_SIZE, type ShopCategory } from "@/lib/catalog"

/** Categories and collections the store shows (public client: only visible products count) */
export async function getShopCategories(): Promise<ShopCategory[]> {
    const supabase = createPublicClient()
    const [{ data: categories, error }, { data: products }] = await Promise.all([
        supabase.from("categories").select("id, name, slug, description, image_url, created_at").order("name"),
        supabase.from("products").select("category_id, collection_id"),
    ])
    const rows = (!error && categories?.length ? categories : fallbackCategories) as Category[]
    // Keep the four base pages even if a row is missing in the database
    const withBase = [
        ...rows,
        ...fallbackCategories.filter((f) => !rows.some((c) => c.slug === f.slug)),
    ].map((c) => ({ ...c, image_url: categoryImages[c.slug] || c.image_url }))
    return buildShopCategories(withBase, products ?? [])
}

/** First page of the shop (or of one base category) for the server render */
export async function getShopFirstPage(categorySlug?: string): Promise<{
    products: Product[]
    count: number
    categories: ShopCategory[]
}> {
    const supabase = createPublicClient()
    const categories = await getShopCategories()
    let query = supabase
        .from("products")
        .select("*, category:categories!products_category_id_fkey(*)", { count: "exact" })
        .order("featured", { ascending: false })
        .order("created_at", { ascending: false })
        .range(0, PAGE_SIZE - 1)

    if (categorySlug && isBaseCategory(categorySlug)) {
        const cat = categories.find((c) => c.slug === categorySlug)
        // A base category without a database row has no products yet
        if (!cat || !/^[0-9a-f-]{36}$/i.test(cat.id)) return { products: [], count: 0, categories }
        query = query.eq("category_id", cat.id)
    }

    const { data, count } = await query
    return { products: (data as unknown as Product[]) ?? [], count: count ?? 0, categories }
}

/** Canonical site URL: Studio → SEO → canonical domain, or the production domain */
export async function getSiteUrl(): Promise<string> {
    const { getPublishedConfig } = await import("@/lib/studio-config-server")
    const config = await getPublishedConfig().catch(() => null)
    const domain = config?.seo?.canonicalDomain
    return (domain && domain.startsWith("http") ? domain : "https://nezusbisuteria.com").replace(/\/$/, "")
}
