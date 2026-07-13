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
import { CookieBanner } from "@/components/layout/cookie-banner"
import { createClient, createPublicClient } from "@/lib/supabase/server"
import { VideoGallery } from "@/features/video-commerce/components/video-gallery"

export const revalidate = 3600 // 1 hour

export default async function Home() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Organization",
    "name": "Nezus Bisutería",
    "url": "https://nezusbisuteria.com",
    "logo": "https://nezusbisuteria.com/icon.png",
    "sameAs": [
      "https://instagram.com/bisuterianezus",
      "https://www.facebook.com/share/1GAMLHfNR1/",
      "https://tiktok.com/@bisuteria.nezus"
    ],
    "contactPoint": {
      "@type": "ContactPoint",
      "telephone": "+51935128673",
      "contactType": "customer service",
      "areaServed": "PE",
      "availableLanguage": "Spanish"
    }
  }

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

      formattedVideos = [
        {
          id: "mock-video-1",
          title: "Pulsera Ojo de Gato con dije San Benito - Resplandor Artesanal",
          source: "custom",
          video_url: "https://res.cloudinary.com/dn36m0jer/video/upload/f_auto,q_auto/v1771803952/nezus/videos/Generate_a_video_202602212203.mp4",
          thumbnail_url: "https://res.cloudinary.com/dn36m0jer/image/upload/v1771386099/nezus/products/img-20251121-wa0243.jpg",
          status: "published",
          products: fallbackProducts.slice(0, 2)
        },
        {
          id: "mock-video-2",
          title: "Aretes Mariposa Caleidoscopio - Bisutería Fina Nezus",
          source: "custom",
          video_url: "https://res.cloudinary.com/dn36m0jer/video/upload/f_auto,q_auto/v1771803957/nezus/videos/Generate_a_video_202602212221.mp4",
          thumbnail_url: "https://res.cloudinary.com/dn36m0jer/image/upload/v1771386111/nezus/products/img-20251121-wa0252.jpg",
          status: "published",
          products: fallbackProducts.slice(1, 3)
        },
        {
          id: "mock-video-3",
          title: "Colección Estelar - Gargantilla y Aretes Combinados",
          source: "custom",
          video_url: "https://res.cloudinary.com/dn36m0jer/video/upload/f_auto,q_auto/v1771803955/nezus/videos/Generate_a_video_202602212208.mp4",
          thumbnail_url: "https://res.cloudinary.com/dn36m0jer/image/upload/v1771386092/nezus/products/christmas-tree-earrings-1.jpg",
          status: "published",
          products: fallbackProducts.slice(0, 3)
        }
      ]
    }
  } catch (err) {
    console.error("Error loading Video Commerce on homepage:", err)
    
    // Safety fallback in case of connection exceptions
    try {
      const supabase = createPublicClient()
      const { data: dbProducts } = await supabase
        .from("products")
        .select("*")
        .eq("in_stock", true)
        .limit(3)

      const fallbackProducts = dbProducts || []

      formattedVideos = [
        {
          id: "mock-video-1",
          title: "Pulsera Ojo de Gato con dije San Benito - Resplandor Artesanal",
          source: "custom",
          video_url: "https://res.cloudinary.com/dn36m0jer/video/upload/f_auto,q_auto/v1771803952/nezus/videos/Generate_a_video_202602212203.mp4",
          thumbnail_url: "https://res.cloudinary.com/dn36m0jer/image/upload/v1771386099/nezus/products/img-20251121-wa0243.jpg",
          status: "published",
          products: fallbackProducts.slice(0, 2)
        },
        {
          id: "mock-video-2",
          title: "Aretes Mariposa Caleidoscopio - Bisutería Fina Nezus",
          source: "custom",
          video_url: "https://res.cloudinary.com/dn36m0jer/video/upload/f_auto,q_auto/v1771803957/nezus/videos/Generate_a_video_202602212221.mp4",
          thumbnail_url: "https://res.cloudinary.com/dn36m0jer/image/upload/v1771386111/nezus/products/img-20251121-wa0252.jpg",
          status: "published",
          products: fallbackProducts.slice(1, 3)
        },
        {
          id: "mock-video-3",
          title: "Colección Estelar - Gargantilla y Aretes Combinados",
          source: "custom",
          video_url: "https://res.cloudinary.com/dn36m0jer/video/upload/f_auto,q_auto/v1771803955/nezus/videos/Generate_a_video_202602212208.mp4",
          thumbnail_url: "https://res.cloudinary.com/dn36m0jer/image/upload/v1771386092/nezus/products/christmas-tree-earrings-1.jpg",
          status: "published",
          products: fallbackProducts.slice(0, 3)
        }
      ]
    } catch (innerErr) {
      console.error("Critical inner error setting fallback videos:", innerErr)
    }
  }

  return (
    <main className="min-h-screen">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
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
      <CookieBanner />
    </main>
  )
}
