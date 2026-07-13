# Optimización de Rendimiento - Performance (13-performance-evolution.md)

Este documento detalla las directrices técnicas para asegurar que el módulo de video commerce no degrade los Core Web Vitals (LCP, CLS, INP) de la tienda.

---

## Directrices de Rendimiento

### 1. Carga Diferida Agresiva (Lazy Loading)
* El reproductor de video no debe cargar el archivo multimedia de red hasta que la tarjeta ingrese al menos en un **30% en el viewport** ( Intersection Observer).
* Mientras el video se descarga, se debe mostrar una miniatura ligera optimizada en formato WebP con desenfoque suave (blur-up).

### 2. Evitar Desplazamientos de Diseño (CLS)
* Los contenedores de video en la grilla y en el carrusel de lookbooks deben tener relaciones de aspecto (`aspect-ratio: 9/16` o `4/5`) e inclinaciones declaradas de forma rígida en CSS para reservar el espacio físico en pantalla antes de la descarga, manteniendo el **CLS en 0**.
