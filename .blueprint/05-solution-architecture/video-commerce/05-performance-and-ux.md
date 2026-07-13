# Optimización de Rendimiento y UX (05-performance-and-ux.md)

Para alinearse con la exclusividad de Nezus, la visualización de videos no debe interrumpir el scroll ni causar saltos de pantalla (jank).

---

## 1. Virtualización de Listas de Video (Windowing)
* En listas o lookbooks que contengan más de 10 videos verticales, se utilizará una virtualización de grilla básica. Solo los videos visibles en pantalla (y uno inmediatamente superior e inferior de desborde) se renderizan en el DOM. Esto mantiene el árbol DOM ligero, previniendo cuellos de botella de renderizado.

---

## 2. Esqueletos de Carga y Animaciones Fluidas (Skeletons)
* **VideoGridSkeleton**: Tarjetas con degradados beige parpadeantes ligeros y proporciones `9:16` idénticas a las del reproductor final para anular desplazamientos de layout (CLS en 0).
* **Entradas Suaves**: Los videos cargados inician con opacidad 0 y realizan una disolvencia hacia opacidad 100% en un lapso de 400ms tras completar la precarga (Luxury Motion standard).
