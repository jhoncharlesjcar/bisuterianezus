# Auditoría de Interfaz de Usuario - UI (01-ui-audit.md)

Este documento detalla la auditoría de diseño visual e interfaz gráfica de Nezus.

---

## Hallazgos en Interfaces Clave

### 1. Portada (Home)
* **Problema: Peso Visual en Encabezados**:
  * *Ubicación*: [Header](file:///c:/Users/Usuario/Desktop/nezus-website-main/components/layout/header.tsx)
  * *Descripción*: La tipografía del logotipo y de los enlaces del menú superior colisiona visualmente debido a la falta de peso ligero (se usan grosores excesivos).
  * *Impacto*: Bajo.
  * *Severidad*: Medio.
  * *Solución*: Utilizar pesos tipográficos ultra-light (ej. 200/300) y aumentar el espaciado entre letras (`tracking-widest`).

### 2. Catálogo (Tienda)
* **Problema: Saturación en Tarjetas de Joyería**:
  * *Ubicación*: [ProductCard](file:///c:/Users/Usuario/Desktop/nezus-website-main/features/products/product-card.tsx)
  * *Descripción*: Las tarjetas del catálogo muestran demasiada información aglomerada (nombre largo, categoría, precio anterior, precio actual, estrellas y botones de agregar al carrito) en un espacio reducido.
  * *Impacto*: Alto en percepción de lujo.
  * *Severidad*: Alto.
  * *Solución*: Rediseñar las tarjetas para mostrar únicamente la fotografía minimalista lifestyle en hover, el nombre de la pieza y el precio en una tipografía de trazos delgados. El botón de compra y las estrellas deben aparecer solo al hacer hover o ser desplazadas al modal rápido.

### 3. Ficha de Producto (Producto)
* **Problema: Carrusel Secundario sin Margen**:
  * *Ubicación*: [ProductDetails](file:///c:/Users/Usuario/Desktop/nezus-website-main/features/products/product-details.tsx)
  * *Descripción*: Las imágenes en miniatura del carrusel secundario se posicionan inmediatamente debajo de la foto principal sin aire ni margen visual de separación.
  * *Impacto*: Medio.
  * *Severidad*: Bajo.
  * *Solución*: Añadir márgenes consistentes (`gap-4` o `mt-6`) y disolvencias de selección elegantes.
