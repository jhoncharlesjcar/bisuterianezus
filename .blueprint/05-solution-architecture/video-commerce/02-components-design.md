# Diseño de Componentes (02-components-design.md)

Este documento detalla la jerarquía y tipología de componentes de React (RSC vs RCC) que conforman el módulo Video Commerce en el frontend de Nezus.

---

## 1. Jerarquía de Componentes

```
[RSC] VideoSection (Contenedor de Portada)
   │
   ├── [RSC] VideoGridSkeleton (Esqueleto de Carga)
   │
   └── [RCC] VideoGallerySlider (Deslizador de Videos)
          │
          ├── [RCC] VideoPlayerCard (Ficha del Reproductor)
          │      ├── [RCC] TikTokVideoEmbed (Iframe Aislado)
          │      └── [RCC] FlotingProductsOverlay (Joyas Flotantes)
          │
          └── [RCC] QuickCheckoutDrawer (Cajón de Compra Rápida)
```

---

## 2. Definición y Responsabilidad

* **VideoSection (Server Component)**:
  * Consulta de forma asíncrona la lista de videos y productos desde la base de datos de Supabase.
* **VideoGallerySlider (Client Component)**:
  * Controla la transición horizontal en computadoras o gestos verticales de deslizamiento (Swipe) en teléfonos celulares.
* **TikTokVideoEmbed (Client Component)**:
  * Renderiza de forma aislada el iframe con directivas de sandbox, manejando estados de play/pausa y disolvencias de carga.
