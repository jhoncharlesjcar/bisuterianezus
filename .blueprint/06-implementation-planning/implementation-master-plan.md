# Plan Maestro de Implementación (implementation-master-plan.md)

Este documento consolidado representa el **Plan Maestro de Implementación de la Fase 6** para la evolución y desarrollo de la plataforma digital de lujo **Nezus Bisutería**. Su objetivo es unificar la visión estratégica de los arquitectos de software, gerentes de proyecto e ingenieros de calidad en una hoja de ruta cohesiva, ejecutable y mantenible.

---

## 1. Orden Completo de Implementación (Secuencia Estratégica)

La evolución técnica de Nezus se estructurará de forma incremental a través de 6 versiones estratégicas bien delimitadas:

```
v2.1 (Seguridad y RLS) ──> v2.2 (Experience Studio) ──> v2.3 (Campañas)
                                                               │
                                                               ▼
v3.0 (Luxury Launch)   <──   v2.5 (SEO Platform)     <── v2.4 (Video Commerce)
```

1. **v2.1 — Correcciones Críticas e Integridad (Seguridad y Stock)**: Seguridad lógica a nivel de base de datos y triggers atómicos de stock.
2. **v2.2 — Experience Studio (Autonomía CMS)**: Lienzo visual desacoplado e interactivo con mensajería bidireccional segura (`postMessage`).
3. **v2.3 — Plataforma de Campañas (Marketing Seguro)**: Motor de cupones con validación transaccional doble.
4. **v2.4 — Video Commerce (Optimización de Ancho de Banda)**: Reproducción de video diferida optimizada mediante CDN Cloudinary.
5. **v2.5 — SEO Platform (Indexabilidad Orgánica)**: Metadatos estáticos desde el servidor, microdatos estructurados JSON-LD y sitemaps ISR.
6. **v3.0 — Luxury Commerce Platform (Lanzamiento Consolidado)**: Despliegue de storefront, catálogo dinámico, checkout con WhatsApp, lenguaje de movimiento GPU a 60 FPS y analíticas operativas.

---

## 2. Prioridades Estratégicas y Dependencias Críticas

* **Prioridad Operacional Crítica (F1, F2)**: La integridad transaccional del stock y las políticas de seguridad RLS de Supabase representan las bases obligatorias. No se puede desarrollar el carrito o catálogo interactivo si la seguridad de base de datos no está blindada.
* **Desarrollo en Paralelo**: Tras estabilizar la v2.1, el equipo técnico se dividirá de forma eficiente en tres flujos independientes:
  * *Track A (CMS)*: Desarrollo del Experience Studio.
  * *Track B (Presentación)*: Maquetación del Storefront Premium y del lenguaje de movimiento (Motion).
  * *Track C (SEO & Marketing)*: APIs de metadatos, datos estructurados y validaciones de cupones.
* **Bloqueo Crítico**: La integración final del Checkout en un solo paso (`F15`) está bloqueada por el frontend del Storefront, las APIs de validación de cupones y los triggers relacionales de stock.

---

## 3. Riesgos Principales y Mitigación

* **Race Conditions en Stock Único (Alta Severidad)**: Mitigado mediante triggers transaccionales atómicos PostgreSQL en el servidor que cancelan de inmediato la compra de joyas si el stock de base de datos cae de cero.
* **Pérdida de Rendimiento Móvil (Alta Severidad)**: Mitigado por el Lazy Video Player (bloqueando descargas de video fuera de pantalla), inyección forzada de silent flag (`muted`) en autoreproducción y animaciones confinadas a propiedades GPU (`transform`, `opacity`).
* **Inyección de Código en CMS (Media Severidad)**: Mitigado por Origin Lock estricto en la mensajería del iframe y validaciones sintácticas en los inputs del panel administrativo del Host.

---

## 4. Cronograma Recomendado

| Versión | Alcance / Hitos Técnicos | Estimación en Puntos de Historia (SP) | Esfuerzo Estimado en Horas |
| :---: | :--- | :---: | :---: |
| **v2.1** | RLS en Supabase, Transacciones de Stock de Pedidos | 5 SP | 36 horas |
| **v2.2** | Experience Studio, Iframe Bridge, Scheduler | 18 SP | 114 horas |
| **v2.3** | Motor de Cupones Servidor, Banners Dinámicos | 3 SP | 24 horas |
| **v2.4** | Cloudinary integration, Lazy Video Commerce Player | 5 SP | 28 horas |
| **v2.5** | Server Metadata, JSON-LD Schemas, Sitemap XML | 8 SP | 52 horas |
| **v3.0** | Storefront UI, Catalog Filters, Checkout, Motion, Analytics | 15 SP | 134 horas |
| **Total** | **Evolución Completa de la Plataforma** | **54 SP** | **388 horas** |

---

## 5. Estrategia de Releases (Despliegues)

* **Uso de Feature Flags**: La funcionalidad del Experience Studio, Video Commerce y Cupones se despliega a producción inactiva tras compuertas condicionales para pruebas controladas por cuentas de administración verificadas.
* **Versionado**: Gestión semántica del software (SemVer 2.0.0).
* **Protocolo de Rollback**: Reversión automática en menos de 2 minutos del commit de producción en el Edge de red si la tasa de fallas en `/api/orders` excede el 1% en un rango de 5 minutos, o si los FPS móviles caen por debajo de 30 FPS.

---

## 6. Recomendaciones para Mantener la Calidad del Producto

Para asegurar que Nezus Bisutería mantenga su carácter de atelier digital de lujo y excelente rendimiento técnico, se establecen las siguientes reglas operacionales:

1. **Respeto Absoluto de las Pautas de Movimiento (AGENTS.md)**: El equipo de desarrollo tiene prohibido añadir rebotes (bounces), escalados indiscriminados o animaciones lentas que destruyan la UX. QA auditará activamente que las transiciones corran a 60 FPS estables.
2. **Chequeos de Core Web Vitals en CI/CD**: Automatizar auditorías en el pipeline de desarrollo para impedir fusiones de ramas si la métrica Largest Contentful Paint (LCP) móvil supera los 2.5 segundos, o si la consola reporta cualquier layout shift (CLS > 0).
3. **Control de Deuda Técnica (Definition of Done)**: Mantener un tipado TypeScript del 100% (evitando `any`), cobertura mínima del 80% en pruebas del core del CMS y base de datos relacional limpia de código redundante.
