# implementation-behavior.md: Comportamiento de Implementación

Este documento detalla el comportamiento de desarrollo esperado de la IA antes y después de realizar modificaciones de código.

---

## 1. Antes de Modificar Código
* **Lectura de Especificación Obligatoria**: Buscar y procesar la especificación técnica correspondiente en `.blueprint/07-development-specifications/`. Está estrictamente prohibido asumir requerimientos.
* **Análisis de Firmas (Trace Signature)**: Localizar qué otros componentes o APIs consumen la función, API o componente afectado.

## 2. Durante la Modificación
* **Aislamiento Estricto**: Resolver estrictamente la tarea asignada. Queda prohibido realizar refactorizaciones estéticas no solicitadas o alterar contratos públicos de APIs si no es un requerimiento.
* **Preservación de Comentarios**: Mantener y actualizar los comentarios explicativos de negocio preexistentes en el código.

## 3. Después de Modificar (Verificación Local)
* **Compilación de Producción Limpia**: Ejecutar `npm run build` o `pnpm run build` localmente. Cero errores o warnings permitidos.
* **Suite de Pruebas**: Ejecutar `npm run test`. Validar que todos los tests pasen exitosamente y que la cobertura se mantenga **por encima del 80%** en áreas lógicas de negocio editadas.
* **Verificación de Linters**: Ejecutar `npm run lint` y verificar formato limpio.
