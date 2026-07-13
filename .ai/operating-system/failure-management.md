# failure-management.md: Gestión de Fallos y Contradicciones

Este documento establece el protocolo de emergencia ante la detección de inconsistencias o bugs críticos.

---

## 🚨 Protocolo de Gestión de Fallos

* **Detección de Inconsistencias Documentales**: Si un especialista de IA detecta que la especificación en `.blueprint/` contradice el código físico o tiene rutas obsoletas (ej. `.specs`), detiene inmediatamente el desarrollo y alerta al *Documentation Manager*.
* **Bugs en Caliente en Producción**: Si se detecta un bug que rompe el checkout o el stock:
  1. Detener los despliegues de inmediato (Halt Deployment).
  2. Ejecutar el plan de rollback en Vercel o restaurar snapshot en Supabase.
  3. Abrir un Registro de Decisión Arquitectónica (ADR) de emergencia para documentar el parche (Hotfix).
* **Resolución de Conflictos**: Los desacuerdos irresolubles entre directores de área se escalan de forma inmediata al Chief Product Architect (CPA) para dictamen soberano.
