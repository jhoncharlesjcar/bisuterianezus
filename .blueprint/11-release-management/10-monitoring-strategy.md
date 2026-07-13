# Estrategia de Monitoreo (10-monitoring-strategy.md)

Este documento establece las pautas para monitorear el comportamiento técnico de la tienda y recolectar estadísticas de uso real en producción.

---

## Métricas Técnicas y Alertas

### 1. Disponibilidad y Errores
* **Disponibilidad Web (Uptime)**: Monitorear la respuesta HTTP del storefront cada 60 segundos desde múltiples zonas geográficas de Sudamérica.
* **Errores de Servidor (HTTP 5xx)**: Alertas automáticas enviadas al DevOps Lead si los Route Handlers de pedidos (`POST /api/orders`) devuelven respuestas de error de base de datos consecutivas.
* **Errores de Cliente (Javascript Crash)**: Recolectar errores no capturados (Error Boundaries) en el navegador del usuario para identificar regresiones funcionales.

### 2. Rendimiento (Core Web Vitals)
* Monitorear los tiempos de LCP y TTFB a través de la API de Vercel Analytics para asegurar cargas veloces continuas.
