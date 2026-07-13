# Roadmap Maestro (00-master-roadmap.md)

Este documento establece el roadmap estratégico y cronológico para la evolución de la plataforma digital **Nezus Bisutería**. La evolución se divide en versiones incrementales que aseguran la estabilidad del negocio, priorizando la seguridad transaccional, la autonomía administrativa y la experiencia sensorial del cliente.

---

## 1. Estructura General del Roadmap

El ciclo de desarrollo se organiza en las siguientes fases y versiones de lanzamiento:

```
┌────────────────────────────────────────────────────────────────────────┐
│  v2.1: Estabilización Crítica e Integridad (Seguridad y RLS)           │
└──────────────────────────────────┬─────────────────────────────────────┘
                                   ▼
┌────────────────────────────────────────────────────────────────────────┐
│  v2.2: Experience Studio CMS (Constructor Visual de Páginas y Slots)    │
└──────────────────────────────────┬─────────────────────────────────────┘
                                   ▼
┌────────────────────────────────────────────────────────────────────────┐
│  v2.3: Plataforma de Campañas (Banners Dinámicos y Cupones Seguros)     │
└──────────────────────────────────┬─────────────────────────────────────┘
                                   ▼
┌────────────────────────────────────────────────────────────────────────┐
│  v2.4: Video Commerce (Streaming de Campaña y Compresión Adaptativa)   │
└──────────────────────────────────┬─────────────────────────────────────┘
                                   ▼
┌────────────────────────────────────────────────────────────────────────┐
│  v2.5: SEO Platform (Indexación Automatizada y Esquemas JSON-LD)       │
└──────────────────────────────────┬─────────────────────────────────────┘
                                   ▼
┌────────────────────────────────────────────────────────────────────────┐
│  v3.0: Luxury Commerce Platform (Motion Language, UX Premium y Checkout)│
└────────────────────────────────────────────────────────────────────────┘
```

---

## 2. Definición Detallada de Versiones

### Versión 2.1 — Correcciones Críticas e Integridad
* **Objetivo**: Asegurar la integridad de la base de datos de producción y blindar la seguridad de la información del cliente.
* **Features**:
  * Implementación y auditoría de políticas de seguridad a nivel de fila (Row Level Security - RLS) en tablas clave de Supabase.
  * Inyección de bloques transaccionales atómicos en el endpoint de pedidos de API para evitar inconsistencias en el stock de joyas.
  * Sanitización estricta de inputs del cliente en el panel de administración.
* **Riesgos**:
  * Bloqueo accidental de consultas legítimas del Storefront por reglas RLS excesivamente restrictivas.
* **Criterios de Salida (Exit Criteria)**:
  * 100% de consultas del Storefront validadas bajo RLS.
  * Cero registros de stock negativos o ventas duplicadas de joyas únicas en pruebas de concurrencia.
  * Aprobación del reporte de seguridad externa (pentest estático de APIs).

---

### Versión 2.2 — Experience Studio (Visual CMS)
* **Objetivo**: Dotar al personal de administración de autonomía absoluta para gobernar las páginas de la tienda y la secuencia de secciones sin intervención del equipo de desarrollo.
* **Features**:
  * Panel de Control Host (Zustand Editor Store) con historial de cambios (deshacer/rehacer).
  * Canvas de previsualización responsiva interactiva mediante iframe seguro.
  * Iframe Bridge Adapter (mensajería postMessage securizada por Origin Lock).
  * Scheduler Agent (despliegue programado de borradores de maquetación en el servidor).
* **Riesgos**:
  * Fugas de memoria por acumulación de listeners duplicados de `postMessage` en el iframe.
  * Desajustes de diseño (layout shift) si los JSONs guardados contienen datos inválidos.
* **Criterios de Salida (Exit Criteria)**:
  * El editor permite crear, reordenar, ocultar y eliminar secciones con respuesta en el Canvas menor a 50ms.
  * Exclusión total de scripts de administración en el bundle público final (Dynamic Imports).
  * Los snapshots históricos permiten el rollback de versiones de maquetación en menos de 10 segundos.

