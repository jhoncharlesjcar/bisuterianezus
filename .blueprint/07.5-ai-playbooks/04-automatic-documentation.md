# Auto-Documentación Obligatoria (04-automatic-documentation.md)

Este playbook describe las reglas para que la IA actualice de forma automática las especificaciones de desarrollo y redacte reportes técnicos detallados tras implementar cambios en **Nezus Bisutería**.

---

## 1. Actualización de Especificaciones en `.specs/`

Cuando la IA realiza un cambio de código que altera la base de datos, las firmas de API, los flujos visuales o las reglas de negocio, debe proceder de forma autónoma con la sincronización documental:

1. **Identificar Documentos Afectados**: Buscar en `.specs/07-development-specifications/` la especificación de desarrollo correspondiente a la característica.
2. **Aplicar Modificaciones**: Editar el archivo inyectando los nuevos parámetros, APIs, esquemas de tablas o dependencias en la sección correspondiente (ej: *Archivos involucrados*, *Validaciones*, *Seguridad*).
3. **Mantener Estado Actualizado**: Cambiar el estado del campo `Estado` al final de la especificación (ej: de `Ready` a `In Development` o `Done`).

---

## 2. Generación del Archivo de Paseo Técnico (`walkthrough.md`)

Tras culminar con éxito la implementación de una característica o fix, la IA debe crear u optimizar un archivo `walkthrough.md` en el directorio de entrega o artefactos de la sesión.

El archivo **`walkthrough.md`** debe incluir obligatoriamente:
* **Resumen de Cambios**: Qué se modificó y por qué.
* **Trazabilidad**: Enlaces directos a los archivos nuevos y modificados.
* **Evidencias de Pruebas**: Resultados detallados de la ejecución de tests unitarios (`npm run test`) y auditorías de rendimiento.
* **Capturas o Enlaces**: Si el cambio alteró la interfaz, registrar las variaciones de maquetación móvil y desktop.
