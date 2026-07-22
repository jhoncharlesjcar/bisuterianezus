import { MetadataRoute } from 'next'
import { createPublicClient } from '@/lib/supabase/server'

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const supabase = createPublicClient()
  const baseUrl = 'https://nezusbisuteria.com' // Cambiar por el dominio real en producción

  // 1. Páginas Estáticas
  const routes = [
    '',
    '/tienda',
    '/aretes',
    '/collares',
    '/pulseras',
    '/carteras',
    '/nosotros',
    '/club-nezus',
  ].map((route) => ({
    url: `${baseUrl}${route}`,
    lastModified: new Date(),
    changeFrequency: 'daily' as const,
    priority: route === '' ? 1 : 0.8,
  }))

  // 2. Productos Dinámicos
  const { data: products } = await supabase
    .from('products')
    .select('slug, updated_at')
    .eq('in_stock', true)

  const productRoutes = (products || []).map((product) => ({
    url: `${baseUrl}/producto/${product.slug}`,
    lastModified: new Date(product.updated_at),
    changeFrequency: 'weekly' as const,
    priority: 0.6,
  }))

  // 3. Categorías Dinámicas
  const { data: categories } = await supabase
    .from('categories')
    .select('slug')

  const categoryRoutes = (categories || []).map((category) => ({
    url: `${baseUrl}/tienda?category=${category.slug}`,
    lastModified: new Date(),
    changeFrequency: 'weekly' as const,
    priority: 0.7,
  }))

  return [...routes, ...productRoutes, ...categoryRoutes]
}
