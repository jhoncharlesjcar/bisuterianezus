# review-behavior.md: Comportamiento de Revisión y QA

Este documento define las pautas de validación visual e interactiva antes del despliegue.

---

## 🎭 Criterios de Aprobación de Interfaz
* **Auditoría de Luxury Motion**: Validar que las transiciones agregadas cumplan con el manual de movimiento: aceleración GPU, opacidad lineal, reveals por clip-path y prohibición de rebotes elásticos.
* **Validación de Diseños Asimétricos**: Comprobar que los paddings verticales de sección mantengan el espaciado mínimo de 120px en desktop y 80px en móvil para preservar el vacío editorial.
* **Validación de Accesibilidad**: Revisar que los botones y carruseles tengan correctos screen reader descriptors y etiquetas ARIA.
