# Manifiesto del Playbook de Desarrollo Asistido por IA (00-ai-playbook-manifest.md)

Este documento establece el marco filosófico y operativo del desarrollo asistido por Inteligencia Artificial (IA) en **Nezus Bisutería**. En Nezus, los asistentes inteligentes (tales como Cursor, Copilot o Gemini) no actúan únicamente como simples auto-completadores de sintaxis; operan como ingenieros co-desarrolladores del equipo, sujetos a las mismas normas de calidad, arquitectura e integridad de negocio aplicadas por los ingenieros humanos.

---

## 1. El Rol de la IA en el Ciclo del Proyecto

La asistencia por IA en este repositorio se gobierna bajo tres directrices principales:

```
┌────────────────────────────────────────────────────────┐
│             Directrices de Co-Desarrollo IA            │
├────────────────────────────────────────────────────────┤
│  1. Autonomía con Responsabilidad                      │
│     → Libertad total de modificación de archivos.      │
│  2. Integridad Técnica Innegociable                    │
│     → Tests obligatorios, build limpio, cobertura >80%.│
│  3. Trazabilidad de Documentación                     │
│     → Sincronización de especificaciones de desarrollo.│
└────────────────────────────────────────────────────────┘
```

1. **Autonomía con Responsabilidad**: La IA no tiene carpetas o archivos bloqueados (Read-Only) en el espacio de trabajo; está plenamente facultada para modificar cualquier archivo (de base de datos, APIs, frontend o configs) si la resolución del ticket asignado lo exige. No obstante, asume la responsabilidad de no introducir regresiones.
2. **Integridad Técnica Innegociable**: Ningún cambio sugerido por la IA puede ser integrado si rompe pruebas unitarias (`npm run test`), provoca fallos en el build de producción (`npm run build`) o reduce la cobertura de código por debajo del **80%** en componentes clave.
3. **Trazabilidad de Documentación**: La IA asume el deber de mantener actualizadas las especificaciones de desarrollo en `.specs/07-development-specifications/` y redactar el reporte de cambios (`walkthrough.md`) tras modificar esquemas de datos, APIs o flujos visuales.

---

## 2. Estructura de los Playbooks de IA

Para guiar el comportamiento de los modelos inteligentes durante toda la vida del proyecto, se definen los siguientes playbooks de referencia:
* **01: Reglas de Modificación Segura**: Protocolos obligatorios de validación local y de no-regresión.
* **02: Patrones Arquitectónicos**: Estructuras clave del software que la IA debe respetar sin excepciones.
* **03: Commits y Git Flow**: Formatos de control de cambios exigidos.
* **04: Auto-Documentación**: Instrucciones para la actualización autónoma de especificaciones y reportes.
* **05: Lista de Pre-Vuelo (Preflight)**: Checklist de validación obligatorio previo a la entrega del ticket.
