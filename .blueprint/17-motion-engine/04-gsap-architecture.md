# INTEGRACIÓN Y ARQUITECTURA DE GSAP EN NEZUS

**GSAP (GreenSock Animation Platform)** y su extensión **ScrollTrigger** son los componentes de ejecución de animación primaria del Nezus Motion Engine.

---

## 1. Responsabilidades de Animación
* **GSAP Core:** Administra la interpolación de propiedades aceleradas (`transform`, `opacity`, `clipPath`).
* **ScrollTrigger:** Vincula la reproducción de las animaciones directamente a la posición del scroll.
* **Timelines:** Orquesta animaciones secuenciales que involucran múltiples sub-elementos (ej. el descorrer del velo del banner de categoría seguido del fade-up de los textos).

---

## 2. Cuándo y Cómo Utilizar Animaciones

* **SÍ usar Timelines para Secuencias:** Cuando el orden de aparición de los elementos importa para la jerarquía del diseño.
* **SÍ usar ScrollTrigger para Elementos de Campaña:** Para destacar colecciones y dar volumen a través de parallax muy sutiles.
* **NO usar animaciones para Información Crítica:** El precio, las descripciones técnicas, el botón de añadir al carrito y el flujo de checkout deben ser instantáneos y estáticos. No deben depender de animaciones de desplazamiento para mostrarse.

---

## 3. Buenas Prácticas y Rendimiento
* **Uso del Scope del Componente:** En componentes React, siempre se debe usar el scope adecuado para evitar fugas de memoria o selectores globales erróneos.
  ```javascript
  // Ejemplo conceptual en React
  useGSAP(() => {
    gsap.from(".element", { opacity: 0 });
  }, { scope: containerRef });
  ```
* **No animar propiedades no aceleradas:** Evitar la interpolación de `width`, `height`, `margin`, `top` o `left`. Utilizar siempre `scale`, `x` e `y` para asegurar que el cálculo se realice en la GPU.
* **Limpieza de ScrollTriggers:** Al desmontar componentes dinámicos en Next.js, invocar `ScrollTrigger.getAll().forEach(t => t.kill())` para mantener la memoria limpia.
