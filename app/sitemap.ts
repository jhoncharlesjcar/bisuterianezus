import type { MetadataRoute } from "next"
import { createPublicClient } from "@/lib/supabase/server"
import { getShopCategories, getSiteUrl } from "@/lib/catalog-server"
import { categoryHref, isBaseCategory } from "@/lib/catalog"

// Rebuilt every hour: products, categories and Studio pages come from the database
export const revalidate = 3600

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const supabase = createPublicClient()
  const baseUrl = await getSiteUrl()
  const now = new Date()

  const staticRoutes: MetadataRoute.Sitemap = [
    { path: "", priority: 1, changeFrequency: "daily" as const },
    { path: "/tienda", priority: 0.9, changeFrequency: "daily" as const },
    { path: "/nosotros", priority: 0.5, changeFrequency: "monthly" as const },
    { path: "/club-nezus", priority: 0.5, changeFrequency: "monthly" as const },
    { path: "/libro-reclamaciones", priority: 0.2, changeFrequency: "yearly" as const },
    { path: "/terminos", priority: 0.2, changeFrequency: "yearly" as const },
    { path: "/politica-privacidad", priority: 0.2, changeFrequency: "yearly" as const },
  ].map(({ path, priority, changeFrequency }) => ({ url: `${baseUrl}${path}`, lastModified: now, changeFrequency, priority }))

  // Visible products only (the public client cannot read drafts or archived pieces)
  const [{ data: products }, categories, { data: pages }] = await Promise.all([
    supabase.from("products").select("slug, updated_at"),
    getShopCategories().catch(() => []),
    supabase.from("studio_pages").select("slug, updated_at").eq("status", "published"),
  ])

  const productRoutes: MetadataRoute.Sitemap = (products ?? []).map((p) => ({
    url: `${baseUrl}/producto/${p.slug}`,
    lastModified: p.updated_at ? new Date(p.updated_at) : now,
    changeFrequency: "weekly",
    priority: 0.7,
  }))

  // Base categories have their own page; collections are the shop filtered by them
  // (getShopCategories already leaves out collections without visible products)
  const categoryRoutes: MetadataRoute.Sitemap = categories.map((c) => ({
    url: `${baseUrl}${categoryHref(c.slug)}`,
    lastModified: now,
    changeFrequency: "weekly",
    priority: isBaseCategory(c.slug) ? 0.8 : 0.6,
  }))

  const studioRoutes: MetadataRoute.Sitemap = (pages ?? []).map((p) => ({
    url: `${baseUrl}/${p.slug}`,
    lastModified: p.updated_at ? new Date(p.updated_at) : now,
    changeFrequency: "weekly",
    priority: 0.6,
  }))

  return [...staticRoutes, ...categoryRoutes, ...productRoutes, ...studioRoutes]
}
