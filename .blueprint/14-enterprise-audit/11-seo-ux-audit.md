# Auditoría de SEO UX (11-seo-ux-audit.md)

Este documento detalla la calidad y la jerarquía de los encabezados, datos estructurados y la indexación orgánica en Nezus.

---

## Hallazgos de SEO UX

### 1. Incoherencia en Jerarquía de Encabezados (Headings)
* **Problema: Múltiples Etiquetas H1 en una Sola Página**:
  * *Ubicación*: [Home](file:///c:/Users/Usuario/Desktop/nezus-website-main/app/page.tsx)
  * *Descripción*: La página principal de la tienda renderiza más de una etiqueta `<h1>` (una para el logotipo y otra en el texto de campaña del banner de bienvenida), desorientando a los rastreadores de motores de búsqueda.
  * *Impacto*: Bajo.
  * *Severidad*: Medio.
  * *Solución*: Limitar el sitio a un único `<h1>` por página (preferiblemente el texto de la marca) y estructurar los titulares secundarios como `<h2>` y `<h3>`.

### 2. Marcado Semántico Deficiente en Joyas del Lookbook
* **Problema: Ausencia de Schema Product en Carruseles Dinámicos**:
  * *Ubicación*: [VideoCard](file:///c:/Users/Usuario/Desktop/nezus-website-main/features/video-commerce/components/video-card.tsx)
  * *Descripción*: Los productos enlazados a los videos de campaña e integrados en la página principal se cargan sin microdatos estructurados de oferta, impidiendo que Google identifique estas asociaciones de catálogo.
  * *Impacto*: Medio.
  * *Severidad*: Medio.
  * *Solución*: Envolver la lista de productos asociados en microformatos JSON-LD de tipo `Product` y `Offer`.
