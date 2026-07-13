# Filosofía de Movimiento de Lujo (luxury-motion.md)

Este documento consolidado clasifica de manera estricta los movimientos permitidos (obligatorios) y prohibidos en la plataforma de **Nezus Bisutería** para resguardar la identidad de atelier.

---

## 1. Movimientos Prohibidos (Banned Motions)

* **Rebotes elásticos (Bounces)**: Prohibido cualquier efecto de vaivén juguetón tipo rebote en menús primarios, botones o textos de información seria.
* **Escalados notorios (Scale over 1.05x)**: Prohibido aumentar el tamaño de botones o tarjetas en hover de forma exagerada.
* **Giros 3D o volteos (Flips)**: Queda totalmente prohibido girar las tarjetas de joyas en tres dimensiones para exponer detalles; el detalle se expone mediante zoom suave de fotos fijas.
* **Animaciones prolongadas o lentas**: Cualquier transición que dure más de 800ms interrumpiendo la lectura o compra del producto queda descartada.

---

## 2. Movimientos Obligatorios (Required Motions)

* **Fundidos de Opacidad (Crossfades)**: Transiciones basadas en opacidad lineal suave.
* **Aceleración por Hardware GPU**: Las animaciones interactúan de forma directa con la tarjeta gráfica del celular del cliente, limitándose a mutaciones de `transform` y `opacity`.
* **Desaceleraciones pausadas**: Timelines dinámicos que se inician con suavidad y finalizan de forma desacelerada.
