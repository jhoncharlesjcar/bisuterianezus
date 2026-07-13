# Directrices de Rendimiento (Performance Guidelines)

Este documento define las cuotas de velocidad, optimizaciones multimedia y estrategias de carga diferida requeridas para asegurar una navegación rápida a 60 FPS en Nezus.

---

## 1. Objetivos de Core Web Vitals (Garantizados)

La plataforma debe cumplir con las cotas más estrictas de rendimiento en dispositivos móviles en redes móviles 3G/4G:
* **Largest Contentful Paint (LCP)**: Imagen del Hero principal o banner superior visible en menos de **1.2 segundos**.
* **First Input Delay (FID)**: Tiempo de respuesta del navegador ante clics interactivos inferior a **50ms**.
* **Cumulative Layout Shift (CLS)**: Movimiento imprevisto de bloques durante la carga de tipografías igual a **0.0**.

---

## 2. Optimización de Activos Multimedia (Imágenes y Videos)

* **Imágenes**:
  * Todas las fotos de joyas y campañas deben servirse a través de Cloudinary CDN.
  * Formatos modernos automáticos (`webp`, `avif`) y compresión inteligente (`q_auto`) son requeridos en el servidor.
  * Las miniaturas en grillas deben declarar tamaños explícitos en píxeles para reservar el espacio en pantalla antes de su descarga.
* **Videos**:
  * Los bucles MP4 del Hero principal no deben superar los **2.5 MB** de peso.
  * Se deben inyectar de forma estrictamente diferida (Lazy Loading) para evitar bloquear el primer pintado visual de la página.

---

## 3. Carga Diferida y División de Código (Bundle Size)

* **División de Código**: Las librerías de animaciones avanzadas (ej. motores de físicas complejas) deben ser divididas y cargadas en diferido de forma dinámica (Dynamic Imports) únicamente en las páginas del Experience Studio, evitando sobrecargar la descarga de la tienda pública móvil.
* **Lazy Loading de Secciones**: Los bloques inferiores del storefront (ej. carrusel de testimonios, pie de página) se cargan de forma diferida mediante controladores de intersección de scroll, reduciendo a la mitad las descargas del primer renderizado.

---

## 4. Caché de Distribución y Compresión

* **Caché en Servidor**: Las páginas del catálogo y fichas de joyas implementarán políticas de caché en el borde (Edge Caching) para servir el HTML prerenderizado al cliente local en milisegundos.
* **Compresión**: Todo el tráfico de transferencia HTTP de datos (HTML, CSS, JSON) se comprimirá bajo el estándar Brotli de forma predeterminada.
