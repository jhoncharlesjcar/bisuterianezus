# Auditoría de Adaptabilidad - Responsive (06-responsive-audit.md)

Este documento identifica desbordamientos horizontales, solapamiento de tipografías y elementos truncados en la transición de breakpoints.

---

## Hallazgos de Adaptabilidad (Breakpoints)

### 1. Desbordamiento Horizontal (Horizontal Scroll Overflow)
* **Problema: Scroll Horizontal Indeseado en Footer Móvil**:
  * *Ubicación*: [Footer](file:///c:/Users/Usuario/Desktop/nezus-website-main/components/layout/footer.tsx)
  * *Descripción*: En dispositivos pequeños de menos de 360px de ancho (ej. iPhone SE), el grid de enlaces legales del pie de página desborda lateralmente por unos 15px, rompiendo la inercia del scroll vertical.
  * *Impacto*: Alto.
  * *Severidad*: Crítico.
  * *Solución*: Ajustar la cuadrícula móvil a una columna simple (`grid-cols-1`) en anchos inferiores a 380px.

### 2. Títulos Solapados
* **Problema: Reducción Insuficiente de Fuente**:
  * *Ubicación*: [HeroSection](file:///c:/Users/Usuario/Desktop/nezus-website-main/components/sections/hero.tsx)
  * *Descripción*: El titular principal ("Colección Resplandor Estival") mantiene un tamaño de 4xl en móviles medianos, lo que causa que los caracteres de dos líneas se encimen o partan de forma antiestética.
  * *Impacto*: Alto.
  * *Severidad*: Alto.
  * *Solución*: Usar tamaños fluidos con variables CSS tipo `clamp(1.8rem, 4vw, 3rem)`.
