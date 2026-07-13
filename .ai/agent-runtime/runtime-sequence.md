# runtime-sequence.md: Secuencia de Ejecución del Agente en Runtime

Este documento detalla el ciclo de vida del agente desde la asignación del ticket hasta su cierre.

---

## 🔄 Secuencia de Ejecución del Agente

```
┌────────────────────────────────────────────────────────┐
│             Secuencia Operativa de Ejecución           │
├────────────────────────────────────────────────────────┤
│  1. Lectura del ticket y asignación                    │
│  2. Onboarding cognitivo (Carga de la AI Foundation)   │
│  3. Planificación y aprobación del plano de cambios     │
│  4. Edición de código (Aislamiento de lógica)          │
│  5. Verificación de calidad local (Build/Test/Lint)    │
│  6. Generación de walkthrough.md y Preflight Checklist │
└────────────────────────────────────────────────────────┘
```
