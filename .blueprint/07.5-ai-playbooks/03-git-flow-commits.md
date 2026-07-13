# Commits y Git Flow para IA (03-git-flow-commits.md)

Este playbook establece las reglas de control de versiones y los estándares de confirmación (commits) que la IA debe adoptar para registrar sus cambios en el repositorio de **Nezus Bisutería**.

---

## 1. Convención de Commits Estricta (Conventional Commits)

Cada commit realizado por la IA debe estructurarse obligatoriamente bajo el estándar de Conventional Commits 1.0.0. Los mensajes deben ser claros, descriptivos y estar redactados en inglés o español según las guías del proyecto.

> **Estructura**: `<tipo>(<ámbito>): <descripción en minúsculas>`

### Ámbitos Permitidos:
* `feat`: Nueva característica funcional (ej: `feat(checkout): implement whatsapp direct redirection`).
* `fix`: Corrección de errores o vulnerabilidad (ej: `fix(supabase): enable rls for studio_media table`).
* `perf`: Optimizaciones de velocidad o peso (ej: `perf(video): lazy load player with intersection observer`).
* `docs`: Actualización de especificaciones o manuales (ej: `docs(playbook): add ai development rules`).
* `test`: Adición o corrección de pruebas (ej: `test(coupons): write concurrent validation test`).

---

## 2. Política de Commits Aislados por Tarea

Para mantener un historial de Git lineal, legible e histórico, la IA debe seguir las siguientes pautas:

* **Un Commit por Tarea**: Está prohibido combinar múltiples modificaciones funcionales en un único commit masivo. Cada tarea independiente del backlog debe dar como resultado exactamente un commit enfocado.
* **Confirmación de Cambios**: Antes de realizar el commit, la IA debe verificar mediante `git status` y `git diff` que no se estén incluyendo archivos basura, temporales de depuración o cambios accidentales en archivos ajenos al ticket.
* **Squash and Merge**: Al finalizar una característica e integrar la rama en `main`, se aconseja realizar un Squash para consolidar el historial en un único mensaje de PR limpio que referencie la tarea resuelta.
