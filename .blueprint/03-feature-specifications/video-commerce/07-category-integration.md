# Integración en Páginas de Categorías (07-category-integration.md)

Este documento detalla cómo los videos se integran en la grilla del catálogo de la tienda para dotar de dinamismo y vida al escaparate de productos de Nezus.

---

## 1. Comportamiento en la Grilla del Catálogo
* **Mini-loops en Hover**: Cuando el cursor del cliente pasa por encima de la fotografía de producto estática de la grilla, la imagen realiza una disolvencia suave hacia un micro-video de 3 segundos en bucle silencioso que muestra la caída real de la joya (ej. movimiento de aretes con el andar).
* **Celulares y Tablets (Táctil)**: En pantallas táctiles donde no existe el cursor, la animación se activa mediante un Intersection Observer cuando la tarjeta ocupa el 80% central del viewport del dispositivo móvil.

---

## 2. Consistencia Visual
* La velocidad de transición de hover debe estar calibrada a exactamente **300ms** utilizando transformaciones aceleradas por GPU, evitando tirones en el scroll.
* Se prohíbe el uso de reproductores visibles (sin botones de play, volumen o barras de progreso en la tarjeta).
