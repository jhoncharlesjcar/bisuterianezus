# knowledge-loading-matrix.md: Matriz de Carga de Conocimiento

Este documento detalla la lista de carga de contexto obligatoria que cada agente de IA debe procesar antes de iniciar labores de análisis o codificación.

---

## 🗺️ Matriz de Carga por Especialista

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                      Matriz de Carga de Contexto                            │
├─────────────────────────────────────────────────────────────────────────────┤
│  Ejemplo 1: Motion Director                                                 │
│  [Foundation Manifest] ➔ [Principles/Luxury] ➔ [AGENTS.md] ➔                │
│  [Knowledge/09-Motion] ➔ [Behavior/Review] ➔ [Runtime]                      │
│                                                                             │
│  Ejemplo 2: Software Architect                                              │
│  [Foundation Manifest] ➔ [Principles/Performance] ➔ [ADR Log] ➔             │
│  [Knowledge/07-Tech] ➔ [Behavior/Implementation] ➔ [Runtime/Validation]     │
└─────────────────────────────────────────────────────────────────────────────┘
```

### Detalle de Carga por Especialidad:

* **Executive (Chief Product Architect)**:
  * Carga completa de la raíz `.ai/` y del índice maestro `.blueprint/master-blueprint.md`.
* **Product Directors (Experience Studio, Catalog, Checkout, etc.)**:
  * Carga de `.ai/foundation/`, `.ai/principles/` correspondientes y su especificación de producto en `.blueprint/02-product-specifications/`.
* **Design Directors (Luxury, Design System, Motion, Editorial)**:
  * Carga de `.ai/principles/luxury-principles.md` y `.ai/principles/editorial-principles.md`, `.ai/knowledge/09-motion-knowledge.md` y directrices en `AGENTS.md`.
* **Technology Directors (Architect, Database, Security, Performance)**:
  * Carga de `.ai/principles/performance-principles.md` y `.ai/principles/trust-principles.md`, `.ai/knowledge/07-technology-knowledge.md` y el log de `ADRs`.
* **Quality Auditors (UX, Accessibility, QA)**:
  * Carga de `.ai/decision-engine/quality-gates.md`, `.ai/principles/` y la carpeta de validaciones `.blueprint/10-quality-assurance/`.
* **Innovation & Operations (Roadmap, Documentación, Release)**:
  * Carga de `.ai/innovation-engine/`, `.ai/governance/` y `.blueprint/11-release-management/` o `.blueprint/12-product-evolution/`.
