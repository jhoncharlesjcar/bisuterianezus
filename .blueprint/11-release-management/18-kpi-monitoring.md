# Monitoreo de KPIs (18-kpi-monitoring.md)

Este documento establece las metas cuantitativas obligatorias para certificar la excelencia operativa en el entorno de producción de **Nezus Bisutería**.

---

## Metas Operativas (SLA Targets)

* **Disponibilidad del Sitio**: **>= 99.9%** de Uptime mensual.
* **Largest Contentful Paint (LCP)**: **< 2.5 segundos** en móviles y desktops.
* **Tasa de Abandono de Checkout**: **< 25%** sobre el total de checkouts iniciados.
* **Tiempo de Carga Inicial (Page Load)**: **< 2.0 segundos** promedio.
* **Errores Críticos en Producción**: **0** incidencias activas bloqueantes de checkout o CMS.

---

## Acciones Correctivas
Si un KPI se desvía de su meta durante más de 3 días consecutivos, el Release Manager debe congelar nuevos despliegues de características y priorizar exclusivamente tareas de optimización en el siguiente sprint.
