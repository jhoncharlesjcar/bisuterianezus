# performance-principles.md: Principios de Rendimiento Tecnológico

Este documento define la velocidad de carga como un estándar de lujo.

---

## ⚡ ¿Cómo piensa Nezus sobre el Rendimiento?
En el e-commerce de lujo, **la lentitud es la mayor falta de respeto al usuario**. El rendimiento excelente es parte de la experiencia estética.

## 🔒 Lo que nunca debe romperse
* **Velocidad de Carga Instantánea**: LCP (Largest Contentful Paint) menor a **2.0s**.
* **Estabilidad Visual**: Cumulative Layout Shift (CLS) igual a **0**.

## 🚫 Decisiones prohibidas
* **Animaciones CPU-Blockers**: Uso de propiedades CSS no aceleradas por hardware GPU (ej: animar `width`, `height` o `margin` en lugar de `transform` y `opacity`).
* **Saturación del Navegador**: Permitir que la pila del historial del Experience Studio crezca sin control. Límite innegociable de 20 estados en Zustand.
