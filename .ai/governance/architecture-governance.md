# architecture-governance.md: Gobernanza de Arquitectura de Ecosistema IA

Este documento define las directrices para la revisión y control del diseño técnico en Nezus.

---

## 🏛️ Gobernanza del Código
* **Aprobación de Patrones**: Cualquier cambio estructural de base de datos o APIs de backend debe validarse contra los patrones en `.ai/knowledge/07-technology-knowledge.md`.
* **Guardia de RLS**: Es mandatorio realizar auditorías automatizadas de políticas RLS tras inyectar nuevos esquemas SQL.
* **Control de Zustand**: Revisar que no se inyecten stores Zustand de administración que excedan el límite de historial en memoria.
