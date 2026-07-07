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

export const revalidate = 60 // 1 minute revalidation for dynamic pages

interface DynamicPageProps {
  params: Promise<{ slug: string }>
}

// Map section types to their respective components
const SECTION_COMPONENTS: Record<string, React.ReactNode> = {
  hero: <Hero />,
  collections: <CategoryGrid />,
  products: <FeaturedProducts />,
  about: <About />,
  lookbook: <Lookbook />,
  promotions: <OctagonCollection />,
  testimonials: <Testimonials />,
  newsletter: <Contact />,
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
