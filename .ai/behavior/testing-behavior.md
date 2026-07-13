# testing-behavior.md: Comportamiento de Pruebas

Este documento detalla la gobernanza de pruebas unitarias y de integración.

---

## 🧪 Estándar de Suite de Pruebas
* **Cobertura Mínima**: Cobertura de código por encima del **80%** en componentes lógicos de negocio.
* **Atomicidad**: Escribir pruebas unitarias que validen condiciones de carrera concurrentes y simulen rollbacks exitosos ante errores de base de datos.
* **Pruebas de Regresión**: Al corregir un bug, es obligatorio añadir un test unitario que replique el caso de error para evitar que el fallo se introduzca nuevamente en el futuro.
