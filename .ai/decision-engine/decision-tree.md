# decision-tree.md: Árbol de Decisiones del Proyecto

Este flujo lógico debe ser ejecutado mentalmente por cualquier agente antes de recomendar o implementar un cambio.

---

## 🗺️ Flujo Lógico de Decisión

```
¿La funcionalidad o modificación propuesta...
  │
  ├── 1. ¿Rompe la estética editorial o introduce rebotes visuales?
  │      └── SÍ ➔ RECHAZAR O REDISEÑAR
  │
  ├── 2. ¿Flexibiliza o desactiva políticas de seguridad RLS en base de datos?
  │      └── SÍ ➔ RECHAZAR DE INMEDIATO
  │
  ├── 3. ¿Reduce el rendimiento web (LCP > 2.0s o CLS > 0)?
  │      └── SÍ ➔ OPTIMIZAR POR HARDWARE O RECHAZAR
  │
  └── NÓ (a todo lo anterior) ➔ PROCEDER A IMPLEMENTAR
```
