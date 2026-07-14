# DIRECTRICES DE ANIMACIÓN POR SECCIÓN DE LA WEB

Para asegurar la coherencia en todo el sitio, cada sección debe adherirse a reglas de animación predefinidas que correspondan a su jerarquía y flujo de lectura.

---

## 1. Hero / Cabecera (Home & Páginas Principales)
* **Animación de Entrada:** Carga progresiva y silenciosa. Primero aparece el logotipo y el menú (opacidad limpia y rápida), seguido del descorrer de la máscara de la imagen principal (`duration: 1.8s`).
* **Scroll Link:** El título del Hero no debe moverse de forma acelerada. Su desplazamiento se mantiene estático o con un parallax descendente imperceptible.

---

## 2. Tarjetas de Catálogo (Product Cards)
* **Reveal en Grid:** Cuando el catálogo entra en el viewport, las tarjetas aparecen con un retraso escalonado (stagger) muy sutil (`stagger: 0.1s`).
* **Interacción Hover (Mouse Enter):**
  * La imagen principal realiza un zoom sutil y suave (`scale-103`, `duration: 2s`).
  * Si el producto cuenta con video de lifestyle en hover, se reproduce con un fundido suave de opacidad (`duration: 0.6s`), deteniendo la reproducción inmediatamente al salir el cursor.
* **Sin Rebotes:** Queda terminantemente prohibido cualquier efecto de escala elástica en el hover del producto.

---

## 3. Banners de Categoría (Category Banners)
* **Reveal Mask:** La fotografía se devela mediante un clip-path vertical que simula el correr de un velo.
* **Parallax de Acompañamiento:** La imagen interna se desplaza a una velocidad del 6% respecto al scroll, revelando nuevas porciones de la textura de piedra o la joya sin agitar el texto.

---

## 4. Pie de Página (Footer)
* **Entrada Sencilla:** El footer es una sección de información utilitaria. Se muestra de forma directa con un desvanecimiento suave, libre de timelines complejos o ScrollTriggers pesados que demoren la lectura de enlaces de contacto y soporte.
