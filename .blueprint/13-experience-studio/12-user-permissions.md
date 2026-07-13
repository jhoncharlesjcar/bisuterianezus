# Permisos de Usuario y Roles (12-user-permissions.md)

Este documento especifica la matriz de permisos de seguridad y roles autorizados dentro del Operating System.

---

## 1. Definición de Roles

Nezus Experience Studio 3.0 opera con cuatro perfiles de usuario estrictamente delimitados:

### A. Super Administrador (Super Admin)
* **Alcance**: Acceso total y sin restricciones.
* **Privilegios**: Puede modificar credenciales de pasarelas, programar integraciones, gestionar bases de datos, revertir versiones críticas e invitar a nuevos colaboradores.

### B. Administrador (Admin)
* **Alcance**: Gestión completa de marca y catálogo.
* **Privilegios**: Diseñar en Brand Studio, maquetar páginas, gestionar joyas, colecciones y Video Commerce. No tiene acceso a configuraciones de integraciones de bajo nivel o claves del sistema.

### C. Editor (Editor)
* **Alcance**: Redacción y actualización de contenidos diarios.
* **Privilegios**: Cargar imágenes a la biblioteca, crear borradores de páginas, escribir descripciones de joyas y registrar cupones. No puede publicar cambios directamente a producción (debe pasar por aprobación de un Administrador).

### D. Lector/Auditor (Viewer)
* **Alcance**: Consulta y reporte.
* **Privilegios**: Ver analíticas, revisar historial de cambios y consultar stock. Totalmente restringido de realizar cualquier inserción, modificación o borrado de datos.
