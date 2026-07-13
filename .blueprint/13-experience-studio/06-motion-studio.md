# Motion Studio (06-motion-studio.md)

Este documento detalla el comportamiento del **Motion Studio**, el panel de configuración de animaciones que rige el ritmo visual de Nezus.

---

## 1. Control del Ritmo Visual (Luxury Motion)

Para garantizar consistencia con las directrices de animación de Nezus, el Motion Studio permite calibrar la física del movimiento sin tocar código. Ofrece un conjunto de modificadores estéticos restringidos:

* **Efectos de Entrada (Reveals)**:
  * Control del deslizamiento y disolvencia al entrar un bloque. El sistema opera con máscaras suaves de barrido (`clip-path`) para simular la revelación de imágenes como si se tratara del descorrer de un velo fino.
* **Transiciones Editoriales**:
  * Simula el paso pausado de páginas de una revista impresa al navegar entre secciones del catálogo.
* **Scroll Parallax (Profundidad)**:
  * Factor de paralaje ajustable para imágenes y bloques de fondo para dar tridimensionalidad discreta. El desplazamiento se limita a factores imperceptibles (0.05 a 0.15) para evitar jank o fatiga visual.
* **Stagger Rítmico (Retrasos)**:
  * Ajuste de retardo suave entre tarjetas de colecciones de joyas al cargar la grilla, creando un efecto de entrada escalonado y respirable.
* **Hovers Táctiles**:
  * Pequeños cambios de enfoque o luminosidad al posar el cursor sobre una joya, denotando calidad táctil.

---

## 2. Restricciones y Protección Estética

El sistema bloquea activamente:
* Animaciones de rebote (bounces) en menús o tarjetas principales.
* Desplazamientos rápidos o bruscos que distraigan de la apreciación del producto.
* Multiplicidad de animaciones simultáneas en el viewport.
