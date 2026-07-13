# Estrategia de Pruebas (Testing Strategy)

Este documento establece la metodología de pruebas automatizadas y manuales requeridas para garantizar la estabilidad, inmunidad ante regresiones y fiabilidad comercial de la plataforma Nezus.

---

## 1. Tipos de Pruebas y Cobertura Requerida

El plan de aseguramiento de calidad (QA) se estructura en tres niveles:

| Tipo de Prueba | Foco de Validación | Cobertura Mínima | Herramienta Propuesta |
| :--- | :--- | :--- | :--- |
| **Unitarias (Unit)** | Funciones matemáticas de cupones y formateadores. | **90% de cobertura** | Framework de pruebas JS estándar |
| **Integración (Integration)** | Sincronización del carrito, login y llamadas a APIs. | **75% de cobertura** | Entornos de pruebas de integración |
| **Extremo a Extremo (E2E)** | Flujo crítico de Checkout, creación en CMS y RLS de BD. | Flujos críticos completos | Framework de pruebas de navegador |

---

## 2. Pruebas de Negocio Críticas (Prioridad de Automatización)

Se prohíben despliegues a producción si las siguientes pruebas automatizadas no se ejecutan con éxito:
* **Validación Transaccional de Pedidos**: Confirmar que al realizar un pedido, las cantidades de stock del catálogo se decrementan de forma atómica y exacta en la base de datos de PostgreSQL, y que se registra el log en la bitácora.
* **Integridad de Cupones**: Comprobar que el sistema rechaza de forma forzada cupones expirados, cupones con montos mínimos no alcanzados o cupones duplicados.
* **Bypass de Precios**: Verificar que los Route Handlers de API de creación de pedidos re-calculan los subtotales de forma independiente y rechazan cualquier intento de forzar precios alterados desde el navegador.

---

## 3. Pruebas de UX y Accesibilidad

* **Auditoría Lighthouse en CI**: Automatizar la auditoría de rendimiento en cada rama de desarrollo, bloqueando fusiones (merges) si el CLS es superior a `0.05` o si el rendimiento móvil cae por debajo de 90.
* **Navegación Teclado**: Automatizar simulaciones que verifiquen que todos los formularios de checkout y perfiles son completables navegando estrictamente con la tecla `Tab` e introduciendo confirmaciones por teclado.
