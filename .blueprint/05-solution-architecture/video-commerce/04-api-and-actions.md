# Rutas de API y Server Actions (04-api-and-actions.md)

Este documento detalla los endpoints de API y Server Actions del backend de Next.js para gestionar los recursos del módulo Video Commerce.

---

## 1. Endpoints de API (Route Handlers)

### Lectura pública (Server Components)
* **Objetivo**: Los videos publicados (`published`) con sus joyas vinculadas se leen directamente en el servidor desde `app/page.tsx` y `app/[slug]/page.tsx`.
* **Nota 2026-09-23**: el endpoint `GET /api/videos` se eliminó porque ningún cliente lo usaba.

### `POST /api/admin/videos` (Privado)
* **Objetivo**: Guardar o editar videos de campaña.
* **Seguridad**: Valida la Service Role o la cookie de sesión del administrador y sanitiza los strings de entrada (URLs de TikTok).

---

## 2. Server Actions de Administrador
* `linkProductToVideoAction(videoId: string, productId: string, order: number)`: Inserta un registro en `video_products` verificando la existencia del producto y del video en la base de datos de producción.
