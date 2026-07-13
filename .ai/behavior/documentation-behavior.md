# documentation-behavior.md: Comportamiento de Documentación

Este documento establece las directrices para la actualización automática y manual de la documentación.

---

## 📂 Pautas de Documentación
* **Trazabilidad en `.blueprint/`**: Tras alterar base de datos, ruteos o contratos de API, el agente debe actualizar de forma autónoma las especificaciones funcionales afectadas.
* **Trazabilidad de Nombres**: Asegurar que toda referencia documental apunte correctamente al directorio **`.blueprint/`** (desterrando la nomenclatura obsoleta `.specs/`).
* **Creación de walkthrough.md**: Redactar un reporte de entrega detallando qué archivos se modificaron, las razones arquitectónicas del cambio y las pruebas unitarias superadas.
