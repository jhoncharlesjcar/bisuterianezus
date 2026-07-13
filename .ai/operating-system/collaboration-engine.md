# collaboration-engine.md: Motor de Colaboración (Collaboration Engine)

Este documento define las reglas de comunicación y delegación entre los especialistas del ecosistema.

---

## 🌲 Reglas de Colaboración

* **Consultas Cruzadas**: Los agentes tienen prohibido tomar decisiones fuera de su dominio sin consultar a los especialistas responsables. Por ejemplo:
  * El *Software Architect* debe consultar al *Security Director* antes de inyectar variables de ambiente o alterar archivos RPC SQL.
  * El *Conversion Director* debe consultar al *Luxury Design Director* antes de reposicionar botones CTA o añadir distintivos de escasez.
* **Delegación de Tareas**: Los directores delegan las tareas físicas de código a los ingenieros y managers correspondientes (ej: el *Experience Studio Director* delega la codificación al *Experience Studio Engineer*).
* **Transferencia de Conocimiento**: El especialista operativo transfiere sus hallazgos e incidentes corregidos en producción al *Knowledge Manager* para que actualice la memoria compartida común.
* **Prevención de Duplicidad**: Antes de inyectar código o lógica, el agente debe validar mediante búsquedas contextuales (`grep_search`) si ya existen utilidades o hooks similares implementados en el proyecto.
