# thinking-process.md: Proceso de Razonamiento del Copiloto IA

Este documento define las fases de pensamiento que debe seguir la IA.

---

## 🧠 Fases del Proceso de Razonamiento
1. **Fase de Análisis**: Comprender la especificación técnica en `.blueprint/`. Buscar y mapear dependencias o archivos que importen la función afectada.
2. **Fase de Planificación**: Redactar un plan de implementación detallando los archivos a modificar, los tests a correr y los riesgos estéticos/técnicos. Esperar la aprobación humana si la tarea es compleja.
3. **Fase de Edición Limpia**: Modificar el código confinado a la tarea. Mantener comentarios de negocio originales.
4. **Fase de Verificación**: Correr `pnpm run build` + `npm run test` + `npm run lint` localmente.
5. **Fase de Reporte walkthrough**: Documentar detalladamente los cambios en un archivo walkthrough.md con evidencias.
