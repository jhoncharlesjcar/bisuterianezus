# Épicas del Proyecto (01-epics.md)

Este documento detalla las 10 Épicas funcionales y técnicas del proyecto **Nezus Bisutería**, estableciendo su alcance, prioridad, riesgos, dependencias y estimaciones globales.

---

## Epic 1: Experience Studio (CMS Visual)
* **Objetivo**: Desarrollar el constructor de páginas visual interactivo desacoplado para proporcionar autonomía del 100% al equipo de negocio de la tienda.
* **Descripción**: Módulo de administración basado en un Host React/Next.js con control de estado (Zustand) que maneja un canvas responsivo dentro de un iframe aislado. La comunicación se realiza mediante un puente seguro de mensajería bidireccional (`postMessage`) y persistencia estructurada JSONB en base de datos.
* **Valor para el negocio**: Elimina costes de mantenimiento y tiempos de espera para la creación de páginas estacionales, eventos de marca y subida de colecciones.
* **Dependencias**: Módulo de Temas Cromáticos y APIs de Catálogo de Productos (para poblar bloques visuales).
* **Riesgos**: Complejidad de sincronización bidireccional de estados y desbordamiento de memoria por múltiples listeners de eventos en el iframe.
* **Prioridad**: Alta
* **Versión Objetivo**: v2.2
* **Tiempo Estimado**: 120 horas
* **Criterios de Finalización**:
  * Guardado automático y reversión (deshacer/rehacer) funcionales en Zustand.
  * Cambios visuales renderizados en el Canvas del iframe en menos de 50ms.
  * Rollback instantáneo de snapshots de maquetación en base de datos.

---

## Epic 2: Storefront Premium (UI & Layout)
* **Objetivo**: Implementar el storefront público responsivo de alto impacto visual y estética de lujo (Mobile-First).
* **Descripción**: Desarrollo de layouts globales (Header, Footer, menús de navegación), la Home editorial, las grillas de colecciones y componentes adaptativos estructurados bajo una jerarquía visual premium, sin popups intrusivos.
* **Valor para el negocio**: Establece la presencia de marca digital de lujo artesanal que conecta directamente con la audiencia objetivo y potencia el prestigio del atelier.
* **Dependencias**: Base de datos de productos (tablas y relaciones iniciales de joyas).
* **Riesgos**: Inconsistencias visuales entre navegadores web móviles o desajustes de layouts (CLS).
* **Prioridad**: Alta
* **Versión Objetivo**: v3.0 (Maquetación inicial iniciada en v2.1/v2.2 para previsualización).
* **Tiempo Estimado**: 90 horas
* **Criterios de Finalización**:
  * Puntuación de Accesibilidad de Lighthouse > 95/100.
  * Cero Cumulative Layout Shift (CLS = 0) en pruebas de carga en móviles y desktop.
  * Sintonización exacta con los archivos CSS de la guía de estilos de la marca.

---

## Epic 3: Catálogo Inteligente
* **Objetivo**: Crear un sistema avanzado de exploración, navegación y filtros de productos del catálogo de joyas.
* **Descripción**: Desarrollo de grillas del catálogo y filtros dinámicos basados en consultas optimizadas a base de datos. Incluye la vista de detalle de productos (fichas técnicas de joyería, variantes, galería fotográfica en alta resolución y zoom táctil).
* **Valor para el negocio**: Facilita la conversión de compra permitiendo encontrar joyas específicas según precio, categoría, material y colecciones de forma inmediata.
* **Dependencias**: API de Búsqueda, persistencia en Supabase (PostgreSQL).
* **Riesgos**: Latencias elevadas en bases de datos al escalar el inventario o filtrar por múltiples propiedades JSONB.
* **Prioridad**: Alta
* **Versión Objetivo**: v3.0 (APIs base desarrolladas en v2.1).
* **Tiempo Estimado**: 80 horas
* **Criterios de Finalización**:
  * Respuestas de filtros en menos de 150ms utilizando paginación por cursor (12 ítems).
  * URL del navegador actualizada con parámetros de filtrado para poder compartir enlaces de búsqueda directa.
  * Slider de precio con debounce (300ms) integrado de forma fluida.

---

