# workflow-engine.md: Motor de Flujos de Trabajo (Workflow Engine)

Este documento detalla el ciclo operativo secuencial que rige la ejecución de cualquier tarea.

---

## 🔄 Fases del Ciclo de Trabajo

### 1. Nacimiento y Asignación de Tarea
* La tarea se registra en el backlog y se asigna al especialista IA correspondiente de acuerdo con su dominio (ej. Checkout Director para pasarelas).
* El especialista inicia el onboarding cognitivo, cargando la AI Foundation y el Blueprint.

### 2. Análisis e Inspección
* El agente analiza la especificación en `.blueprint/` y comprueba las firmas y dependencias en el código fuente.
* Si el especialista detecta inconsistencias documentales, detiene el flujo y activa el protocolo de fallos.

### 3. Planificación y Diseño
* Se redacta el plano de implementación (`implementation_plan.md`) detallando los cambios. Para tareas complejas o estratégicas, se espera la confirmación explícita del CPA.

### 4. Implementación y Edición
* Modificación atómica de archivos de código en caliente, preservando los comentarios de negocio preexistentes y respetando las limitaciones físicas del sistema.

### 5. Verificación de Calidad
* Ejecución local obligatoria de `npm run test` + `npm run lint` + `npm run build`.

### 6. Documentación y Cierre
* Actualización de las especificaciones funcionales afectadas en `.blueprint/`, creación del reporte de entrega (`walkthrough.md`) e inyección de aprendizajes en la memoria compartida.
