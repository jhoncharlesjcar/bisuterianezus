# ADR 0003: Límite del Historial en Zustand (0003-zustand-history-limit.md)

* **Estado**: Aprobado
* **Fecha**: 2026-07-10
* **Contexto**: El Experience Studio serializa el JSON de personalización del tema en memoria de manera inmutable para permitir Deshacer/Rehacer (Ctrl+Z / Ctrl+Y). Sesiones de maquetación largas provocan lag y fugas de memoria si la pila crece sin control.

---

## Decisión de Arquitectura

Decidimos establecer un límite estricto de **20 estados históricos** de edición conservados en la pila de memoria RAM del navegador, recortando los registros más antiguos mediante operaciones de descarte en el store de Zustand.

---

## Justificación y Consecuencias

* **Ventajas (Pros)**:
  * El navegador del CMS mantiene un consumo de recursos estable y una tasa constante de 60 FPS sin ralentizaciones al arrastrar componentes.
  * El límite es suficiente para la usabilidad típica de las administradoras sin conocimientos técnicos.
* **Desventajas (Contras)**:
  * Modificaciones muy lejanas realizadas hace más de 20 interacciones de teclado no se podrán recuperar de forma local mediante el comando de deshacer, requiriendo restaurar borradores previos guardados en base de datos.
