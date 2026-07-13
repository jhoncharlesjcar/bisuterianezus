# Registro y Monitoreo (Logging & Monitoring)

Este documento define la estrategia de recolección de eventos de error de backend, telemetría de velocidad y monitorización de conversiones comerciales.

---

## 1. Niveles de Registro de Logueo (Log Levels)

El sistema clasifica las bitácoras en cuatro niveles lógicos estandarizados:

* **INFO**: Registro de eventos del ciclo de vida ordinarios (ej. creación de borradores en CMS, revalidación de caché de página completada).
* **WARN**: Advertencias lógicas de negocio que no rompen el sistema (ej. cupones expirados introducidos en checkout, llamadas a páginas inexistentes).
* **ERROR**: Excepciones capturadas de servidor controladas (ej. fallos en la consulta del catálogo de joyas, timeouts de Supabase).
* **FATAL**: Caídas de infraestructura críticas (ej. fugas de variables secretas, desconexión completa con la base de datos).

---

## 2. Monitoreo de Rendimiento Real (Telemetry)

Se implementará telemetría del lado del cliente y servidor para reportar de forma continua:
* **Métricas Web Vitals**: Monitorización del TTFB, LCP y CLS de los compradores reales.
* **Tiempos de Ejecución API**: Milisegundos empleados por los Route Handlers para despachar órdenes de compra.
* **Errores de Red**: Frecuencia de fallos HTTP `5xx` devueltos por el servidor.

---

## 3. Alertas Críticas de Negocio

El sistema registrará alertas inmediatas dirigidas al canal de soporte técnico si se detecta alguno de los siguientes patrones de negocio anómalos:
* Incremento de peticiones fallidas en el endpoint `/api/orders` superior al **5%** en un margen de 10 minutos.
* Intentos de accesos administrativos recurrentes fallidos desde la misma dirección IP.
* Degradación de las puntuaciones de velocidad de Lighthouse móviles por debajo de 85 puntos en producción.
