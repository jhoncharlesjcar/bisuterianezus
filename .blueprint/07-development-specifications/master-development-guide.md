# Guía Maestra de Desarrollo (master-development-guide.md)

Este documento detalla el ciclo de vida completo del proceso de desarrollo en **Nezus Bisutería**, desde la selección inicial de una tarea en el Backlog hasta su puesta en producción, asegurando que todos los involucrados (arquitectos, ingenieros, analistas de calidad y líderes técnicos) actúen bajo el mismo estándar de excelencia.

---

## El Flujo de Desarrollo Paso a Paso

El ciclo de vida se resume en 10 pasos obligatorios:

```
┌────────────────────────────────────────────────────────┐
│  1. Seleccionar Feature / Historia del Backlog         │
└───────────────────────────┬────────────────────────────┘
                            ▼
┌────────────────────────────────────────────────────────┐
│  2. Revisar Especificaciones y Contratos Técnicos      │
└───────────────────────────┬────────────────────────────┘
                            ▼
┌────────────────────────────────────────────────────────┐
│  3. Validar Dependencias Activas                       │
└───────────────────────────┬────────────────────────────┘
                            ▼
┌────────────────────────────────────────────────────────┐
│  4. Implementar Código Limpio y Aislado                │
└───────────────────────────┬────────────────────────────┘
                            ▼
┌────────────────────────────────────────────────────────┐
│  5. Ejecutar y Superar Pruebas Locales (Coverage 80%)  │
└───────────────────────────┬────────────────────────────┘
                            ▼
┌────────────────────────────────────────────────────────┐
│  6. Solicitar Code Review Cruzado (Rúbrica de 8 Puntos)│
└───────────────────────────┬────────────────────────────┘
                            ▼
┌────────────────────────────────────────────────────────┐
│  7. Actualizar Documentación en .specs/                │
└───────────────────────────┬────────────────────────────┘
                            ▼
┌────────────────────────────────────────────────────────┐
│  8. Aprobación Técnica y de QA                         │
└───────────────────────────┬────────────────────────────┘
                            ▼
┌────────────────────────────────────────────────────────┐
│  9. Integrar a main mediante Squash & Merge            │
└───────────────────────────┬────────────────────────────┘
                            ▼
┌────────────────────────────────────────────────────────┐
│  10. Liberar y Desplegar (Rollout & Telemetría)        │
└────────────────────────────────────────────────────────┘
```

---

## Detalle de Fases del Flujo

### Fase 1: Planificación y Diseño Previo
1. **Seleccionar Feature**: El desarrollador toma una Historia de Usuario o Tarea Técnica del backlog priorizado asignado al Sprint actual.
2. **Revisar Especificaciones**: Leer la especificación de desarrollo de la característica. Está prohibido asumir requerimientos.
3. **Validar Dependencias**: Comprobar que los pre-requisitos (tales como tablas de base de datos u endpoints de API base) ya estén implementados y estables en la rama principal.

### Fase 2: Construcción y Validación Local
4. **Implementar**: Desarrollar la funcionalidad de acuerdo con las especificaciones técnicas, directrices visuales de la marca (AGENTS.md) y estándares de código del proyecto.
5. **Ejecutar Pruebas**: Crear y ejecutar pruebas unitarias (`npm run test`) logrando una cobertura del 80% en componentes de negocio. Validar responsive y rendimiento en redes simuladas.

### Fase 3: Integración y Calidad
6. **Revisar Código**: Abrir el Pull Request aplicando la plantilla oficial y solicitar la revisión por pares basándose en las Pautas de Revisión de Código.
7. **Actualizar Documentación**: Si la implementación forzó cambios en la estructura de base de datos o APIs, actualizar los documentos de especificaciones en `.specs/` antes de cerrar el PR.
8. **Aprobación**: Obtener la aprobación del revisor de código y los tests verdes de la CI.

### Fase 4: Despliegue y Liberación
9. **Integrar**: Fusión en la rama `main` mediante Squash and Merge.
10. **Liberar**: Despliegue incremental en producción utilizando Feature Flags para activar la funcionalidad gradualmente bajo monitoreo de telemetría y logs.
