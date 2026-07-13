import { notFound } from 'next/navigation'
import { getPageBySlug } from '@/features/studio/actions/pages.actions'
import { Header } from "@/components/layout/header"
import { Hero } from "@/features/brand/hero"
import { CategoryGrid } from "@/features/products/category-grid"
import { FeaturedProducts } from "@/features/products/featured-products"
import { About } from "@/features/brand/about"
import { Lookbook } from "@/features/brand/lookbook"
import { OctagonCollection } from "@/features/brand/octagon-collection"
import { Testimonials } from "@/features/brand/testimonials"
import { Contact } from "@/features/brand/contact"
import { CookieBanner } from "@/components/layout/cookie-banner"
import { createPublicClient } from "@/lib/supabase/server"
import { VideoGallery } from "@/features/video-commerce/components/video-gallery"

export const revalidate = 60 // 1 minute revalidation for dynamic pages

interface DynamicPageProps {
  params: Promise<{ slug: string }>
}

export default async function DynamicPageRoute({ params }: DynamicPageProps) {
  const { slug } = await params
  
  // Exclude some static routes if they accidentally hit this catch-all
  const staticRoutes = ['admin', 'api', 'login', 'registro', 'tienda', 'nosotros']
  if (staticRoutes.includes(slug)) {
    return notFound()
  }

  const { data: page, success } = await getPageBySlug(slug)

  if (!success || !page) {
    return notFound()
  }

  const sections = (page.config?.sections as { type: string }[]) || []

  // Load videos for Video Commerce section if present
  let formattedVideos: any[] = []
  if (sections.some(s => s.type === 'videoCommerce')) {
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
    } catch (err) {
      console.error("Error loading Video Commerce on dynamic page:", err)
    }
  }

  // Map section types to their respective components
  const SECTION_COMPONENTS: Record<string, React.ReactNode> = {
    hero: <Hero />,
    collections: <CategoryGrid />,
    products: <FeaturedProducts />,
    about: <About />,
    lookbook: <Lookbook />,
    promotions: <OctagonCollection />,
    videoCommerce: <VideoGallery videos={formattedVideos} />,
    testimonials: <Testimonials />,
    newsletter: <Contact />,
  }

  return (
    <main className="min-h-screen">
      <Header />
      
      {/* Page Content */}
      <div className="pt-20"> {/* Offset for sticky header */}
        {sections.length > 0 ? (
          sections.map((section, index) => {
            const Component = SECTION_COMPONENTS[section.type]
            if (!Component) return null
            
            return (
              <div key={`${section.type}-${index}`}>
                {Component}
              </div>
            )
          })
        ) : (
          <div className="py-32 text-center text-black/50">
            Esta página no tiene contenido configurado.
          </div>
        )}
      </div>

      <CookieBanner />
    </main>
  )
}
