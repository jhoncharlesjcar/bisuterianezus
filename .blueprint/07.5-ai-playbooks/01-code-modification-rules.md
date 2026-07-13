# Reglas de Modificación Segura de Código (01-code-modification-rules.md)

Este playbook establece los protocolos técnicos obligatorios que la IA debe ejecutar para modificar código preexistente en **Nezus Bisutería** sin introducir regresiones ni alterar el funcionamiento de características estables.

---

## 1. Protocolo de Modificación en Caliente

Antes de realizar modificaciones físicas sobre archivos de código en producción, la IA debe seguir estrictamente la siguiente secuencia de validación técnica:

```
┌────────────────────────────────────────────────────────┐
│             Fases de Modificación del Código          │
├────────────────────────────────────────────────────────┤
│  Fase A: Análisis e Inspección Local                   │
│     → Leer especificaciones y código relacionado.      │
│  Fase B: Codificación Aislada y Limpia                 │
│     → Aplicar el cambio sin alterar firmas si no es    │
│       necesario.                                       │
│  Fase C: Superación de Pruebas Obligatorias            │
│     → npm run test + npm run build.                    │
└────────────────────────────────────────────────────────┘
```

### Fase A: Inspección y Análisis
* **Lectura de Especificaciones**: Antes de alterar un archivo, la IA debe buscar y leer las especificaciones en `.specs/07-development-specifications/` correspondientes a la funcionalidad.
* **Trazar Firmas**: Identificar qué otros archivos importan o consumen la función, API o componente a modificar.

### Fase B: Edición de Código
* **Aislamiento**: El cambio debe confinarse exclusivamente a resolver la tarea del ticket. Está estrictamente prohibido realizar "refactorizaciones estéticas" no solicitadas o alterar firmas de métodos públicos a menos que el ticket lo requiera explícitamente.
* **Preservación de Comentarios**: Mantener todos los comentarios explicativos de negocio originales en el código que no interfieran con la modificación.

### Fase C: Verificación Técnica Obligatoria (El Pre-requisito)
Una vez concluida la edición, la IA debe ejecutar localmente de manera obligatoria:
1. **Verificación de Tipos y Compilación**: `npm run build` o `pnpm run build`. Si la compilación de Next.js/TypeScript arroja un solo warning o error, la IA debe corregir de inmediato su código antes de entregarlo.
2. **Suite de Pruebas Unitarias**: Ejecutar `npm run test` (Vitest). La IA debe garantizar que todos los tests pasen exitosamente (cero errores) y que la cobertura global de las áreas modificadas se mantenga **por encima del 80%**.
3. **Validación de Linters**: Ejecutar `npm run lint`. Cero errores de sintaxis o formato admitidos.
