# Auditoría de Experiencia de Usuario - UX (02-ux-audit.md)

Este documento identifica los puntos de fricción, usabilidad y flujos de navegación en Nezus.

---

## Hallazgos de Experiencia y Flujo

### 1. Filtros del Catálogo
* **Problema: Filtros Colapsables Confusos**:
  * *Ubicación*: [CatalogFilters](file:///c:/Users/Usuario/Desktop/nezus-website-main/features/products/catalog-filters.tsx)
  * *Descripción*: La barra lateral de filtrado (por precio, categoría o metal) no expone visualmente si un filtro se encuentra activo o colapsado, obligando al usuario a hacer clics extra.
  * *Impacto*: Medio.
  * *Severidad*: Medio.
  * *Solución*: Mostrar badges discretos en las cabeceras de categorías de filtros activos e incorporar micro-flechas rotativas de estado.

### 2. Galería de Fotos en Ficha de Producto
* **Problema: Falta de Zoom Táctil (Pinch-to-zoom)**:
  * *Ubicación*: [ProductGallery](file:///c:/Users/Usuario/Desktop/nezus-website-main/features/products/product-gallery.tsx)
  * *Descripción*: En pantallas de smartphones, las usuarias intentan hacer pinza para ampliar los detalles de los engastes de las joyas artesanas, pero el carrusel bloquea el gesto, rompiendo la expectativa táctil.
  * *Impacto*: Alto.
  * *Severidad*: Alto.
  * *Solución*: Implementar un visualizador modal de alta definición que soporte gestos nativos de arrastre y ampliación (pinch-to-zoom).

### 3. Cajón de Compra Rápida en Video Commerce
* **Problema: Cierre Accidental de Cajón**:
  * *Ubicación*: [VideoCard](file:///c:/Users/Usuario/Desktop/nezus-website-main/features/video-commerce/components/video-card.tsx)
  * *Descripción*: Al deslizar el dedo hacia abajo en el overlay del reproductor para ver la descripción de un producto, la interfaz del drawer se cierra por completo, forzando a reabrirla.
  * *Impacto*: Alto.
  * *Severidad*: Alto.
  * *Solución*: Bloquear el cierre por arrastre vertical si el usuario está haciendo scroll dentro del listado interno de joyas vinculadas.
