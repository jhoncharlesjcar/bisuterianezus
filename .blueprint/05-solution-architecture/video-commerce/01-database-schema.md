# Esquema de Base de Datos y Relaciones (01-database-schema.md)

Este documento detalla el esquema relacional de PostgreSQL (Supabase) para almacenar y vincular videos y joyas de forma abstracta en Video Commerce Studio.

---

## 1. Estructura de Tablas

### Tabla: `videos`
* `id`: `uuid` (Primary Key, default `gen_random_uuid()`).
* `title`: `text` (Título interno del video).
* `source`: `text` (Origen: `tiktok`, `reels`, `shorts`, `custom` con check constraint).
* `video_url`: `text` (Enlace de reproducción del video original).
* `external_id`: `text` (Identificador del video extraído de la plataforma externa).
* `thumbnail_url`: `text` (Ruta a miniatura WebP optimizada).
* `status`: `text` (Borrador `draft`, Publicado `published`, Archivado `archived`).
* `publish_at`: `timestamp with time zone` (Fecha de publicación programada).
* `created_at`: `timestamp with time zone` (Creado).

### Tabla Relacional: `video_products`
* `video_id`: `uuid` (Foreign Key -> `videos(id)` on delete cascade).
* `product_id`: `uuid` (Foreign Key -> `products(id)` on delete cascade).
* `sort_order`: `integer` (Prioridad de listado, 1 a 5).
* Primary Key compuesta: `(video_id, product_id)`.

---

## 2. Row Level Security (RLS)
* **Lectura Pública**: Permitida para cualquier visitante si el estado de `videos` es `published` y la fecha actual es posterior a `publish_at`.
* **Escritura (CRUD)**: Restringida exclusivamente al rol administrativo mediante validaciones de autenticación de backend.
