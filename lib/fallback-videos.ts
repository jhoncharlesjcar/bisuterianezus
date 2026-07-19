import type { Product } from "@/lib/types"

/**
 * Retorna los videos fallback con productos asociados cuando la DB está vacía o hay error.
 */
export function getFallbackVideos(products: Product[]) {
  return [
    {
      id: "mock-video-1",
      title: "Pulsera Ojo de Gato con dije San Benito - Resplandor Artesanal",
      source: "custom",
      video_url: "https://res.cloudinary.com/dn36m0jer/video/upload/f_auto,q_auto/v1771803952/nezus/videos/Generate_a_video_202602212203.mp4",
      thumbnail_url: "https://res.cloudinary.com/dn36m0jer/image/upload/v1771386099/nezus/products/img-20251121-wa0243.jpg",
      status: "published",
      products: products.slice(0, 2)
    },
    {
      id: "mock-video-2",
      title: "Aretes Mariposa Caleidoscopio - Bisutería Fina Nezus",
      source: "custom",
      video_url: "https://res.cloudinary.com/dn36m0jer/video/upload/f_auto,q_auto/v1771803957/nezus/videos/Generate_a_video_202602212221.mp4",
      thumbnail_url: "https://res.cloudinary.com/dn36m0jer/image/upload/v1771386111/nezus/products/img-20251121-wa0252.jpg",
      status: "published",
      products: products.slice(1, 3)
    },
    {
      id: "mock-video-3",
      title: "Colección Estelar - Gargantilla y Aretes Combinados",
      source: "custom",
      video_url: "https://res.cloudinary.com/dn36m0jer/video/upload/f_auto,q_auto/v1771803955/nezus/videos/Generate_a_video_202602212208.mp4",
      thumbnail_url: "https://res.cloudinary.com/dn36m0jer/image/upload/v1771386092/nezus/products/christmas-tree-earrings-1.jpg",
      status: "published",
      products: products.slice(0, 3)
    }
  ]
}
