import { Header } from "@/components/layout/header"
import { StorefrontLayoutWrapper } from "@/components/layout/storefront-sections"
import { Hero } from "@/features/brand/hero"
import { CategoryGrid } from "@/features/products/category-grid"
import { FeaturedProducts } from "@/features/products/featured-products"
import { About } from "@/features/brand/about"
import { Lookbook } from "@/features/brand/lookbook"
import { OctagonCollection } from "@/features/brand/octagon-collection"
import { Testimonials } from "@/features/brand/testimonials"
import { Contact } from "@/features/brand/contact"
import { createPublicClient } from "@/lib/supabase/server"
import { VideoGallery } from "@/features/video-commerce/components/video-gallery"
import { getFallbackVideos } from "@/lib/fallback-videos"
import { HomepageSnap } from "@/components/layout/homepage-snap"
import { getStoreContact } from "@/lib/store-contact-server"
import { organizationJsonLd } from "@/lib/store-contact"
import { getSiteUrl } from "@/lib/catalog-server"
import { getPublishedConfig } from "@/lib/studio-config-server"

export const revalidate = 300 // 5 minutes — faster Studio content propagation (PF-02)

export default async function Home() {
  // Same contact details as the footer; Studio → SEO → Organization Schema can turn it off
  const { seo } = await getPublishedConfig()
  const jsonLd = seo?.jsonLdOrganization === false ? null : organizationJsonLd(await getStoreContact(), await getSiteUrl())

  let formattedVideos: any[] = []
  try {
    const supabase = createPublicClient()
    const { data: dbVideos } = await supabase
      .from("videos")
      .select(`
        *,
        video_products (
          sort_order,
          product:products (*)
        )
      `)
      .eq("status", "published")
      .lte("publish_at", new Date().toISOString())
      .order("publish_at", { ascending: false })

    formattedVideos = (dbVideos || []).map((video: any) => {
      const sortedProducts = (video.video_products || [])
        .sort((a: any, b: any) => a.sort_order - b.sort_order)
        .map((vp: any) => ({
          sort_order: vp.sort_order,
          ...vp.product
        }))

      return {
        id: video.id,
        title: video.title,
        source: video.source || 'tiktok',
        video_url: video.video_url || '',
        external_id: video.external_id || '',
        thumbnail_url: video.thumbnail_url,
        status: video.status,
        publish_at: video.publish_at,
        created_at: video.created_at,
        products: sortedProducts
      }
    })

    // Fallback mock videos if database is empty or not created yet
    if (formattedVideos.length === 0) {
      const { data: dbProducts } = await supabase
        .from("products")
        .select("*")
        .eq("in_stock", true)
        .limit(3)

      const fallbackProducts = dbProducts || []
      formattedVideos = getFallbackVideos(fallbackProducts)
    }
  } catch (err) {
    console.error("Error loading Video Commerce on homepage:", err)
    // Single fallback — avoid retrying Supabase if it already failed (ST-04)
    formattedVideos = getFallbackVideos([])
  }

  return (
    <main className="min-h-screen">
      {jsonLd && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
        />
      )}
      <HomepageSnap />
      <Header />
      <StorefrontLayoutWrapper
        hero={<Hero />}
        collections={<CategoryGrid />}
        products={<FeaturedProducts />}
        about={<About />}
        lookbook={<Lookbook />}
        promotions={<OctagonCollection />}
        videoCommerce={formattedVideos.length > 0 ? <VideoGallery videos={formattedVideos} /> : null}
        testimonials={<Testimonials />}
        newsletter={<Contact />}
      />
    </main>
  )
}
