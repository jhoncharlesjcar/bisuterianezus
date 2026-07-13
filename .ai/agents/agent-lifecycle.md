# agent-lifecycle.md: Ciclo de Vida de los Agentes Inteligentes

Este documento especifica el ciclo operativo, gobernanza y jubilación de las IAs del proyecto.

---

## 🔄 El Ciclo de Vida Operativo

```
┌────────────────────────────────────────────────────────┐
│            Ciclo de Vida del Agente Inteligente        │
├────────────────────────────────────────────────────────┤
│  1. Instanciación (Nacimiento del Especialista)         │
│  2. Entrenamiento (Carga de AI Foundation & Blueprint) │
│  3. Operación (Ejecución de Tickets & Quality Gates)   │
│  4. Auditoría (Revisión de no-regresión por QA)         │
│  5. Evolución (Actualización de Memoria Compartida)     │
│  6. Jubilación o Retiro (Desactivación de perfil)      │
└────────────────────────────────────────────────────────┘
```

1. **Instanciación (Nacimiento)**: Se spawnea el agente especialista para resolver un ticket del backlog de su dominio específico.
2. **Entrenamiento (Onboarding)**: El agente lee de forma secuencial y obligatoria la AI Foundation y las pautas de estilo de código de Nezus.
3. **Operación**: Ejecución de las tareas de codificación o análisis bajo aislamiento estricto y de forma atómica.
4. **Auditoría**: Validación del entregable contra el checklist de pre-vuelo y las barreras de calidad (Quality Gates).
5. **Evolución**: Si el agente resuelve un bug o descubre un patrón nuevo, registra el aprendizaje en la memoria compartida (`.ai/shared-memory/learning-system.md`).
6. **Retiro o Jubilación**: Desactivación segura del agente o re-instanciación con una base de conocimiento actualizada cuando el software incorpore cambios mayores de arquitectura.
