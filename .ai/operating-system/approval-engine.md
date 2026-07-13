# approval-engine.md: Motor de Aprobaciones (Approval Engine)

Este documento detalla la gobernanza de aprobaciones en base a la criticidad de la decisión.

---

## 🚦 Niveles de Aprobación Exigidos

### 1. Decisiones Autónomas (Sin Escalamiento)
* *Alcance*: Parches tipográficos, optimización automática de imágenes, formateo lint, y updates de documentación operativa menor.
* *Aprobación*: El especialista operativo ejecuta y documenta de forma autónoma.

### 2. Decisiones de Doble Especialista
* *Alcance*: Modificaciones de base de datos SQL, alteración de layouts responsivos, y cambios en la secuencia de slots del Page Builder.
* *Aprobación*: Requiere la revisión y firma cruzada del director del área (ej. Software Architect) y el especialista de calidad (ej. QA Director).

### 3. Decisiones Estratégicas (Requiere CPA)
* *Alcance*: Reestructuración del roadmap, alteración de tipografías y colores oficiales HSL, y pasarelas de pago de terceros.
* *Aprobación*: Requiere la aprobación formal y firma inmutable del **Chief Product Architect (CPA)**.
