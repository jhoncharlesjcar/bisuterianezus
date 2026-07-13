# ADR 0004: Abstracción de Origen en Video Commerce Studio

* **Estado**: Aceptado
* **Fecha**: 2026-07-10
* **Autor**: Antigravity (Design Architect & Senior Engineer)

---

## Contexto

Inicialmente, el módulo de Video Commerce se diseñó acoplado exclusivamente a TikTok como proveedor externo de reproducción de video. Sin embargo, para que la marca de lujo **Nezus** pueda expandir su narrativa visual a otros canales (Instagram Reels, YouTube Shorts o videos en servidor propio) sin requerir reescrituras estructurales costosas en la base de datos o el frontend, es imperativo abstraer el origen físico de los videos.

---

## Decisión

1. **Renombrar Campos**:
   * `tiktok_url` se renombra al campo genérico `video_url`.
   * `tiktok_id` se renombra al campo genérico `external_id`.
2. **Introducir Columna de Control de Canal**:
   * Agregar la columna `source` (con un check constraint `IN ('tiktok', 'reels', 'shorts', 'custom')`) para controlar dinámicamente qué iframe de reproducción, dimensiones de visor o SDK cargar en el cliente.
3. **Desacoplar Componentes de Reproducción**:
   * Las vistas de tarjetas en el storefront se delegarán a cargadores dinámicos que decidan el template del iframe según la propiedad `source`.

---

## Consecuencias

* **Positivas**:
   * Capacidad de escalar de forma instantánea a múltiples plataformas de streaming.
   * Cero acoplamiento de lógica de base de datos a APIs propietarias específicas.
* **Negativas**:
   * Mayor complejidad de parsing en el backend, debiendo soportar parsers específicos de ID para cada plataforma según la columna `source` seleccionada.
