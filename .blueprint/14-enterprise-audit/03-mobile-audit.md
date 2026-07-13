# Auditoría de Experiencia Móvil (03-mobile-audit.md)

Este documento detalla la auditoría de gestos, áreas táctiles y drawers interactivos para teléfonos inteligentes.

---

## Hallazgos en Dispositivos Móviles

### 1. Zonas Activas de Botones (Touch Targets)
* **Problema: Enlaces de Talla muy Pequeños**:
  * *Ubicación*: [ProductVariants](file:///c:/Users/Usuario/Desktop/nezus-website-main/features/products/product-variants.tsx)
  * *Descripción*: Los selectores de talla del anillo son botones circulares de menos de 28px de diámetro. La guía de accesibilidad de Apple y Google exige un mínimo de 44px de área interactiva para evitar clics erróneos.
  * *Impacto*: Alto.
  * *Severidad*: Alto.
  * *Solución*: Incrementar el padding invisible en los elementos circulares a un área mínima de 44x44px.

### 2. Colisión de Gestos (Swipe Conflicts)
* **Problema: Conflicto entre Slider de Home y Gestos del Navegador**:
  * *Ubicación*: [VideoGallery](file:///c:/Users/Usuario/Desktop/nezus-website-main/features/video-commerce/components/video-gallery.tsx)
  * *Descripción*: El carrusel horizontal de videos compite con el gesto de deslizar hacia atrás de Safari en iOS. Si la usuaria inicia el arrastre cerca del borde izquierdo, la app web recarga o navega hacia atrás involuntariamente.
  * *Impacto*: Medio.
  * *Severidad*: Medio.
  * *Solución*: Añadir un margen inactivo de 16px en los bordes laterales externos del contenedor del slider móvil.
