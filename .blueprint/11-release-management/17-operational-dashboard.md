# Tablero Operacional - Operational Dashboard (17-operational-dashboard.md)

Este documento detalla la estructura y las métricas clave de negocio y técnicas que deben consolidarse en la consola de monitoreo operacional de **Nezus Bisutería**.

---

## Estructura de Métricas del Tablero

### 1. Métricas de Conversión y Ventas
* **Volumen de Ventas Diarias**: Facturación acumulada en soles.
* **Tasa de Conversión**: Porcentaje de visitantes que completan una orden de compra.
* **Carritos Abandonados**: Cantidad de carritos iniciados que no se concretan, con meta de abandono por debajo del 25%.

### 2. Métricas Técnicas de Estabilidad
* **Tasa de Errores (Error Rate)**: Porcentaje de peticiones fallidas HTTP 500 (Meta: < 0.1%).
* **Disponibilidad (Uptime)**: Monitorear disponibilidad web (Meta: 99.9% de uptime real).
* **Tiempos Core Web Vitals**: LCP e INP promedio recolectados de usuarios reales.
