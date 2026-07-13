# evolution-runtime.md: Evolución del Producto en Runtime

Este documento regula el ciclo de vida y la jubilación de características del software.

---

## 📈 Ciclo de Evolución de Características

### 1. Nacimiento de Ideas
* Registro en el banco de ideas y pre-evaluación con el *Innovation Scorecard*. Promedio mínimo de 7.5 puntos requerido para iniciar prototipado.

### 2. Prototipado Seguro
* Implementación de la nueva idea oculta tras Feature Flags y dynamic imports en entornos de pruebas aislados.

### 3. Retiro y Depreciación (Jubilación de Código)
* Cuando una funcionalidad deba retirarse (ej. reemplazar la redirección de WhatsApp por una pasarela de pago nativa):
  1. Declarar los métodos obsoletos como depreciados (`@deprecated`).
  2. Asegurar que no existan dependencias remanentes en el código fuente.
  3. Eliminar físicamente los archivos obsoletos y actualizar la documentación de base de datos en `.blueprint/`.