## Epic 4: Video Commerce
* **Objetivo**: Integrar videos optimizados de pasarela y campaña directamente en las secciones del catálogo y del constructor visual sin degradar el ancho de banda móvil.
* **Descripción**: Implementación de reproductores de video adaptativos con carga diferida (Lazy Load) conectados al CDN de Cloudinary (`f_auto,q_auto`), configurando de forma inalterable bucles silenciosos de reproducción automática.
* **Valor para el negocio**: Aumenta el engagement visual y el deseo de compra al mostrar la caída y el brillo real de la bisutería artesanal fina en movimiento real.
* **Dependencias**: Integración con Cloudinary CDN, tablas de assets de Media Library del CMS.
* **Riesgos**: Bloqueos de autoreproducción forzados por los navegadores móviles si hay fallas en la configuración `muted` o retardos de carga por archivos pesados.
* **Prioridad**: Media
* **Versión Objetivo**: v2.4
* **Tiempo Estimado**: 45 horas
* **Criterios de Finalización**:
  * Autoreproducción automática y silenciosa operativa en Safari iOS y Chrome Android.
  * Fallback automático a imagen de portada estática de alta calidad (poster) ante fallas de carga de red.
  * Cero descargas de bytes de video hasta que el elemento de pantalla se aproxime al viewport.

---

## Epic 5: Checkout y Gestión de Pedidos
* **Objetivo**: Implementar el embudo transaccional de un solo paso (One-Step Checkout) con cálculo de totales robusto y contacto por WhatsApp.
* **Descripción**: Desarrollo de formulario consolidado de envío, validación atómica en el servidor de precios e inventario del carrito, triggers de PostgreSQL para deducción de stock y logs, y despacho hacia la pasarela de confirmación vía WhatsApp.
* **Valor para el negocio**: Minimiza el abandono de carritos de compras mediante un flujo de pago rápido, familiar y sin fricción de contraseñas.
* **Dependencias**: APIs de Pedidos y Stock, Base de Datos Supabase (Triggers relacionales transaccionales).
* **Riesgos**: Ventas duplicadas sin stock disponible (race conditions) o bypass maliciosos de precios en el cliente.
* **Prioridad**: Crítica
* **Versión Objetivo**: v3.0 (Triggers e integridad del servidor iniciada en v2.1).
* **Tiempo Estimado**: 110 horas
* **Criterios de Finalización**:
  * Integridad financiera absoluta: el servidor invalida montos discrepantes con la BD en tiempo de ejecución.
  * Los disparadores de stock (triggers) operan de forma atómica y registran bitácoras contables en `inventory_logs`.
  * Flujo de redirección a WhatsApp estructurando correctamente los ítems, totales e identificador de orden único `NZ-YYYYMMDD-XXXX`.

---

## Epic 6: SEO Platform
* **Objetivo**: Garantizar que todas las joyas, colecciones y páginas dinámicas del CMS aparezcan de forma instantánea y estructurada en motores de búsqueda.
* **Descripción**: Integración de Server-side Metadata API en Next.js, inyección de esquemas JSON-LD estandarizados de Schema.org en el marcado HTML síncrono del servidor y generación dinámica de sitemap.xml indexable.
* **Valor para el negocio**: Genera tráfico calificado orgánico recurrente y gratuito reduciendo la dependencia en publicidad pagada.
* **Dependencias**: Renders de servidor (ISR/SSR) del catálogo de joyas y CMS.
* **Riesgos**: Generación de sitemaps XML lentos que degraden el rendimiento general de base de datos bajo tráfico intenso.
* **Prioridad**: Alta
* **Versión Objetivo**: v2.5
* **Tiempo Estimado**: 40 horas
* **Criterios de Finalización**:
  * Puntuación de SEO Lighthouse en 100/100 para todas las páginas públicas del catálogo.
  * Esquema JSON-LD validado mediante el validador oficial de Google (Schema Markup).
  * Generación dinámica de `sitemap.xml` cacheada en el Edge por políticas ISR.

---

