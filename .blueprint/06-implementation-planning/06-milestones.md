# Hitos del Proyecto (06-milestones.md)

Este documento establece los hitos de entrega (Milestones) clave del proyecto **Nezus Bisutería**, detallando los entregables técnicos, criterios de validación y la asignación a las versiones del roadmap.

---

## 1. Cronograma de Hitos y Entregables

### Hito 1: Seguridad y Robustez Transaccional (v2.1)
* **Objetivo**: Asegurar la integridad de datos y blindar la base de datos de producción contra inconsistencias financieras o vulnerabilidades RLS.
* **Entregables**:
  * Políticas de Row Level Security (RLS) habilitadas y auditadas para Supabase.
  * API Route Handler de pedidos `/api/orders` operando con transacciones atómicas.
  * Tests automáticos de concurrencia e inyección de código.
* **Criterios de Aceptación**:
  * 100% de los endpoints pasan las comprobaciones de RLS.
  * Cero registros duplicados en transacciones de stock simultáneas.

---

### Hito 2: Autonomía CMS - Experience Studio (v2.2)
* **Objetivo**: Liberar el constructor de páginas visual interactivo permitiendo la autogestión de layouts y slots de la tienda.
* **Entregables**:
  * Host UI con Zustand Editor Store (soporte de Deshacer/Rehacer).
  * Canvas de previsualización en iframe aislado con Origin Lock.
  * Iframe Bridge Adapter (comunicación `postMessage` bidireccional).
  * Scheduler Server (publicación programada automática).
* **Criterios de Aceptación**:
  * El administrador edita textos, cambia temas HSL y reordena secciones en el canvas con latencias < 50ms.
  * Cero código de administración descargado en el bundle de clientes.

---

### Hito 3: Motor de Campañas y Video Commerce (v2.3 y v2.4)
* **Objetivo**: Habilitar campañas comerciales mediante cupones seguros y loops de video de alta costura adaptados para teléfonos celulares.
* **Entregables**:
  * Double Check Coupons Engine (cálculo robusto en servidor y estimador reactivo en cliente).
  * Cloudinary CDN URL Builder e integraciones multimedia.
  * Lazy Video Player para loops de video optimizados con autoreproducción silenciosa.
* **Criterios de Aceptación**:
  * El cupón se valida del lado de servidor antes de registrar la orden física.
  * Los videos se cargan diferidos y se suspenden automáticamente al salir del viewport, reduciendo consumo de RAM.

---

### Hito 4: Optimización SEO y Metadatos Dinámicos (v2.5)
* **Objetivo**: Lograr indexación orgánica inmediata del catálogo autogestionado de Nezus Bisutería en motores de búsqueda.
* **Entregables**:
  * Server-side Metadata API integrada en rutas dinámicas.
  * Generador de datos estructurados Schema.org JSON-LD para productos y organización.
  * Sitemap XML indexable y dinámico cacheado en el Edge (ISR).
* **Criterios de Aceptación**:
  * Puntuación de SEO Lighthouse de 100/100 constante.
  * Datos JSON-LD aprobados sin errores en las herramientas de Google.

---

### Hito 5: Luxury Storefront y Lanzamiento Comercial (v3.0)
* **Objetivo**: Desplegar la plataforma digital consolidada con el diseño editorial de lujo y el lenguaje de movimiento refinado de Nezus.
* **Entregables**:
  * Storefront Premium responsivo integrado con filtros y slider con debouncer.
  * One-Step Checkout optimizado con redirección directa a WhatsApp de ventas.
  * Módulo de movimiento Motion Language (revelados de clip-path a 60 FPS, staggers suaves).
  * Módulo de analíticas de conversión y auditoría de Web Vitals en producción.
* **Criterios de Aceptación**:
  * Rendimiento móvil de Lighthouse > 90/100.
  * Compra completada en menos de 15 segundos.
  * Animaciones operando a 60 FPS estables sin interrupción de flujo de usuario.
