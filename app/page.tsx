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

export const revalidate = 3600 // 1 hour

export default function Home() {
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
        testimonials={<Testimonials />}
        newsletter={<Contact />}
      />
      <CookieBanner />
    </main>
  )
}
