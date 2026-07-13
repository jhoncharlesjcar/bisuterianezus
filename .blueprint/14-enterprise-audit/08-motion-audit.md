# Auditoría de Movimiento y Animación - GSAP (08-motion-audit.md)

Este documento analiza el ritmo, rendimiento y consistencia de las animaciones e interacciones de movimiento.

---

## Hallazgos de Movimiento

### 1. Ausencia de Retardos Estructurados (Staggers) en Carga
* **Problema: Aparición Simultánea Brusca**:
  * *Ubicación*: [VideoGallery](file:///c:/Users/Usuario/Desktop/nezus-website-main/features/video-commerce/components/video-gallery.tsx)
  * *Descripción*: Al cargar la grilla de videos del lookbook en el home, todos los elementos se revelan a la vez con un fade-in instantáneo. Esto carece de elegancia y ritmo editorial.
  * *Impacto*: Medio.
  * *Severidad*: Medio.
  * *Solución*: Implementar un retardo escalonado (stagger) en la transición de entrada de 0.05 segundos entre tarjetas adyacentes usando curvas suavizadas (`power2.out`).

### 2. Microinteracciones de Hover Agresivas
* **Problema: Escalado Excesivo en Hover de Joyas**:
  * *Ubicación*: [ProductCard](file:///c:/Users/Usuario/Desktop/nezus-website-main/features/products/product-card.tsx)
  * *Descripción*: Al posar el cursor sobre una tarjeta de catálogo, la imagen de la joya se escala un 10% de golpe con una física de resorte. Esto resta sensación de exclusividad y lujo pausado, asemejándose a un sitio tech acelerado.
  * *Impacto*: Alto.
  * *Severidad*: Alto.
  * *Solución*: Cambiar la transición a un desvelado de máscara progresivo o un cambio de foco/brillo lineal sumamente suave (duración de 0.6s con curvas `cubic-bezier(0.25, 1, 0.5, 1)`).
