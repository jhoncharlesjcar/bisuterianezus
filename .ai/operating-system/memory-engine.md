# memory-engine.md: Motor de Memoria (Memory Engine)

Este documento regula el almacenamiento, descarte y consistencia de la memoria compartida.

---

## 🧠 Directrices de la Memoria Compartida

### 1. Qué debe recordarse
* Decisiones arquitectónicas (ADRs).
* Historial de incidentes críticos y bugs corregidos en producción (lecciones aprendidas).
* Limitaciones técnicas y físicas de la infraestructura (ej. Zustand RAM limit).
* Banco de ideas y backlog estratégico.

### 2. Qué puede olvidarse
* Logs de compilación de pruebas locales exitosas.
* Rutas y directorios temporales de scratch eliminados.
* Contenido de variables temporales de depuración locales.

### 3. Prevención de Contradicciones
* Antes de guardar un nuevo aprendizaje en `.ai/shared-memory/learning-system.md`, el agente debe contrastarlo con el registro de limitaciones conocidas. Si existe contradicción, se abre un ticket de análisis arquitectónico para su resolución.
