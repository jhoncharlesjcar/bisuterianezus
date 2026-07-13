# Plantilla de Entrega de Características (feature-delivery-template.md)

Esta es la plantilla estándar y obligatoria que todo desarrollador debe completar e incluir en el Pull Request de entrega al finalizar la implementación de una característica (Feature) en **Nezus Bisutería**.

---

```markdown
# Entrega de Feature: [Nombre de la Feature]

---

## 1. Resumen Ejecutivo
[Breve descripción de 2-3 líneas sobre qué hace esta implementación]

---

## 2. Objetivo Cumplido
* [ ] Se resolvió la Historia de Usuario: [ID de la US]
* [ ] Se satisfizo el objetivo técnico: [Referencia a la Development Spec]

---

## 3. Archivos Modificados, Creados o Eliminados
Indicar el estado de cada archivo:
* `[NUEVO]` `[archivo basename](file:///absolute/path/to/file)` - [Breve descripción del propósito]
* `[MODIFICADO]` `[archivo basename](file:///absolute/path/to/file)` - [Breve descripción del cambio]
* `[ELIMINADO]` `[archivo basename](file:///absolute/path/to/file)` - [Motivo]

---

## 4. Pruebas Realizadas y Cobertura
* **Pruebas Unitarias**: [Comandos de ejecución y resultados de cobertura de Vitest]
* **Pruebas E2E (Integración)**: [Detalle de los flujos validados, ej. checkout exitoso, validación de cupones]
* **Pruebas de Rendimiento (Lighthouse)**:
  * Performance móvil score: [ej: 94/100]
  * CLS: [ej: 0]
  * FPS de animación: [ej: 60 FPS estables]

---

## 5. Riesgos Detectados y Mitigación
* **Riesgo**: [Riesgo identificado durante la codificación]
* **Mitigación aplicada**: [Medida tomada para neutralizar el riesgo]

---

## 6. Tareas Pendientes o Limitaciones
* [Ninguna / Detallar si hay alguna consideración futura]

---

## 7. Documentación Actualizada
* [ ] `.specs/` - [Detallar qué especificaciones fueron actualizadas]

---

## 8. Estado de la Feature
* [ ] **Ready for QA / Integration**
```
