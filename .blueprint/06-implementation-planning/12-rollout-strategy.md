# Estrategia de Lanzamiento - Rollout Strategy (12-rollout-strategy.md)

Este documento establece las políticas de empaquetamiento, versionado semántico, despliegue progresivo, monitoreo de telemetría y validación post-lanzamiento en producción para la plataforma de **Nezus Bisutería**.

---

## 1. Despliegue Progresivo e Incremental

El despliegue de nuevas características sigue una secuencia estructurada de entornos de red para minimizar el impacto ante fallos latentes:

```
┌────────────────────────────────────────────────────────┐
│               Entorno local de Desarrollo              │
└───────────────────────────┬────────────────────────────┘
                            ▼
┌────────────────────────────────────────────────────────┐
│             Entorno de Staging (Pre-Producción)        │
│    → Pruebas E2E automatizadas completas.              │
│    → Validación RLS de base de datos espejo.           │
└───────────────────────────┬────────────────────────────┘
                            ▼
┌────────────────────────────────────────────────────────┐
│            Producción bajo Feature Flags               │
│    → Acceso restringido a cuentas beta/admin.          │
│    → Activación de telemetría y logs detallados.       │
└───────────────────────────┬────────────────────────────┘
                            ▼
┌────────────────────────────────────────────────────────┐
│               Despliegue General (General Access)      │
│    → Liberación al 100% de clientes.                  │
│    → Crawling inicial de sitemaps.                     │
└────────────────────────────────────────────────────────┘
```

---

## 2. Versionado Semántico (SemVer)

Se adopta el estándar de **Versionado Semántico (SemVer 2.0.0)** para clasificar los cambios del código:

> `MAJOR.MINOR.PATCH` (Ejemplo: `2.2.1`)

* **PATCH**: Incremento en correcciones de errores retrocompatibles (ej. corrección de un color en el footer).
* **MINOR**: Incremento al añadir nuevas funcionalidades de forma retrocompatible (ej. integración de la Epic de Video Commerce).
* **MAJOR**: Incremento al introducir cambios incompatibles o de gran reestructuración arquitectónica (ej. migración a la v3.0 con el nuevo embudo de checkout y rediseño completo).

---

## 3. Monitoreo y Telemetría en Vivo

Para garantizar la estabilidad operacional post-lanzamiento, se configuran las siguientes herramientas de observabilidad:

* **Seguimiento de Errores (Error Tracking)**: Integración de Sentry o herramienta similar en el cliente y servidor para capturar y agrupar de forma automática excepciones no controladas.
  * *Métricas Críticas*: Tasa de errores en API `/api/orders` y `/api/coupons/validate` debe mantenerse en **0%**.
* **Monitoreo del Rendimiento en Tiempo Real (RUM)**: Monitorear la velocidad de carga de usuarios reales.
  * *Métricas Críticas*: 95% de las visitas deben experimentar LCP < 2.5s y CLS = 0.
* **Alertas Tempranas**: Alertas automáticas enviadas al equipo de ingeniería si las excepciones HTTP 500 superan las 5 incidencias en un lapso de 10 minutos.

---

## 4. Validación Post-Lanzamiento (Sanity Checks)

Inmediatamente después de realizar un despliegue en vivo en producción, el QA Lead ejecutará de forma manual los siguientes pasos:

1. **Test de Compra Real**: Realizar una compra real de una joya de prueba barata en la tienda, validando el decremento en stock en base de datos, el registro del ticket y el envío del mensaje detallado hacia el WhatsApp del taller de Nezus.
2. **Auditoría de Consola**: Comprobar que la consola de desarrollo del navegador en la Home e iframe del Experience Studio esté completamente limpia de errores de red, seguridad o memoria.
3. **Rollback Verification**: Probar la desactivación de la característica mediante su Feature Flag asociada para confirmar que el sistema regresa a su estado previo sin incidentes.
