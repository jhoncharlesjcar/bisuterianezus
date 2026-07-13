# Plan de Reversión - Rollback Plan (08-rollback-plan.md)

Este plan de contingencia detalla los disparadores, tiempos máximos y comandos necesarios para restaurar la tienda a su estado previo estable en caso de fallos catastróficos.

---

## Directrices de Reversión (Rollback)

### 1. Cuándo Revertir (Disparadores)
* Aumento repentino de errores de servidor (HTTP 500) en el flujo de checkout mayor al 5%.
* Caída del sitio por fallos de infraestructura no resueltos en menos de 10 minutos.
* Detección de una brecha de seguridad activa o pérdida de integridad de stock.

### 2. Cómo Revertir (Procedimiento Técnico)
* **Reversión del Hosting (Vercel)**: Redirigir el alias de producción al despliegue anterior exitoso de forma instantánea utilizando la consola del hosting (tiempo estimado: < 1 minuto).
* **Reversión de Base de Datos**: Si la migración modificó esquemas incompatibles, restaurar el Dump SQL del backup pre-lanzamiento tomado en el Paso 1.
