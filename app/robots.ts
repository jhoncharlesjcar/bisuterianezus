import type { MetadataRoute } from "next"
import { getSiteUrl } from "@/lib/catalog-server"

export default async function robots(): Promise<MetadataRoute.Robots> {
  const baseUrl = await getSiteUrl()
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      // Private, transactional or duplicate pages: not useful in search results
      disallow: [
        "/admin",
        "/api/",
        "/perfil",
        "/favoritos",
        "/checkout",
        "/pedido-confirmado",
        "/login",
        "/registro",
        "/buscar",
        "/*?*studio_preview=",
      ],
    },
    sitemap: `${baseUrl}/sitemap.xml`,
    host: baseUrl,
  }
}
