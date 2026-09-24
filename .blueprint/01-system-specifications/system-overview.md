# System Overview

## 1. Funcionamiento de Nezus de Extremo a Extremo

Nezus es una plataforma híbrida de comercio electrónico y gestión visual de contenido (CMS) construida bajo el ecosistema de Next.js App Router y Supabase Serverless. Su ciclo de vida operativo unifica de extremo a extremo los flujos comerciales y de edición:

```mermaid
graph TD
    subgraph Experiencia del Cliente (Storefront)
        Home["Home Page (/)"] -->|"Explora"| Tienda["Catálogo (/tienda)"]
        Tienda -->|"Selecciona"| Detalle["Detalle Producto (/producto/[slug])"]
        Detalle -->|"Añade"| Bolsa["Bolsa de Compras (CartSheet)"]
        Bolsa -->|"Checkout"| Checkout["Checkout Form (/checkout)"]
        Checkout -->|"Genera Pedido"| Confirmacion["Confirmación (/pedido-confirmado)"]
        Confirmacion -->|"Paga manual"| WhatsApp["WhatsApp de Ventas"]
    end
    
    subgraph Experiencia de Administración (CMS)
        Studio["Experience Studio (/admin/studio)"] -->|"Modifica Borradores"| DraftsDB[("Drafts (Supabase)")]
        Studio -->|"Publica en Vivo"| ConfigDB[("Live Config (Supabase)")]
        ConfigDB -->|"Revalida"| Home
        ConfigDB -->|"Revalida"| Tienda
    end
```

---

## 2. Comunicación entre Módulos

El sistema opera desacoplado pero integrado mediante tres canales principales de comunicación:

1. **Estado Compartido de Cliente (Contexts)**:
   * La navegación interactiva lee y actualiza estados a través del árbol de proveedores (`AuthProvider`, `CartProvider`, `WishlistProvider`, `SearchProvider`). Esto garantiza sincronía inmediata (ej. la bolsa de compras en el Header se incrementa reactivamente al clicar "Añadir a la bolsa" en una tarjeta de producto sin recargar la página).
2. **Sincronización CMS por postMessage**:
   * El Experience Studio utiliza un canal de mensajería asíncrona de navegador para inyectar configuraciones visuales en tiempo real dentro del iframe del storefront. Esto evita reinstanciar el DOM completo de la página, acelerando la edición responsive en tableta o móvil.
3. **Automatizaciones en Base de Datos (SQL Triggers)**:
   * El Route Handler de pedidos escribe en `order_items` de forma directa; el motor de base de datos Postgres propaga de forma automática las reducciones de inventario físico sobre la tabla de productos y registra logs de auditoría sin requerir llamadas lógicas adicionales de API desde la aplicación Next.js.

---

## 3. Matriz de Responsabilidades y Criticidad

| Módulo | Responsabilidad Principal | Criticidad | Nivel de Complejidad | Tipo de Dependencia |
| :--- | :--- | :--- | :--- | :--- |
| **Supabase (Infraestructura)** | Base de datos relacional Postgres, autenticación JWT, almacenamiento. | **Crítica** | Media | Núcleo base |
| **API Endpoints** | Procesamiento transaccional de órdenes, validación de cupones, búsquedas. | **Crítica** | Alta | Canal transaccional |
| **Experience Studio** | Visual builder, reordenamiento de slots de página en tiempo real. | **Alta** | Alta | CMS acoplado |
| **Storefront & Catalog** | Grillas de productos, filtros de Slider y navegación. | **Alta** | Media | Canal de ventas |
| **Cart & Checkout** | Captura de datos de envío, cálculo de portes e impuestos. | **Alta** | Media | Embudo de conversión |
| **Authentication** | Registro e inicios de sesión, control RLS. | **Alta** | Media | Seguridad de datos |
| **Motion System** | Transiciones y ScrollTriggers con GSAP. | **Media** | Media | Estética visual |
| **SEO System** | Metadatos dinámicos, XML sitemaps y robots. | **Media** | Baja | Visibilidad orgánica |
| **Campaign System** | Gestión de cupones de descuento y banners. | **Media** | Media | Promociones |
| **Analytics System** | Inyección de píxeles analíticos diferida. | **Media** | Baja | Medición de tráfico |
| **Media Library** | Registro de activos multimedia (Latente; retirado de la UI del Studio el 2026-09-23). | **Baja** | Baja | Inactivo |

---

## 4. Clasificación Funcional de Módulos

### 4.1 Módulos Críticos (Bloqueantes)
* **Supabase & API Endpoints**: Si fallan o son desconectados, la plataforma queda fuera de servicio por completo (no se puede cargar el diseño, registrar compras o loguear usuarios).
* **Checkout & Orders**: El motor transaccional del e-commerce. Cualquier interrupción en este flujo detiene las compras de clientes, afectando de forma directa las finanzas del negocio.

### 4.2 Módulos Independientes
* **Analytics System**: Funciona inyectando scripts de forma diferida en el cliente. Si falla, las métricas externas no se registran, pero la tienda sigue operando con normalidad.
* **Media Library**: Al estar inactivo en la aplicación actual, no tiene impacto operativo sobre la tienda en producción.

### 4.3 Módulos de Mayor Complejidad Técnica
* **Experience Studio**: Implementa un enrutamiento híbrido, previsualizador bidireccional por postMessage, zoom transform dinámico de canvas e historial de borradores (Zustand Stack), requiriendo un control de estados sofisticado.
* **Motion System**: Administra ScrollTriggers y animaciones en base a letras y bloques en tiempo real, lo que requiere código muy afinado para evitar degradación de FPS y fugas de memoria en navegadores móviles.

---

## 5. Base para Futuras Evoluciones

La arquitectura actual define los cimientos para tres líneas evolutivas principales:
1. **Internacionalización y Multi-Divisa**: La tabla `products` y el motor de Checkout están listos para acoplar esquemas de traducción JSONB y tablas de tipo de cambio relacionales.
2. **Búsqueda Semántica con IA**: La base PostgreSQL de Supabase permite activar la extensión `pgvector` para estructurar búsquedas por inteligencia artificial sin cambiar de base de datos.
3. **Escalabilidad Multi-Tenant**: Agregar discriminadores de inquilinos (`tenant_id`) en las tablas de configuración y catálogos permitirá operar múltiples sub-sitios de marca sobre la misma base de código.
