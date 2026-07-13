# review-engine.md: Motor de Revisión (Review Engine)

Este documento establece el protocolo de revisión recíproca (Peer Review) entre especialistas e ingenieros de calidad.

---

## 🔎 Protocolo de Revisión

### 1. Qué debe revisarse
* Modificaciones de código en base de datos, APIs o frontend.
* Nuevas plantillas de diseño y espaciados HSL.
* Cambios en la documentación o sitemaps dinámicos.

### 2. Quién revisa y cuándo
* Las revisiones técnicas de Next.js/Postgres son auditadas por el **Quality Assurance Director** antes de pasar a la Release.
* Las modificaciones estéticas y de Luxury Motion son revisadas obligatoriamente por el **Luxury Design Director** y el **Motion Director** al completarse la implementación local.

### 3. Aprobación y Rechazo
* **Aprobación**: Se concede únicamente si se cumplen todas las Quality Gates.
* **Rechazo**: Si se detecta un warning de build, una caída de cobertura inferior al 80% o rebotes elásticos en el movimiento. El agente revisor detalla el error en el chat y devuelve la tarea a la fase de edición.
* **Escalamiento**: En caso de desacuerdo insalvable, se recurre al dictamen del Chief Product Architect (CPA).
