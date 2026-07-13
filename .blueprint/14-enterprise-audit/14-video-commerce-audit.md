# Auditoría de Video Commerce (14-video-commerce-audit.md)

Este documento analiza los problemas y fricciones detectados en la visualización de lookbooks interactivos y video commerce.

---

## Hallazgos de Video Commerce

### 1. Ausencia de Retardos de Carga Diferida (Lazy Loading)
* **Problema: Carga Síncrona de Múltiples Iframes de Video**:
  * *Ubicación*: [VideoGallery](file:///c:/Users/Usuario/Desktop/nezus-website-main/features/video-commerce/components/video-gallery.tsx)
  * *Descripción*: Al cargar el lookbook en la home, el sistema monta e inicializa todos los iframes (TikTok, Reels, YouTube Shorts) de forma simultánea. Esto penaliza severamente el ancho de banda y la CPU del visitante móvil.
  * *Impacto*: Alto.
  * *Severidad*: Crítico.
  * *Solución*: Renderizar solo la imagen de portada optimizada (thumbnail) y montar el iframe interactivo únicamente cuando la tarjeta del video ingrese al viewport del usuario (mediante Intersection Observer) o cuando sea pulsada activamente.

### 2. Alturas de Iframe Desproporcionadas en Móviles
* **Problema: Recorte de Controles de Compra**:
  * *Ubicación*: [VideoCard](file:///c:/Users/Usuario/Desktop/nezus-website-main/features/video-commerce/components/video-card.tsx)
  * *Descripción*: En pantallas de smartphones pequeños, la relación de aspecto del video (9:16) y la caja de controles inferior se encima con la barra de navegación del navegador (Safari/Chrome), haciendo inalcanzable el botón de ver joyas asociadas.
  * *Impacto*: Alto.
  * *Severidad*: Crítico.
  * *Solución*: Calcular dinámicamente la altura disponible restando los márgenes de sistema (`dvh` en lugar de `vh` o porcentajes rígidos).
