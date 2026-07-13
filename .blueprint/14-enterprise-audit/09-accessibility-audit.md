# Auditoría de Accesibilidad (09-accessibility-audit.md)

Este documento detalla el cumplimiento de las pautas de accesibilidad WCAG 2.1 AA en Nezus.

---

## Hallazgos de Accesibilidad

### 1. Foco de Teclado Invisible (Invisible Keyboard Focus)
* **Problema: Ausencia de Anillos de Foco**:
  * *Ubicación*: [Header](file:///c:/Users/Usuario/Desktop/nezus-website-main/components/layout/header.tsx) y [VideoCard](file:///c:/Users/Usuario/Desktop/nezus-website-main/features/video-commerce/components/video-card.tsx)
  * *Descripción*: Al navegar por la tienda mediante la tecla Tab, los botones de ver joyas, menús superiores y elementos interactivos carecen de un indicador de foco visual (`focus-visible`).
  * *Impacto*: Alto.
  * *Severidad*: Crítico.
  * *Solución*: Implementar anillos de foco estilizados mediante bordes dorados delgados (`focus-visible:ring-1 focus-visible:ring-[#D4AF37] focus-visible:ring-offset-1`).

### 2. Atributos de Control de Lectura Faltantes
* **Problema: Iframe de Video Commerce sin Título ARIA**:
  * *Ubicación*: [VideoCard](file:///c:/Users/Usuario/Desktop/nezus-website-main/features/video-commerce/components/video-card.tsx)
  * *Descripción*: Los iframes insertados de TikTok, Instagram y YouTube Shorts carecen del atributo `title` descriptivo, impidiendo que los lectores de pantalla anuncien el contenido multimedia.
  * *Impacto*: Medio.
  * *Severidad*: Alto.
  * *Solución*: Inyectar un título descriptivo dinámico basado en la propiedad `video.title` en cada tag `iframe`.
