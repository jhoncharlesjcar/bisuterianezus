# Feature: Detalle de Producto

---

## Objetivo
Implementar la ficha de visualización al detalle de una joya, integrando galerías de imágenes de alta resolución, selectores de variantes y panel descriptivo de ficha de atelier.

---

## Contexto
Permite al cliente examinar las características físicas (gemas, metales, dimensiones) e imágenes detalladas antes de decidir agregar al carrito.

---

## Referencias
* Product Specification: [product-detail.md](file:///c:/Users/Usuario/Desktop/nezus-website-main/.specs/02-product-specifications/product-detail.md)
* Technical Design: [products.md](file:///c:/Users/Usuario/Desktop/nezus-website-main/.specs/05-technical-design/features/products.md)

---

## Alcance
* **Permitido**: Galería de fotos interactivas con slider táctil, visualización de fichas técnicas de joyería y selector de variantes (ej: tallas de anillos).
* **Fuera de Alcance**: Previsualizaciones en 3D del producto o simuladores virtuales complejos.

---

## Dependencias
* RLS de base de datos (`F1`)

---

## Archivos involucrados
* `[MODIFICADO]` `features/products/featured-products.tsx` (Componente de producto destacado)
* `[MODIFICADO]` `features/products/quick-view-modal.tsx` (Modal de vista rápida)
* `[NUEVO]` `app/productos/[slug]/page.tsx` (Página estática de detalle de producto)

---

## Flujo esperado
1. El Cliente clica una tarjeta de joya ➔ se le redirige a `/productos/anillo-esmeralda`.
2. El servidor sirve la página prerenderizada (ISR) con las imágenes de la CDN.
3. El Cliente selecciona la variante "Talla 7" ➔ se actualiza la descripción y disponibilidad en pantalla.
4. El Cliente clica "Agregar al Carrito" ➔ se abre la barra lateral mostrando el ítem.

---

## Casos exitosos
* Carga instantánea de la ficha técnica y zoom táctil suave de fotos.

---

## Casos de error
* Joya descontinuada o no existente ➔ re-dirección automática al catálogo con toast beige informativo.

---

## Estados
* **Loading**: Esqueleto (Skeleton loaders) beige dibujando la estructura física de la página.
* **Disabled**: Botón "Agregar al Carrito" inactivo si la joya seleccionada no cuenta con existencias (`stock_quantity = 0`).

---

## Validaciones
* El slug del producto debe validarse en base de datos.
* Al agregar al carrito, comprobar que la cantidad solicitada no exceda el stock actual.

---

## Reglas de negocio
* Lujo pausado. Las fichas técnicas de joyas detallan de forma clara el tipo de metal, kilates y procedencia artesanal del producto.

---

## Requisitos UX
* Transiciones suaves de 300ms de opacidad al cambiar imágenes en la galería. Cero rebotes.

---

## Requisitos técnicos
* Render estático con Next.js ISR (Incremental Static Regeneration).

---

## Seguridad
* Precios leídos del servidor en APIs transaccionales posteriores para mitigar manipulación.

---

## Performance
* Carga diferida de imágenes secundarias de la galería.

---

## Criterios de aceptación
* [ ] Las imágenes principales de la cabecera del producto utilizan prioridad de carga para acelerar LCP.
* [ ] Las variantes actualizan existencias reactivamente en el cliente.

---

## Casos de prueba
* *TC-DP-01*: Validar que al cambiar a variante agotada, el botón cambie a "Agotado" y se bloquee de forma inalterable en el DOM.

---

## Riesgos
* Lentitud de carga inicial por imágenes masivas. Mitigado usando Brotli, compresión WebP y CDN Cloudinary.

---

## Rollback
* Revertir cambios en la ruta `/productos/[slug]/page.tsx`.

---

## Documentación que debe actualizarse
* `.specs/02-product-specifications/product-detail.md`

---

## Estado
Ready
