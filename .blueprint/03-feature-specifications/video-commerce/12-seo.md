# SEO Técnico para Video Commerce (12-seo.md)

Este documento detalla el marcado semántico y las configuraciones técnicas requeridas para indexar los videos y aparecer en los resultados multimedia (Rich Results) de Google.

---

## Marcado Estructurado JSON-LD: VideoObject

Toda página que renderice un video en el servidor inyectará de forma obligatoria el bloque estructurado JSON-LD con el tipo `VideoObject` conteniendo:

```json
{
  "@context": "https://schema.org",
  "@type": "VideoObject",
  "name": "Aretes Filigrana Ocro Oro en Movimiento",
  "description": "Explora la caída de los aretes tallados a mano en bronce con baño de oro ocre.",
  "thumbnailUrl": "https://nezus.com/images/thumbnails/video123.jpg",
  "uploadDate": "2026-07-10T12:00:00Z",
  "contentUrl": "https://nezus.com/videos/video123.mp4",
  "embedUrl": "https://www.tiktok.com/embed/v2/123456789"
}
```

---

## Sitemap de Videos
Se agregará una sección especial al archivo `/sitemap.xml` especificando las etiquetas de video (`<video:video>`) para facilitar el rastreo rápido de los motores de búsqueda de Google Video.
