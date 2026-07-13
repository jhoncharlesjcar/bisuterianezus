# Consistencia de Marca y Percepción de Lujo (15-brand-consistency.md)

Este documento detalla la consistencia visual y la alineación de la web con el posicionamiento premium del atelier.

---

## Hallazgos de Marca y Percepción de Lujo

### 1. Ausencia de Dirección de Arte en Fotografías
* **Problema: Fondos Planos e Incoherentes**:
  * *Ubicación*: [CatalogGrid](file:///c:/Users/Usuario/Desktop/nezus-website-main/features/products/catalog-grid.tsx)
  * *Descripción*: Algunas imágenes del catálogo exhiben joyas sobre fondos blancos puros tipo marketplace genérico (estilo Amazon), mientras que otras emplean tomas lifestyle oscuras. Esta mezcla rompe el flujo editorial y abarata la marca.
  * *Impacto*: Alto.
  * *Severidad*: Alto.
  * *Solución*: Implementar pautas de dirección de arte estrictas: todas las fotos deben poseer fondos orgánicos, texturas pétreas, iluminación suave de claroscuro y tonalidades cálidas o neutras de baja saturación.

### 2. Microinteracciones de Lujo Ausentes
* **Problema: Falta de Transiciones de Página Delicadas**:
  * *Ubicación*: Navegación global
  * *Descripción*: La transición de páginas se realiza mediante la carga instantánea síncrona del navegador. No existe una disolvencia suave que amortigüe la carga del nuevo contenido, reduciendo la elegancia táctil.
  * *Impacto*: Medio.
  * *Severidad*: Medio.
  * *Solución*: Implementar transiciones de página suaves (ej. disolvencia del canvas principal) que asistan al usuario en el paso de secciones.
