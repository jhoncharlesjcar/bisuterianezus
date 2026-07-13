# Plan Maestro del Sistema de Diseño (design-system-master.md)

Este documento es el compendio y la referencia oficial de diseño de **Nezus Bisutería**, estableciendo las directrices estéticas, funcionales y dinámicas para asegurar que la presencia digital de la marca conserve el prestigio, delicadeza y exclusividad de un atelier de alta costura artesanal.

---

## 1. Filosofía de Diseño y Lenguaje Visual

Nezus rechaza las interfaces comerciales sobrecargadas y chillonas de las tiendas masivas convencionales. Su filosofía visual se cimenta en la **claridad editorial**, donde el espacio libre (el vacío) y el silencio visual actúan como el marco de lujo que da valor a las joyas.

* **Paleta Cromática de Atelier**: Tonalidades beige, lino y arena suaves como base claros, carbón profundo apagado para campañas nocturnas de alta costura, y acentos ocre oro y verde oliva desaturado aplicados de forma sutil.
* **Tipografía de Alto Contraste**: Títulos en Serif clásica romana e histórica, confrontados con textos e información técnica en tipografías Sans-Serif (Outfit) geométricas, limpias y legibles.

---

## 2. Lenguaje Editorial y de Movimiento (Motion Language)

* **El Ritmo de Revista de Moda**: Las páginas alternan de forma asimétrica bloques informativos, imágenes en alta resolución a sangre y grillas de catálogo espaciosas que invitan a la exploración pausada.
* **Movimiento Fino por GPU**: Animaciones y transiciones suaves de opacidad y barridos de máscara clip-path de izquierda a derecha.
* *Quedan estrictamente prohibidos los rebotes juguetones (bounces), aceleraciones violentas o giros tridimensionales que abaraten la experiencia.*

---

## 3. Componentes y Biblioteca Visual

Los componentes interactivos (tarjetas, botones, inputs de formularios) se diseñan de forma discreta y minimalista:
* **Sin Contenedores Pesados**: Preferimos bordes ultrafinos y contrastes ligeros de fondo HSL en lugar de cajas cerradas de color gris grueso o sombras marcadas.
* **CTAs Claros y Únicos**: Botones rectangulares de esquinas rectas con tracking ancho. Solo se admite un botón de llamada a la acción primario por sección para no fragmentar la atención del usuario.

---

## 4. Adaptabilidad y Accesibilidad

* **Diseño Mobile-First**: Layouts de una sola columna vertical cómoda para celulares, con puntos de contacto táctil de al menos 44x44px.
* **Accesibilidad WCAG 2.1 AA**: El contraste tipográfico del 100% de los elementos legibles supera el ratio de 4.5:1. Soporte incondicional a la reducción de movimiento del sistema del usuario (`prefers-reduced-motion`).

---

## 5. Regla de Oro Inquebrantable

> **"¿Esto hace que Nezus se perciba como una marca de lujo?"**
> 
> *Si la respuesta ante cualquier diseño, animación, color o elemento interactivo propuesto es **NO**, la decisión debe descartarse inmediatamente sin objeción.*
