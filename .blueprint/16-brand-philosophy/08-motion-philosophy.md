# FILOSOFÍA DE MOVIMIENTO EN NEZUS

El movimiento en Nezus no es un adorno técnico; es una extensión de la artesanía y de la calma de la marca. Rige cómo se comportan todos los elementos visuales al cargarse, al hacer scroll o al interactuar con el cursor.

## 1. Regla de Oro
**NUNCA implementes una animación solo "porque se ve bonita". Cada animación debe responder a una intención narrativa y tener un propósito claro.**

## 2. La Física del Lujo Artesanal (Calma y Delicadeza)
Nezus es un atelier artesanal, por lo que **no adoptamos el dinamismo veloz de las marcas tecnológicas**. El movimiento debe ser:
* **Lento y Refinado:** Las aceleraciones bruscas y los arranques violentos están prohibidos. Preferimos transiciones pausadas y suavizadas (`duration: 1.4s` o superior con funciones de aceleración personalizadas tipo `power3.out`).
* **Barridos de Máscara (Clip-Path):** Para revelar imágenes de producto y campaña, preferimos barridos suaves de clip-path vertical u horizontal (como el descorrer de un velo) en lugar de fade-ins genéricos o escalados invasivos.
* **Parallax Imperceptible:** El efecto de profundidad al hacer scroll debe ser extremadamente sutil (desplazamientos de 5% a 8% en el eje Y) para dar volumen sin agitar el contenido.
* **Stagger Rítmico y Pausado:** Las rejillas de productos o categorías deben aparecer con un retardo delicado y escalonado que mantenga un ritmo suave y constante.

## 3. Hovers Discretos y Táctiles
* **Variación de Luz o Foco:** El hover sobre tarjetas o botones debe ser mínimo: pequeños cambios de opacidad, enfoques o desplazamientos suaves de imagen (como la escala `scale-103`).
* **Sin Rebotes:** Los rebotes juguetones están prohibidos en menús, botones de compra o elementos informativos.
