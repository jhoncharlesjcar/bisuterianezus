# Validación de SEO Técnico (09-seo-validation.md)

Este documento detalla las pautas de verificación para garantizar la visibilidad e indexado de la tienda de **Nezus Bisutería** en los motores de búsqueda.

---

## Directrices de Verificación de SEO

### 1. Metadatos y Datos Estructurados
* Auditar que cada página renderizada en el servidor inyecte un meta title descriptivo y una meta description única que no exceda los 160 caracteres.
* Verificar que en la página de producto se inyecten datos estructurados en formato JSON-LD detallando el precio, moneda, disponibilidad y valoraciones de las joyas para habilitar resultados enriquecidos (Rich Results) en Google.

### 2. Robots y Sitemaps
* Confirmar la existencia de un sitemap XML dinámico `/sitemap.xml` que auto-sincronice las URLs de catálogo y del CMS.
* Validar que el archivo `/robots.txt` restrinja el acceso a las sub-rutas administrativas `/admin/` para proteger la privacidad.
