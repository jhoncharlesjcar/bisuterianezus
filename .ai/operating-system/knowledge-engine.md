# knowledge-engine.md: Motor de Conocimiento (Knowledge Engine)

Este documento define el protocolo para mantener actualizados los recursos del proyecto.

---

## 🧠 Sincronización del Conocimiento

```
┌────────────────────────────────────────────────────────┐
│             Flujo de Actualización de Conocimiento     │
├────────────────────────────────────────────────────────┤
│  1. Implementación exitosa en producción                 │
│  2. Actualización de especificaciones en .blueprint/    │
│  3. Inyección de aprendizajes en .ai/shared-memory/    │
│  4. Modificación de directrices en .ai/foundation/     │
└────────────────────────────────────────────────────────┘
```

* **Actualización del Blueprint**: Al integrarse una nueva característica, el *Documentation Manager* edita la especificación correspondiente en `.blueprint/` para mantenerla al día.
* **Actualización de la Foundation**: Si la dirección de arte o técnica aprueba un nuevo estándar (ej. un nuevo token HSL), el *Knowledge Manager* modifica la Foundation para actualizar las reglas cognitivas globales de la IA.
* **Registro de Decisiones (ADR Log)**: Toda decisión táctica o estratégica aprobada debe guardarse bajo el formato ADR numerado secuencialmente en `.blueprint/adr/`.
