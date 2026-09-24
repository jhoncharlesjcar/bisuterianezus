# ADR 0006: Archivado de Productos mediante RLS (0006-product-archive-via-rls.md)

* **Estado**: Aprobado
* **Fecha**: 2026-09-23
* **Contexto**: Eliminar un producto lo borraba físicamente. Aunque `order_items` conserva nombre y precio, se perdían las referencias en videos y favoritos, y la documentación prometía un borrado lógico que no existía. La tienda consulta `products` en unas 18 ubicaciones, incluidos joins anidados (`video_products`, `wishlists`).

---

## Decisión de Arquitectura

* `DELETE /api/admin/products` marca `is_deleted = true`, pone `in_stock = false` y renombra el slug a `<slug>-archivado-<id8>` para liberarlo.
* La política de lectura de `products` pasa a ser `is_deleted = false OR usuario en admin_roles`. Así los productos archivados desaparecen de **todas** las consultas públicas, incluidos los joins, sin modificar cada consulta.
* Las rutas que usan el service role (que ignora RLS) filtran explícitamente: el listado del panel y la verificación de precios del checkout (`.eq("is_deleted", false)`).

---

## Justificación y Consecuencias

* **Ventajas (Pros)**:
  * Una sola regla en la base de datos protege todo el storefront.
  * Se conserva la integridad del historial de pedidos, videos y favoritos.
* **Desventajas (Contras)**:
  * Toda consulta nueva hecha con el service role debe acordarse de filtrar `is_deleted`.
  * No hay aún un botón para restaurar un producto archivado; se hace en Supabase (`is_deleted = false` y restaurar el slug).
  * La migración `20260924_product_seo_and_archive.sql` debe aplicarse **antes** de desplegar el código que la usa.