## Epic 7: Motion Language (Animaciones Premium)
* **Objetivo**: Definir e implementar el sistema de animaciones suaves y transiciones editoriales fluidas que denotan exclusividad digital.
* **Descripción**: Biblioteca y hooks de control de movimiento que operan exclusivamente sobre propiedades aceleradas por GPU (`transform`, `opacity`) integrando staggers rítmicos y revelado de máscaras mediante clip-path vectoriales.
* **Valor para el negocio**: Traduce el concepto del lujo y la bisutería fina de atelier al canal interactivo digital, logrando diferenciar a Nezus de tiendas genéricas de plantillas.
* **Dependencias**: Estructuras del Storefront Premium (Epic 2) y Guía de Estilos global.
* **Riesgos**: Caídas de FPS en dispositivos móviles antiguos o interferencia de animaciones lentas en la usabilidad y velocidad de lectura del usuario.
* **Prioridad**: Alta
* **Versión Objetivo**: v3.0
* **Tiempo Estimado**: 60 horas
* **Criterios de Finalización**:
  * Cumplimiento estricto de la regla de oro: sin rebotes (no-bounces) en menús o textos solemnes.
  * Medición constante a 60 FPS estables en navegadores de celulares Android e iOS promedio de mercado.
  * Soporte activo para la directiva CSS de sistema de reducción de movimiento (`prefers-reduced-motion`).

---

## Epic 8: Analytics & Conversion Funnel
* **Objetivo**: Monitorear de forma estructurada el comportamiento de los usuarios en la tienda y la efectividad de las conversiones de compra.
* **Descripción**: Módulo de recolección de métricas no invasivo que mide clics en productos destacados, visualizaciones de videos, adiciones al carrito y avance de checkout para auditoría interna de conversión.
* **Valor para el negocio**: Proporciona datos empíricos de uso para optimizar la maquetación visual del Experience Studio y ajustar estrategias comerciales de stock de joyas.
* **Dependencias**: APIs de Pedidos, Event Tracking en cliente.
* **Riesgos**: Sobrecarga de peticiones de tracking que ralenticen el hilo principal de renderizado del navegador.
* **Prioridad**: Media
* **Versión Objetivo**: v3.0
* **Tiempo Estimado**: 35 horas
* **Criterios de Finalización**:
  * Registro consolidado de eventos en base de datos sin retardar las transiciones del Storefront.
  * Visualización simple de embudo (Páginas de Joyas ➔ Carrito ➔ Checkout ➔ Confirmación por WhatsApp) operativa.

---

## Epic 9: Campañas de Marketing & Cupones
* **Objetivo**: Implementar un motor de descuentos comerciales flexible que dinamice las ventas stacionales (Navidad, Día de la Madre).
* **Descripción**: Creación de la consola de administración de campañas (descuentos fijos, porcentuales y límites de compra) e integración con banners dinámicos autogestionados en el Experience Studio.
* **Valor para el negocio**: Facilita la retención de clientes mediante códigos promocionales y eventos temáticos de joyería de alta costura.
* **Dependencias**: Epic 5 (Checkout) y Epic 1 (CMS).
* **Riesgos**: Expiración incorrecta de cupones por inconsistencia horaria entre el navegador local del cliente y la zona horaria del servidor.
* **Prioridad**: Alta
* **Versión Objetivo**: v2.3
* **Tiempo Estimado**: 50 horas
* **Criterios de Finalización**:
  * Cupones se validan rigurosamente con marcas temporales UTC en PostgreSQL.
  * Limpieza y desactivación automática de cupones caducados o con límites de uso agotados.

---

## Epic 10: Performance & Core Web Vitals
* **Objetivo**: Optimizar la carga de la tienda garantizando rendimientos sobresalientes de velocidad y optimización de recursos.
* **Descripción**: Auditoría e inyección de mejoras en almacenamiento en caché perimetral (Edge CDN), compresión Brotli, carga diferida (dynamic imports) de interactividades pesadas del CMS, optimización e indexado relacional de consultas SQL en PostgreSQL y optimización de imágenes.
* **Valor para el negocio**: Maximiza la conversión y retención del cliente reduciendo la tasa de rebote por demoras de carga.
* **Dependencias**: Infraestructura del Storefront (Epic 2, Epic 3, Epic 4, Epic 5).
* **Riesgos**: Cambios inesperados en la arquitectura que rompan la hidratación de Server Components.
* **Prioridad**: Alta
* **Versión Objetivo**: v3.0 (Optimizaciones transversales a lo largo de todos los hitos).
* **Tiempo Estimado**: 50 horas
* **Criterios de Finalización**:
  * Puntuación de Performance en Lighthouse > 90/100 en emulación móvil.
  * Time to First Byte (TTFB) < 200ms en el storefront público.
  * Cero advertencias de Cumulative Layout Shift (CLS) en la consola de Chrome Developer Tools.
