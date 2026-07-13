# Flujo de Experiencia Interactiva (03-experience-flow.md)

Este documento especifica el comportamiento interactivo, controles táctiles y transiciones visuales del reproductor de video commerce de **Nezus Bisutería**.

---

## Comportamiento de la Interfaz (UX)

### 1. Navegación Móvil y Gestos
* **Deslizamiento Vertical (Swipe)**: En vista a pantalla completa de celular, el usuario puede deslizar hacia arriba o hacia abajo para transitar suavemente al siguiente o anterior video de la lista (simulando la navegación nativa de reels).
* **Pulsación Corta (Tap)**: Pausa o reanuda el bucle de video de forma limpia.
* **Doble Pulsación**: Guarda el producto en la lista de deseos (Wishlist) de forma rápida.

### 2. Estructura no Intrusiva
* Los enlaces y el botón de compra rápida flotan sutilmente en la parte inferior del video, utilizando transparencias de desenfoque de fondo (glassmorphism) y contrastes en beige HSL para no interferir con la visualización del video.
* El cajón lateral de compra rápida se despliega con transiciones fluidas de 300ms sin recargar la página.
