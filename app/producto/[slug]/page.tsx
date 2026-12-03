import { Metadata } from "next"
import { notFound } from "next/navigation"
import { createPublicClient } from "@/lib/supabase/server"
import { ProductDetails } from "@/features/products/product-details"
import { Header } from "@/components/layout/header"

import { ProductReviews } from "@/features/products/product-reviews"
import { WriteReviewForm } from "@/features/products/write-review-form"
import { Separator } from "@/components/ui/separator"
import { Suspense } from "react"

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
      title: "Producto no encontrado",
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
      url: `https://nezusbisuteria.com/producto/${product.slug}`,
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

  const product = dbProduct

  if (!product) {
    notFound()
  }

  const { data: dbRelated } = await supabase
    .from("products")
    .select("*, category:categories!products_category_id_fkey(*)")
    .eq("category_id", product.category_id)
    .neq("id", product.id)
    .limit(4)

  const relatedProducts = dbRelated || []

  const productJsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    "name": product.name,
    "image": product.image_url ? [product.image_url] : [],
    "description": product.description || `${product.name} - Bisutería artesanal de alta calidad`,
    "sku": product.sku || product.slug,
    "offers": {
      "@type": "Offer",
      "url": `https://nezusbisuteria.com/producto/${product.slug}`,
      "priceCurrency": "PEN",
      "price": product.price,
      "itemCondition": "https://schema.org/NewCondition",
      "availability": product.in_stock ? "https://schema.org/InStock" : "https://schema.org/OutOfStock"
    }
  }

  return (
    <div className="min-h-screen flex flex-col pt-20 md:pt-28 bg-[#f2efe9]">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(productJsonLd).replace(/</g, "\\u003c") }}
      />
      <Header variant="solid" />
      <main className="flex-1">
        <ProductDetails product={product} relatedProducts={relatedProducts} />

        {/* Reviews Section */}
        <section className="container mx-auto px-4 py-12">
          <div className="max-w-4xl mx-auto space-y-8">
            <div>
              <h2 className="text-2xl font-light mb-4">Escribe una Reseña</h2>
              <Suspense fallback={<div>Cargando formulario...</div>}>
                <WriteReviewForm
                  productId={product.id}
                />
              </Suspense>
            </div>

            <Separator />

            <div>
              <Suspense fallback={<div>Cargando reseñas...</div>}>
                <ProductReviews productId={product.id} />
              </Suspense>
            </div>
          </div>
        </section>


      </main>
    </div>
  )
}
