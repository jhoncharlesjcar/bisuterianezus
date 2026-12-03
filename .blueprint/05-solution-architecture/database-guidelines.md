# Directrices de Base de Datos (Database Guidelines)

Este documento define las políticas de diseño relacional, optimizaciones de lectura, control de concurrencia e integridad referencial aplicadas sobre la base de datos PostgreSQL en Supabase Cloud.

---

## 1. Integridad Relacional y Normalización

* **Normalización**: El esquema debe mantenerse estructurado en Tercera Forma Normal (3NF) para evitar redundancias complejas en catálogos y transacciones financieras.
* **Llaves Foráneas con Restricción de Borrado**:
  * Las relaciones de auditoría y ventas (`order_items`, `inventory_logs`, `coupon_usage`) deben declarar de forma obligatoria la restricción `ON DELETE RESTRICT` o `ON DELETE SET NULL` para impedir la pérdida de datos históricos de facturación si se borra una joya o un cliente del sistema.
  * Favoritos y valoraciones pendientes (`wishlists`, `reviews`) deben configurarse con `ON DELETE CASCADE` para autolimpiarse si el usuario propietario se da de baja.

---

## 2. Índices de Búsqueda y Optimización

Para garantizar que el storefront responda de forma veloz bajo crecimiento de inventarios, se definen los siguientes índices obligatorios:
* **Índices Únicos (B-Tree)**: Sobre slugs de productos, slugs de categorías y códigos de cupones de descuento promocionales.
* **Índices de Llave Foránea**: Sobre columnas `product_id` en valoraciones, `order_id` en ítems de pedidos y `user_id` en listas de deseos de favoritos, acelerando los cruces relacionales (JOINs).
* **Búsquedas de Texto Parciales**: Se configurarán índices GIN (Generalized Inverted Index) sobre campos de nombres de joyas en el catálogo para búsquedas rápidas.

---

## 3. Estrategia de Borrado (Soft vs Hard Delete)

* **Borrado Lógico (Soft Delete)**:
  * Aplicado obligatoriamente en productos (`products`) y cupones (`coupons`). En productos está implementado con `is_deleted` (migración `20260924_product_seo_and_archive.sql`): `DELETE /api/admin/products` archiva y libera el slug, y la política RLS de lectura oculta los archivados al público en todas las consultas (incluidos joins). El checkout rechaza productos archivados. Al deshabilitar un artículo, no se borra de la base de datos física para preservar la integridad de facturas de pedidos anteriores; solo se oculta de las consultas del catálogo público.
* **Borrado Físico (Hard Delete)**:
  * Permitido únicamente sobre ítems temporales sin impacto contable o legal, tales como registros de favoritos (`wishlists`) e imágenes del CMS obsoletas no utilizadas.

---

## 4. Respaldos y Restauración de Emergencia

* **Políticas de Backup**: Supabase gestionará respaldos automáticos diarios de toda la base de datos.
* **Auditoría de Modificaciones**: La tabla `inventory_logs` actúa como un libro contable inalterable de existencias físicas. Toda reducción o reposición de stock debe registrar el tipo de evento, cantidad, ID de producto y fecha para auditorías financieras.
