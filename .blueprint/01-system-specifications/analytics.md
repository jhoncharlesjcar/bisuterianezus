# Analytics

## Estado
Implementado / Operativo (La inyección dinámica de scripts de seguimiento externos —Google Analytics, Google Tag Manager, Facebook Pixel, TikTok Pixel, Hotjar— basada en la configuración activa del CMS, junto con el componente integrado de Vercel Analytics, está completamente operativa).

---

## Objetivo
Medir el tráfico de visitas, analizar las interacciones y comportamiento de navegación de los clientes y registrar eventos de embudo de conversión publicitario en plataformas de marketing externas para optimizar el retorno de inversión (ROI) en campañas de adquisición.

---

## Descripción General
El módulo Analytics funciona de forma centralizada y pasiva. A nivel de infraestructura de Next.js, carga de manera global el componente `<Analytics />` de Vercel para monitorizar el rendimiento de LCP/CLS y visitas. Paralelamente, el componente dinámico `<AnalyticsScripts />` lee el bloque `config.analytics` inyectado por el CMS; si la medición está habilitada y se configuran los IDs correspondientes en el panel, el sistema inyecta en el navegador de los clientes los píxeles de Google Analytics, GTM, Facebook Pixel, TikTok Pixel y Hotjar de forma automatizada mediante estrategias de carga optimizadas.

---

## Usuarios
* **Administrador**: Inserta los identificadores de rastreo (ej. `G-XXXX`, GTM ID) en el panel del CMS y analiza los dashboards analíticos en sus respectivas plataformas externas.
* **Sistema (AnalyticsScripts)**: Lee la configuración, valida la presencia de IDs de seguimiento e inyecta dinámicamente las etiquetas script utilizando la prioridad idónea de Next.js (`strategy="afterInteractive"`).

---

## Casos de Uso
* **Habilitar/Deshabilitar Analíticas**: Activar globalmente la inyección de píxeles publicitarios en el sitio.
* **Vincular Google Analytics / Tag Manager**: Añadir identificadores de Google para rastrear visitas y eventos personalizados de navegación.
* **Integrar Píxeles de Conversión (FB / TikTok)**: Cargar códigos de píxel para registrar eventos de PageView y optimizar el retorno de anuncios pagados.
* **Habilitar Hotjar**: Inyectar el código de Hotjar para registrar mapas de calor de clicks y grabaciones de interacción táctil.

---

## Flujo Funcional
1. El storefront inicia sesión y renderiza el layout raíz `app/layout.tsx`.
2. Se ejecuta el renderizado de `<AnalyticsScripts />` y `<Analytics />` (de Vercel).
3. `AnalyticsScripts` recupera la configuración actual de analíticas en `useStudioConfig()`:
   * Si `tracking.enabled` es falso ➔ se retorna un valor vacío (`null`) y se bloquea la inyección de scripts.
   * Si `tracking.enabled` es verdadero ➔ evalúa de forma atómica la presencia de IDs.
4. Si `googleAnalyticsId` está configurado ➔ inyecta el script oficial de Google Tag Manager y dispara la inicialización de `gtag()`.
5. Si se define `facebookPixelId` ➔ inyecta la librería de Facebook y ejecuta `fbq('track', 'PageView')`.
6. Si se configuran `tiktokPixelId` o `hotjarId` ➔ ejecuta la misma inyección de scripts utilizando la estrategia `afterInteractive` de Next.js.
7. El navegador descarga y ejecuta los píxeles de rastreo una vez que la página principal se vuelve interactiva, minimizando penalizaciones de velocidad de carga inicial.

---

