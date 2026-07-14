# DIRECTRICES DE RENDIMIENTO Y OPTIMIZACIÓN EN ANIMACIÓN

El movimiento en Nezus debe ser impecable. Una caída en la tasa de refresco a menos de **60 FPS** rompe la calma visual y arruina la experiencia de marca. Por lo tanto, el Motion Engine exige el cumplimiento estricto de las siguientes directrices de rendimiento:

---

## 1. Regla de Oro: Solo Propiedades Aceleradas por Hardware
Las animaciones deben limitarse exclusivamente a propiedades que la GPU pueda calcular de forma directa en la fase de composición, evitando repintados (`repaints`) y redistribución del diseño (`reflows`):
* **SÍ usar:** `transform` (utilizando `x`, `y`, `z`, `scale`, `rotation`) y `opacity`.
* **SÍ usar:** Máscaras CSS estables tipo `clip-path` (que la GPU optimiza eficazmente).
* **PROHIBIDO usar:** Animar `width`, `height`, `top`, `left`, `margin`, `padding`, `border-width` o `font-size`.

---

## 2. Prevención del Layout Thrashing y Forced Reflows
* **Lectura/Escritura Separada:** Nunca se deben mezclar lecturas del DOM (ej. `element.getBoundingClientRect()` o `element.offsetTop`) con escrituras (ej. `element.style.transform`) en bucles rápidos de ejecución o eventos de scroll.
* **Caché de Dimensiones:** Si una animación parallax requiere conocer el tamaño de una sección, este valor debe calcularse una sola vez durante el montaje o en eventos controlados de redimensionamiento (`resize`), guardando el valor en memoria.

---

## 3. Prevención de Scroll Jank y Memory Leaks
* **Controladores de Eventos Pasivos:** Todos los listeners de scroll nativos que no requieran prevenir el comportamiento por defecto deben registrarse con la opción `{ passive: true }` para no congelar el hilo principal.
* **Recolección de Basura de GSAP:** Toda instancia de `gsap.timeline()` y `ScrollTrigger` asociada a componentes dinámicos de Next.js debe eliminarse llamando a `.kill()` en la fase de desmontaje (`cleanup` de `useEffect`).
* **Optimización de Sub-procesos:** Durante la ejecución de scroll suave, se deben reducir al mínimo las llamadas de base de datos asíncronas o el procesamiento de datos pesado que pueda competir por el procesador principal.
