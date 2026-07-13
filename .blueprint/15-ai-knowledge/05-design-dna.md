# 05-design-dna.md: ADN de Diseño y Movimiento Nezus

Este documento establece las especificaciones estilísticas y de animación (Luxury Motion) exigidas en la interfaz de **Nezus Bisutería**.

---

## 🎨 El Sistema de Diseño Visual

La estética de Nezus se define como **Minimalismo Editorial**. No empleamos contenedores con bordes pesados, sombras artificiales excesivas ni elementos ornamentales innecesarios.

### 📐 Sistema de Espaciados y Rejilla
* **Márgenes de Respiración (Pausa)**: Se exige un padding vertical mínimo de **120px** en desktop (y **80px** en móvil) entre secciones primarias para transmitir abundancia y calma.
* **Equilibrio Asimétrico**: Inspirado en revistas de alta costura, las imágenes de campaña y tarjetas de productos se distribuyen en grillas asimétricas con diferentes anchos y desalineaciones intencionales, rompiendo la monotonía de las rejillas de comercio electrónico simétricas tradicionales.
* **Diseño Mobile-First**: Los controles e interacciones táctiles se adaptan a un área de pulsación mínima de **48x48px** en el storefront responsivo.

---

## 💎 Filosofía de Luxury Motion (Sistema de Movimiento)

En Nezus, **ninguna animación existe solo porque "se ve bonita"**. Cada transición responde a una intención narrativa y debe sentirse refinada y sutil.

### 🚫 Movimientos y Prácticas Prohibidas (Banned)
* **Rebotes o Resortes (Bouncy Effects)**: Queda terminantemente prohibido cualquier efecto de vaivén de rebote juguetón en menús, botones, popups o elementos de información seria.
* **Escalados Exagerados**: Prohibido aplicar escalas superiores a **1.05x** en hovers sobre tarjetas o botones.
* **Giros 3D o Volteos (Flips)**: Queda prohibido girar en tres dimensiones las tarjetas de joyas para mostrar reversos o detalles.
* **Animaciones Lentas (>800ms)**: Cualquier transición que demore la acción de compra o lectura del cliente más allá de 800ms es considerada ruido visual y queda descartada.
* **Animaciones Simultáneas**: Evitar mover múltiples elementos inconexos al mismo tiempo en el viewport, previniendo la dispersión de la atención y caídas de rendimiento (frame drops).

### ✅ Movimientos y Pautas Obligatorias (Required)
* **Revelado mediante Máscaras (Clip-Path)**: Para imágenes de campaña y de producto, se priorizan barridos suaves de máscara de recorte (`clip-path`) que simulen el descorrer de un velo físico.
* **Aceleración por Hardware GPU**: Las animaciones fluidas deben operar exclusivamente alterando propiedades aceleradas por hardware (`transform` y `opacity`), garantizando una tasa constante de **60 FPS** en dispositivos móviles.
* **Fundidos Cruzados (Crossfades)**: Transiciones de opacidad lineal suave que denotan calidad táctil.
* **Parallax Imperceptible**: Fondos con efectos de desplazamiento muy ligeros para dar profundidad espacial sin agitar el contenido visual.
* **Hover de Luz y Foco**: Los hovers sobre botones o joyas deben limitarse a sutiles variaciones de opacidad de capa, cambios muy ligeros de iluminación o desenfoque selectivo.
* **Stagger Rítmico Uniforme**: Al cargar listados o grids, las tarjetas deben aparecer con un retraso secuencial uniforme muy breve (stagger) para guiar la mirada de forma ordenada y sofisticada.
