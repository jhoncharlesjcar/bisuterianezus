# Auditoría de Sistema de Diseño (07-design-system-audit.md)

Este documento detalla la consistencia, el uso de tokens y el comportamiento de los componentes del sistema de diseño visual de Nezus.

---

## Hallazgos del Sistema de Diseño

### 1. Inconsistencia de Bordes Redondeados (Radii)
* **Problema: Variedad Caótica de Border Radius**:
  * *Ubicación*: [ProductCard](file:///c:/Users/Usuario/Desktop/nezus-website-main/features/products/product-card.tsx) y [CheckoutForm](file:///c:/Users/Usuario/Desktop/nezus-website-main/features/checkout/checkout-form.tsx)
  * *Descripción*: Las tarjetas de catálogo usan un redondeado de `rounded-2xl`, mientras que los inputs del formulario usan `rounded-lg`, y los botones de compra usan bordes cuadrados. Esta disparidad rompe la cohesión táctil de la marca.
  * *Impacto*: Medio.
  * *Severidad*: Medio.
  * *Solución*: Estandarizar una escala de tokens de redondeo única: `rounded-none` o `rounded-sm` para botones (lujo clásico y rígido), e inputs y tarjetas limitados a `rounded-xl`.

### 2. Contraste Cromático en Inputs Inactivos
* **Problema: Placeholder con Contraste Insuficiente**:
  * *Ubicación*: [FormInput](file:///c:/Users/Usuario/Desktop/nezus-website-main/components/ui/form-input.tsx)
  * *Descripción*: Los placeholders de los inputs del checkout utilizan un tono gris oscuro sobre fondo negro carbón, con un contraste de 1.8:1, imposibilitando la lectura a personas con baja agudeza visual.
  * *Impacto*: Alto.
  * *Severidad*: Alto.
  * *Solución*: Modificar el color del placeholder a un contraste mínimo de 4.5:1.