---

### Versión 2.3 — Plataforma de Campañas y Cupones
* **Objetivo**: Lanzar herramientas de marketing directo con validaciones seguras que eviten la manipulación de precios y descuentos por parte de usuarios.
* **Features**:
  * Double Check System (estimador sintáctico en cliente + validación obligatoria transaccional en servidor).
  * Rate limiting en endpoint de cupones `/api/coupons/validate` para evitar ataques de fuerza bruta.
  * Integración de banners interactivos gestionados desde el Experience Studio.
* **Riesgos**:
  * Manipulación de respuestas HTTP en el navegador para aplicar descuentos arbitrarios a compras.
* **Criterios de Salida (Exit Criteria)**:
  * El backend de pedidos recalcula de manera autónoma los subtotales usando precios de base de datos e invalida cualquier pedido con discrepancias de centavos.
  * Auditoría inalterable de canjes (`coupon_usage`) operando correctamente.

---

### Versión 2.4 — Video Commerce
* **Objetivo**: Cargar de forma fluida videos cortos de pasarela e imágenes de alta costura sin degradar la experiencia de usuario móvil.
* **Features**:
  * Cloudinary CDN Adapter (compresión dinámica inteligente por codec y ancho de banda).
  * Lazy Video Player (reproductor diferido inyectado en el DOM únicamente al aproximarse al viewport).
  * Loop Manager con autoreproducción en silencio obligatoria (`muted`, `autoplay`, `playsinline`).
* **Riesgos**:
  * Bloqueo de la autoreproducción por políticas estrictas de navegadores web móviles (Safari iOS / Chrome Android).
* **Criterios de Salida (Exit Criteria)**:
  * Cumplimiento estricto de la cuota de LCP (Largest Contentful Paint) < 2.5s en redes móviles 3G/4G simuladas.
  * El reproductor suspende inmediatamente la ejecución de video al salir de la pantalla para liberar memoria RAM.

---

### Versión 2.5 — SEO Platform
* **Objetivo**: Optimizar de forma nativa la indexabilidad y rastreabilidad orgánica del catálogo de bisutería de lujo por motores de búsqueda.
* **Features**:
  * Server-side Metadata API (etiquetas `<head>` y metadatos Open Graph renderizados síncronamente en Next.js Server Components).
  * Structured Data Generator (JSON-LD estructurado de productos bajo Schema.org).
  * Sitemap XML dinámico generado con revalidación por intervalos (ISR) para evitar saturación de base de datos.
* **Riesgos**:
  * Penalizaciones de Google por contenido duplicado o slugs vacíos/rotos.
* **Criterios de Salida (Exit Criteria)**:
  * Puntuación de SEO de 100/100 en auditorías automáticas de Lighthouse.
  * Generación y validación exitosa de datos estructurados JSON-LD en la Search Console.

---

### Versión 3.0 — Luxury Commerce Platform
* **Objetivo**: Consolidar la experiencia de usuario premium con un lenguaje de movimiento editorial fluido e interactividad de checkout ágil.
* **Features**:
  * Integración completa del Storefront Premium responsivo (Mobile-First).
  * Catálogo de productos con filtros local-API optimizados y slider de rangos de precio con debounce.
  * Motion Language de Nezus (revelado mediante clip-paths, staggers rítmicos y transiciones de página suaves sin parpadeos a 60 FPS).
  * Checkout en un solo paso integrado con base de datos, perfiles de usuario y redirección directa de WhatsApp.
  * Módulo de Analítica y monitoreo de embudos en base a métricas de negocio.
* **Riesgos**:
  * Caída de tasas de conversión si las animaciones prolongan la latencia de carga o retardan las compras.
* **Criterios de Salida (Exit Criteria)**:
  * Animaciones en móviles ejecutadas a 60 FPS constantes.
  * Embudo de checkout completado (desde carrito lateral a redirección de WhatsApp) en menos de 3 pasos y 15 segundos promedio por usuario.
  * Cero fugas de memoria en cambios de rutas y transiciones dinámicas.
