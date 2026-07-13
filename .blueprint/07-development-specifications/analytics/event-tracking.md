# Feature: Event Tracking y Embudos de Conversión

---

## Objetivo
Implementar el módulo de analíticas no invasivo (Event Tracking) que registra las interacciones clave del cliente (adición al carrito, vistas de joyas destacados, clicks en videos de campaña y pasos del checkout) de forma asíncrona y no bloqueante.

---

## Contexto
Proporciona al atelier métricas objetivas de uso de la tienda para optimizar la maquetación visual del Experience Studio y ajustar estrategias comerciales de stock de joyería.

---

## Referencias
* Product Specification: [success-metrics.md](file:///c:/Users/Usuario/Desktop/nezus-website-main/.specs/02-product-specifications/success-metrics.md)
* Technical Design: [logging-monitoring.md](file:///c:/Users/Usuario/Desktop/nezus-website-main/.specs/05-technical-design/logging-monitoring.md)
* Implementation Plan: [00-master-roadmap.md](file:///c:/Users/Usuario/Desktop/nezus-website-main/.specs/06-implementation-plan/00-master-roadmap.md)

---

## Alcance
* **Permitido**: Crear un helper de tracking asíncrono en cliente, persistir eventos en base de datos Supabase con marcas temporales anónimas e inyectar disparadores de eventos en botones del checkout y reproductor de video.
* **Fuera de Alcance**: Compartir datos con trackers de terceros invasivos (ej: Facebook Pixel o Google Analytics pesados) que ralenticen el renderizado y degraden el rendimiento móvil inicial.

---

## Dependencias
* Checkout e integración transaccional de órdenes (`F15`).

---

## Archivos involucrados
* `[NUEVO]` `lib/utils/analytics-tracker.ts` (Servicio de despacho de eventos de analíticas)
* `[NUEVO]` `app/api/analytics/track/route.ts` (API de persistencia de eventos de navegación)

---

## Flujo esperado
1. El Cliente clica "Agregar al Carrito".
2. Se invoca de forma asíncrona la función `trackEvent('add_to_cart', { productId: '...' })`.
3. El helper despacha la petición al servidor sin bloquear el renderizado ni ralentizar la navegación.
4. El servidor registra el evento en la tabla `analytics_events`.

---

## Casos exitosos
* Registro correcto de pasos de checkout para auditar la conversión de ventas.

---

## Casos de error
* Falla de red de analíticas ➔ ignorar el error de forma silenciosa para que la experiencia de compra del cliente nunca se vea interrumpida por fallas de tracking.

---

## Estados
* **Disabled**: Si el navegador del usuario tiene habilitada la directiva de no seguimiento (Do Not Track - DNT).

---

## Validaciones
* El payload enviado no debe incluir contraseñas, tokens bancarios o datos personales explícitos identificables.

---

## Reglas de negocio
* El registro de métricas es puramente estadístico. Debe resguardarse la privacidad del cliente en base a normativas vigentes.

---

## Requisitos técnicos
* Uso preferencial de la API nativa no bloqueante `navigator.sendBeacon` o mediante tareas de baja prioridad (`requestIdleCallback`).

---

## Seguridad
* Sanitización de los payloads del evento antes de insertar en base de datos PostgreSQL.

---

## Performance
* Cero interrupciones del hilo principal de JavaScript. Impacto en Lighthouse Performance = 0.

---

## Criterios de aceptación
* [ ] Las peticiones de analíticas se despachan de forma asíncrona y diferida.
* [ ] El catálogo y checkout operan al 100% de velocidad incluso si la API de analíticas es bloqueada por el navegador del cliente.

---

## Casos de prueba
* *TC-ET-01*: Validar que al pulsar en "Realizar Pedido" se despache la llamada `/api/analytics/track` de forma paralela sin retener la redirección a la pantalla de éxito.

---

## Riesgos
* Sobrecarga de base de datos relacional Supabase con miles de registros de eventos inútiles. Mitigado agrupando y purgando registros antiguos periódicamente.

---

## Rollback
* Desactivar el flag de tracking de analíticas en las variables de entorno, apagando los despachadores en el cliente.

---

## Documentación que debe actualizarse
* `.specs/02-product-specifications/success-metrics.md`

---

## Estado
Ready
