# Video Commerce Studio (07-video-commerce-studio.md)

Este documento especifica el comportamiento funcional del **Video Commerce Studio**, el centro de control del contenido dinámico multicanal en Nezus.

---

## 1. Conectividad y Abstracción de Fuentes

El estudio permite agregar videos indicando un título de campaña, la URL del recurso y seleccionando la plataforma original:

* **TikTok Video**: Extrae el ID y procesa el iframe interactivo embebido.
* **Instagram Reel**: Integra el reproductor de Reels para visualización vertical directa.
* **YouTube Short**: Integra shorts embebidos adaptando controles de mute.
* **Video Propio**: Carga directa de ficheros multimedia WebM/MP4 reproducidos nativamente en HTML5.

---

## 2. Modos de Visualización en el Storefront

El sistema de Video Commerce Studio ofrece 4 modos de renderizado interactivos seleccionables por la administradora desde el editor visual:

### A. Modo Carrusel (Carousel)
* Fila horizontal fluida en la que las tarjetas de video se desplazan mediante swipe táctil. Al pulsar sobre cualquier video, se abre el cajón de joyas flotantes vinculadas.

### B. Modo Story (Stories)
* Círculos flotantes de miniatura en la parte superior del catálogo (similar a Instagram). Al pulsarlos, se activa una visualización a pantalla completa en la que el usuario puede saltar entre videos con toques en los bordes laterales y añadir joyas directo al carrito.

### C. Modo Editorial
* Integración asimétrica de video a doble columna al lado de descripciones poéticas de marca o imágenes fijas lifestyle, simulando una página de revista activa.

### D. Modo Fullscreen
* Formato inmersivo que cubre por completo el viewport. Ideal para campañas especiales de lanzamientos de colecciones donde el video es el centro absoluto de la experiencia.
