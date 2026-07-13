# known-limitations.md: Limitaciones Conocidas del Proyecto

Este documento describe las restricciones técnicas actuales del software.

---

## 🚧 Limitaciones de Ingeniería
* **Pila de Zustand**: No se pueden recuperar ediciones realizadas hace más de 20 interacciones de teclado a nivel local, requiriendo restaurar borradores previos.
* **Redirección WhatsApp**: Alta fricción transaccional por validación de pago humana (Yape/Plin). Requiere integraciones de pasarelas nativas en el mediano plazo.
* **Esquema de Base de Datos**: La tabla `studio_pages` no posee un script SQL de creación en los inicializadores del repositorio.
