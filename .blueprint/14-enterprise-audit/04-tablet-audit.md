# Auditoría de Experiencia en Tableta (04-tablet-audit.md)

Este documento detalla la auditoría de layouts intermedios (ancho de pantalla entre 768px y 1024px).

---

## Hallazgos en Dispositivos Tablet

### 1. Desfase de Columnas en Catálogo
* **Problema: Rejillas Asimétricas Estiradas**:
  * *Ubicación*: [CatalogGrid](file:///c:/Users/Usuario/Desktop/nezus-website-main/features/products/catalog-grid.tsx)
  * *Descripción*: Al pasar de móvil a tableta, las tarjetas del catálogo se configuran a 2 columnas fijas. En pantallas de 10 pulgadas en orientación horizontal, la tarjeta se estira excesivamente, perdiendo su proporción vertical y pixelando la imagen.
  * *Impacto*: Medio.
  * *Severidad*: Medio.
  * *Solución*: Implementar un breakpoint dinámico que salte a 3 columnas en anchos superiores a 850px.

### 2. Altura de Hero en Tablet Horizontal
* **Problema: Corte de Información**:
  * *Ubicación*: [HeroSection](file:///c:/Users/Usuario/Desktop/nezus-website-main/components/sections/hero.tsx)
  * *Descripción*: En iPad Pro, el banner principal de la portada excede la altura visible del viewport (100vh), ocultando por completo la llamada a la acción (CTA) inferior.
  * *Impacto*: Alto.
  * *Severidad*: Alto.
  * *Solución*: Limitar la altura del hero en tabletas a un valor máximo de `max-h-[85vh]` o reubicar el botón de acción hacia el centro.
