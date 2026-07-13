# Animaciones de Tarjetas (card-animations.md)

Las tarjetas de joyas artesanales del catálogo deben responder al contacto del cursor de forma discreta y táctil.

---

## Directrices de Interacción de Tarjetas

### 1. El Hover de Profundidad Visual
* Al colocar el cursor sobre una tarjeta de producto, la imagen realiza un zoom interno extremadamente sutil (máximo 1.05x de escala) y continuo en un lapso de 400ms, simulando que la joya se aproxima al cliente.
* La opacidad del precio o título secundario puede cambiar levemente de tono para indicar foco de selección de forma discreta.

### 2. Lo que queda Prohibido
* Prohibido levantar las tarjetas físicamente mediante sombras pesadas simuladas en CSS, desplazamientos verticales toscos o giros 3D. Las tarjetas permanecen planas y estables en la grilla del catálogo.
