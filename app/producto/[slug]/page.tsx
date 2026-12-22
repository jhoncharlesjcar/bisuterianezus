import { getSiteUrl } from "@/lib/catalog-server"
import { getPublishedConfig } from "@/lib/studio-config-server"
import { Metadata } from "next"
import { upcomingCarterasProducts } from "@/lib/constants"
import { notFound, redirect } from "next/navigation"
import { createPublicClient } from "@/lib/supabase/server"
import { ProductDetails } from "@/features/products/product-details"
import { Header } from "@/components/layout/header"

import { ProductReviews } from "@/features/products/product-reviews"
import { WriteReviewForm } from "@/features/products/write-review-form"
import { priceRange } from "@/lib/variants"
import { complementaryPieces } from "@/lib/product-presentation"
import { categoryHref } from "@/lib/catalog"

export const revalidate = 300 // 5 minutes

export async function generateStaticParams() {
  const supabase = createPublicClient()
  const { data: products } = await supabase
    .from("products")
    .select("slug")

  return (products || []).map((product) => ({
    slug: product.slug,
  }))
}

interface PageProps {
  params: Promise<{ slug: string }>
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params
  const supabase = createPublicClient()

  const { data: product } = await supabase
    .from("products")
    .select("*, category:categories!products_category_id_fkey(*)")
    .eq("slug", slug)
    .single()

  if (!product) {
    return {
      title: upcomingCarterasProducts.find(piece => piece.slug === slug)?.name ?? "Producto no encontrado",
    }
  }

  // SEO from the admin (Productos → Generar SEO) wins over the automatic fallback
  const seoTitle = product.meta_title || `${product.name} | S/ ${Number(product.price).toFixed(2)}`
  const seoDescription = product.meta_description || product.description || `${product.name} - Bisutería artesanal de alta calidad Nezus. Compara y compra online en Perú.`

  return {
    title: seoTitle,
    description: seoDescription,
    openGraph: {
      type: "website",
      locale: "es_PE",
      url: `${await getSiteUrl()}/producto/${product.slug}`,
      siteName: "Nezus Bisutería",
      title: `${product.name} — S/ ${Number(product.price).toFixed(2)}`,
      description: product.description || `${product.name} - Bisutería artesanal de alta calidad`,
      images: product.image_url ? [{ url: product.image_url, width: 800, height: 1000, alt: product.name }] : [],
    },
    twitter: {
      card: "summary_large_image",
      title: `${product.name} — S/ ${Number(product.price).toFixed(2)}`,
      description: product.description || `${product.name} - Bisutería artesanal de alta calidad`,
      images: product.image_url ? [product.image_url] : [],
    },
  }
}

export default async function ProductPage({ params }: PageProps) {
  const { slug } = await params
  const supabase = createPublicClient()

  const { data: dbProduct } = await supabase
    .from("products")
    .select("*, category:categories!products_category_id_fkey(*)")
    .eq("slug", slug)
    .single()

  if (!dbProduct) {
    if (upcomingCarterasProducts.some(piece => piece.slug === slug)) {
      redirect(`/carteras?pieza=${encodeURIComponent(slug)}`)
    }
    notFound()
  }

  // Options of the piece (migration 20261209); without the table there are none
  const { data: variants } = await supabase
    .from("product_variants")
    .select("id, product_id, name, sku, price, stock_quantity, position, is_active")
    .eq("product_id", dbProduct.id)
    .eq("is_active", true)
    .order("position")
  const product = { ...dbProduct, variants: variants ?? [] }

  const { data: dbRelated } = await supabase
    .from("products")
    .select("*, category:categories!products_category_id_fkey(*)")
    .eq("category_id", product.category_id)
    .neq("id", product.id)
    .limit(8)

  const relatedProducts = complementaryPieces(product, dbRelated ?? [])

  // Approved reviews summary: shown next to the name and in Google's rich results
  const { data: ratings } = await supabase
    .from("reviews")
    .select("rating")
    .eq("product_id", product.id)
    .eq("status", "approved")
  const ratingValues = (ratings || []).map((r: { rating: number }) => Number(r.rating)).filter((n) => n >= 1 && n <= 5)
  const rating = ratingValues.length > 0
    ? { average: ratingValues.reduce((a, b) => a + b, 0) / ratingValues.length, count: ratingValues.length }
    : null

  const SITE = await getSiteUrl()
  const showProductSchema = (await getPublishedConfig()).seo?.jsonLdProduct !== false
  const breadcrumbJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    "itemListElement": [
      { "@type": "ListItem", "position": 1, "name": "Inicio", "item": SITE },
      { "@type": "ListItem", "position": 2, "name": "Tienda", "item": `${SITE}/tienda` },
      ...(product.category ? [{ "@type": "ListItem", "position": 3, "name": product.category.name, "item": `${SITE}${categoryHref(product.category.slug)}` }] : []),
      { "@type": "ListItem", "position": product.category ? 4 : 3, "name": product.name, "item": `${SITE}/producto/${product.slug}` },
    ],
  }

  const priceSpan = priceRange(product)
  const productJsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    "name": product.name,
    "image": [product.image_url, ...((product.gallery || []) as { url: string }[]).map((g) => g.url)].filter(Boolean),
    "brand": { "@type": "Brand", "name": "Nezus" },
    "description": product.description || `${product.name} - Bisutería artesanal de alta calidad`,
    "sku": product.sku || product.slug,
    // With options of different prices Google gets the range
    "offers": priceSpan.min !== priceSpan.max ? {
      "@type": "AggregateOffer",
      "url": `${SITE}/producto/${product.slug}`,
      "priceCurrency": "PEN",
      "lowPrice": priceSpan.min,
      "highPrice": priceSpan.max,
      "offerCount": product.variants.length,
      "availability": product.in_stock ? "https://schema.org/InStock" : "https://schema.org/OutOfStock"
    } : {
      "@type": "Offer",
      "url": `${SITE}/producto/${product.slug}`,
      "priceCurrency": "PEN",
      "price": priceSpan.min,
      "itemCondition": "https://schema.org/NewCondition",
      "availability": product.in_stock ? "https://schema.org/InStock" : "https://schema.org/OutOfStock"
    },
    ...(rating ? {
      "aggregateRating": {
        "@type": "AggregateRating",
        "ratingValue": Number(rating.average.toFixed(1)),
        "reviewCount": rating.count,
      },
    } : {}),
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#f2efe9]">
      {/* Studio → SEO → Product Schema can turn off the product data (the breadcrumb stays) */}
      {showProductSchema && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(productJsonLd).replace(/</g, "\\u003c") }}
        />
      )}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd).replace(/</g, "\\u003c") }}
      />
      <Header variant="solid" />
      <main className="flex-1 pt-[var(--store-header,56px)] lg:pt-[var(--store-header,100px)]">
        <ProductDetails product={product} relatedProducts={relatedProducts} rating={rating} />

        <section id="resenas" aria-labelledby="resenas-titulo" className="scroll-mt-20 bg-white px-[18px] py-[34px] font-sans text-sm leading-[1.4] tracking-[0.025rem] text-black md:px-[34px] md:py-12">
          <div className="mx-auto max-w-4xl" key={product.id}>
            <h2 id="resenas-titulo" className="mb-5 text-center font-serif text-[21px] font-medium leading-[1.2] tracking-normal md:mb-[30px] md:text-[30px]">
              Reseñas y valoraciones
            </h2>
            <ProductReviews productId={product.id} />
            <WriteReviewForm productId={product.id} productSlug={product.slug} />
          </div>
        </section>
      </main>
    </div>
  )
}