## Componentes
* **`AnalyticsScripts`** ([components/layout/analytics-scripts.tsx](file:///c:/Users/Usuario/Desktop/nezus-website-main/components/layout/analytics-scripts.tsx)): Componente integrador de lógica de analíticas en el cliente.
* **`Analytics`** (de `@vercel/analytics/next`): Componente de análisis de velocidad y auditorías de rendimiento en Vercel.

---

## Hooks
* **`useStudioConfig`**: Obtiene el objeto de analíticas de Experience Studio.

---

## Providers
No aplica.

---

## Contextos
No aplica.

---

## Flujo de Datos
```
[ studio_config expone IDs de Analíticas y flag active ]
                           ↓ (Server Render)
[AnalyticsScripts carga variables en el cliente]
                           ↓ (Si tracking.enabled = true)
[Next.js Script inyecta librerías con strategy="afterInteractive"]
                           ↓
[Píxeles externos inicializan PageView y reportan a nubes (Google/Facebook/TikTok)]
```

---

## Base de Datos
* **`studio_config`**: Almacena el bloque `analytics` que contiene los campos `enabled`, `googleAnalyticsId`, `googleTagManagerId`, `facebookPixelId`, `tiktokPixelId` y `hotjarId`.

---

## Endpoints
Este módulo no dispone de Route Handlers dedicados. Las transacciones y reportes analíticos viajan de forma directa desde el navegador de los clientes a los servidores de analíticas de terceros.

---

## Dependencias
* **Módulos de los que depende**: `lib/supabase/client` (para recuperar la configuración de analíticas del CMS), `next/script` (para carga asíncrona optimizada de etiquetas).
* **Módulos que dependen de él**: `RootLayout` ([app/layout.tsx](file:///c:/Users/Usuario/Desktop/nezus-website-main/app/layout.tsx)), que monta los scripts analíticos de forma global.

---

## UX
* **Carga**: Al utilizar la propiedad `afterInteractive` en la carga de los scripts, se evita congelamientos en la interacción del cursor, asegurando una carga del storefront rápida percibida por el cliente.

---

## Accesibilidad
No aplica.

---

## SEO
* **Impacto**: Cargar scripts de analítica pesados de forma diferida garantiza que el navegador consiga una puntuación excelente de rendimiento móvil (LCP/TBT) en auditorías web de motores de búsqueda.

---

## Rendimiento
* **Optimización**: El uso de la estrategia de Next.js `afterInteractive` difiere la descarga de los scripts de seguimiento externos hasta que se completa la carga del hilo principal de la página, mitigando pérdidas de velocidad e interactividad en móviles.

---

## Seguridad
* **Protección**: Las URLs de descarga de scripts están limitadas a las CDN seguras oficiales de Google, Facebook, TikTok y Hotjar. Las variables inyectadas de IDs se validan sintácticamente como cadenas antes de montarse.

---

## Limitaciones actuales
* El e-commerce carece de mapeo y disparo de eventos de conversión avanzados estructurados en el checkout (ej. disparar `Purchase` de Facebook Pixel o transacciones de comercio electrónico mejorado en GA4 al completar una orden). Las plataformas externas solo registran visitas de página (`PageView`).

---

## Riesgos
* Modificaciones de políticas de bloqueo de cookies o sistemas bloqueadores de publicidad (AdBlockers) del cliente pueden interrumpir el rastreo, un problema común en este tipo de implementaciones.

---

## Oportunidades de mejora
* Implementar el rastreo de eventos estructurados de conversión comercial (ej. `AddToCart`, `InitiateCheckout`, `Purchase`) en el Checkout y catálogo de productos para enviar detalles del valor y artículos comprados a Facebook y Google Analytics.

---

## Archivos relacionados
* `components/layout/analytics-scripts.tsx`
* `app/layout.tsx`

---

## Dependencias técnicas
* `next/script` (gestor de scripts asíncronos)
* `@vercel/analytics` (analítica de rendimiento de Vercel)

---

## Resumen Ejecutivo
El sistema analítico de Nezus ofrece un inyector dinámico de píxeles publicitarios configurable desde el CMS, optimizando el rendimiento de carga del storefront mediante la descarga diferida de scripts externos. Sin embargo, la ausencia de registro de eventos comerciales estructurados en el flujo de carrito y compra limita el alcance publicitario del e-commerce, representando la principal oportunidad técnica para poder optimizar y medir campañas de marketing a nivel Enterprise.
