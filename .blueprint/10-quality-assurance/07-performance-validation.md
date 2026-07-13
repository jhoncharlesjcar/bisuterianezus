# Validación de Rendimiento - Performance (07-performance-validation.md)

Este documento establece las directrices para evaluar la velocidad de carga, interactividad y optimización de recursos en la plataforma de **Nezus Bisutería**.

---

## Directrices de Verificación de Rendimiento

### 1. Métricas de Core Web Vitals
* **Largest Contentful Paint (LCP)**: Debe mantenerse por debajo de **2.5 segundos** en redes móviles 4G.
* **Cumulative Layout Shift (CLS)**: Menor a **0.1** para evitar desplazamientos molestos de texto e imágenes durante la carga.
* **Interaction to Next Paint (INP)**: Menor a **200ms**, garantizando pulsaciones de botones instantáneas.

### 2. Carga Diferida y Multimedia
* Comprobar que los videos en bucle de la pasarela no inicien descargas de red hasta que sus contenedores ingresen en el viewport (Intersection Observer).
* Asegurar que las imágenes de producto utilicen formatos de última generación (WebP o AVIF) con carga diferida (lazy loading).
