# Evolución de Rendimiento - Performance (15-performance-evolution.md)

Para mantener la experiencia de lujo, Nezus debe cargar casi de forma instantánea. Este documento detalla la hoja de ruta de optimizaciones técnicas del frontend.

---

## Metas de Rendimiento Futuras

* **Fase 1: Renderizado Perimetral (Edge SSR)**:
  * Migrar el renderizado de la tienda a funciones Edge situadas en servidores cercanos al cliente (baja latencia física), disminuyendo el TTFB a menos de **100ms**.
* **Fase 2: Optimización de Bundles e Imágenes**:
  * Implementar carga de componentes diferida por interacción (Lazy Hydration) y optimización automatizada de videos en CDN perimetral.
  * Meta: Largest Contentful Paint (LCP) inferior a **1.5 segundos** de forma global.
