# Reglas del Proyecto: Filosofía de Animación Nezus

Este documento establece las reglas permanentes para el desarrollo de interacciones y animaciones en Nezus. Todo agente copiloto debe leer y respetar estas reglas antes de implementar cualquier código de animación.

## Regla de Oro
**NUNCA implementes una animación solo "porque se ve bonita". Cada animación debe responder a una intención narrativa y tener un propósito claro.**

---

## 🚫 Qué Evitar
* **Fade-ins repetidos**: Evita transiciones genéricas que aparezcan de la misma forma en toda la web.
* **Scale indiscriminado**: No escales todos los elementos en hover; satura y abarata la interfaz.
* **Bounces o rebotes innecesarios**: El rebote juguetón está prohibido en elementos de información seria o menús primarios.
* **Animaciones largas o lentas**: Cualquier animación que demore la acción o lectura del usuario destruye la UX.
* **Exceso de movimiento / Animaciones simultáneas**: Demasiados elementos moviéndose a la vez dispersan la atención.
* **ScrollTriggers duplicados**: Optimiza el rendimiento compartiendo gatillos en contenedores comunes.
* **Distracciones del contenido**: El movimiento nunca debe interferir con la legibilidad ni la compra del producto.

---

## ✅ Qué Priorizar
* **Elegancia**: Movimiento sutil, imperceptible en el agregado, pero que se siente premium en conjunto.
* **Minimalismo**: Menos es más. Limita el número de propiedades animadas por elemento (preferiblemente solo transformaciones 2D/3D limpias y opacidad).
* **Flujo Editorial**: Inspirado en revistas físicas de lujo y grandes marcas (Apple, Aesop, Cartier, Swarovski, Linear).
* **Ritmo y Respiración Visual**: Espaciado temporal entre la entrada de distintos bloques.
* **Jerarquía**: El movimiento debe dirigir el ojo del usuario hacia lo más importante primero.
* **Fluidez y Performance**: Mantener tasas de refresco de 60 FPS. Solo animar propiedades aceleradas por hardware GPU (`transform`, `opacity`).

---

## 💎 Identidad Específica de Nezus (Lujo Artesanal vs. Tecnología Fría)
Nezus es una marca de bisutería artesanal fina. Por lo tanto, **no copiamos la física tecnológica y acelerada de Apple**. La marca debe transmitir delicadeza, artesanía y lujo pausado:

* **Movimiento lento y refinado**: Sin aceleraciones bruscas ni arranques violentos.
* **Transiciones editoriales**: El paso entre bloques debe simular el pasar de las páginas en una revista de moda impresa.
* **Revelado mediante máscaras**: Para las fotografías de producto y campaña, preferir siempre barridos suaves de máscara (clip-path) que simulen el descorrer de un velo.
* **Parallax imperceptible**: Usar parallax extremadamente sutil en imágenes y fondos para dar profundidad espacial sin agitar el contenido.
* **Stagger rítmico uniforme**: Retraso delicado en colecciones y tarjetas que mantenga un ritmo suave y constante.
* **Hover discreto y elegante**: Pequeños cambios de luz, relieve o foco para denotar calidad táctil, desterrando rebotes o escalas notorias.
* **Scroll de acompañamiento**: La física del scroll debe invitar al usuario a seguir leyendo y guiar su mirada hacia el siguiente bloque, nunca competir por su atención.
