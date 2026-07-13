# Rutas de API y Server Actions (04-api-and-actions.md)

Este documento detalla los endpoints de API y Server Actions del backend de Next.js para gestionar los recursos del módulo Video Commerce.

---

## 1. Endpoints de API (Route Handlers)

### `GET /api/videos` (Público)
* **Objetivo**: Extraer la lista de videos publicados (`published`) con sus joyas vinculadas de forma optimizada.
* **Caché**: Cacheado a nivel de CDN perimetral por 5 minutos (Stale-While-Revalidate).

### `POST /api/admin/videos` (Privado)
* **Objetivo**: Guardar o editar videos de campaña.
* **Seguridad**: Valida la Service Role o la cookie de sesión del administrador y sanitiza los strings de entrada (URLs de TikTok).

---

## 2. Server Actions de Administrador
* `linkProductToVideoAction(videoId: string, productId: string, order: number)`: Inserta un registro en `video_products` verificando la existencia del producto y del video en la base de datos de producción.
