# Collections

## Estado
Parcial / Deuda Técnica (El agrupamiento promocional funciona en base de datos, pero en el código del catálogo se implementa reutilizando de forma forzada la tabla `categories`, separándolas mediante una validación de slugs estáticos en el cliente).

---

## Objetivo
Agrupar productos bajo criterios comerciales y campañas de marketing temporales o estacionales (ej. "Edición Limitada", "Geometría del Lujo"), de manera independiente a su categorización física (Aretes, Collares, etc.), enriqueciendo las campañas promocionales del negocio.

---

## Descripción General
En Nezus, las colecciones permiten estructurar agrupaciones de marketing. Un cliente puede ingresar a ver la colección "Edición Limitada" y encontrar una selección de aretes, pulseras y collares en una misma grilla. Su implementación actual en base de datos comparte la tabla física de categorías, segregando la visualización en la interfaz web de forma programática.

---

## Usuarios
* **Cliente**: Explora campañas de marketing y piezas de temporada.
* **Administrador**: Agrupa productos bajo conceptos comerciales para lanzar promociones estacionales.
* **Sistema (Storefront)**: Clasifica las filas de base de datos para separar filtros físicos de colecciones en la barra lateral.

---

## Casos de Uso
* **Listar Colecciones Especiales**: Mostrar en la barra lateral las colecciones de marketing activas.
* **Filtrar Catálogo por Colección**: Mostrar la grilla de productos enlazados a la campaña comercial.
* **Asociar Producto a Colección**: Vincular una pieza a una colección promocional (además de su categoría física principal).

---

## Flujo Funcional
1. Al cargar la barra lateral de filtros en `/tienda`, se recuperan todos los registros de la tabla `categories`.
2. El componente `FiltersContent` separa los registros en dos listas a partir de un arreglo estático de slugs en el código:
   * **Categorías Físicas**: Slugs coincidentes con `["aretes", "collares", "pulseras", "carteras"]`.
   * **Colecciones Especiales**: Todos los demás registros (ej. `geometria-del-lujo`, `edicion-limitada`).
3. El Cliente hace clic sobre la colección "Edición Limitada" en la barra lateral de filtros.
4. La URL del catálogo se actualiza a `/tienda?category=edicion-limitada`.
5. La función `loadProducts()` evalúa que el slug pertenece a una colección especial y compone la consulta a base de datos aplicando la condición:
   ```typescript
   query = query.eq("collection_id", matchedCat.id);
   ```
6. Supabase retorna las joyas asociadas a dicha colección y se actualiza la grilla de la tienda.

---

## Componentes
* **`FiltersContent`** ([app/tienda/page.tsx](file:///c:/Users/Usuario/Desktop/nezus-website-main/app/tienda/page.tsx#L450)): Responsable de segregar la consulta de base de datos en categorías y colecciones utilizando validaciones lógicas estáticas de slugs.

---

## Hooks
Este módulo no posee hooks específicos.

---

## Providers
No aplica.

---

## Contextos
No aplica.

---

## Flujo de Datos
```
[Petición de categorías en tienda/page.tsx]
                      ↓
[Recupera filas de tabla categories]
                      ↓ (Cliente separa en base a slugs estáticos)
[categorías = aretes/collares/pulseras/carteras] ➔ [colecciones = restos de slugs]
                      ↓ (Cliente clica en Colección Especial)
[loadProducts() detecta colección y filtra por 'collection_id']
                      ↓
[Devuelve joyas asociadas a la campaña comercial]
```

---

## Base de Datos
* **`categories`**: Se reutiliza esta tabla para almacenar las colecciones.
* **`products`**: Almacena la llave foránea `collection_id` que referencia a `categories(id)`.
* **Restricción**: Un producto puede pertenecer opcionalmente a una colección (`collection_id UUID REFERENCES categories(id) ON DELETE SET NULL`), permitiendo asociar una joya a su categoría de origen (ej. Arete) y a una campaña (ej. Edición Limitada).

---

## Endpoints
Este módulo no posee API endpoints dedicados en el servidor. Todas las operaciones de filtrado de colecciones se resuelven a través de consultas del SDK cliente de Supabase en el navegador.

---

## Dependencias
* **Módulos de los que depende**: `lib/supabase/client`, `app/tienda/page.tsx`.
* **Módulos que dependen de él**: `Products` (joins relacionales en grillas).

---

## UX
* **Visuales**: Las colecciones se exponen en la barra lateral de filtros de la tienda. Al seleccionar una colección, el banner superior (`CategoryBanner`) cambia su fondo y textos para reflejar la descripción comercial de la campaña activa.

---

## Accesibilidad
* **Estado actual**: Se implementa utilizando elementos `<button>` semánticos integrados en la barra de navegación lateral, legibles por lectores de pantalla.

---

## SEO
* **Impacto**: Cada colección cuenta con una descripción y títulos que se inyectan en el banner principal para enriquecer la indexación de páginas temáticas de campaña.

---

## Rendimiento
* **Optimización**: Al estar almacenadas en la misma tabla de categorías con índices de slug, las lecturas son rápidas. Sin embargo, realizar la separación en memoria en el cliente agrega una micro-operación innecesaria al renderizado de la tienda.

---

## Seguridad
* **RLS**: Permite lectura pública y limita la escritura a administradores.

---

## Limitaciones actuales & Deuda Técnica
* **Limitación Crítica**: La separación de categorías y colecciones depende de un arreglo estático cableado en el código:
  ```typescript
  const baseCategories = categories.filter((c) => ["aretes", "collares", "pulseras", "carteras"].includes(c.slug));
  ```
  Si en el futuro se crea una nueva categoría física en la base de datos (ej. `Anillos`) sin actualizar manualmente el archivo `page.tsx` en el código, el catálogo la clasificará por error como una "Colección Especial".

---

## Riesgos
* Modificaciones de nombres o slugs de categorías base en la base de datos romperán la lógica del catálogo en el cliente, mezclando taxonomías físicas y de marketing en la visualización.

---

## Oportunidades de mejora
* Rediseñar la base de datos agregando una tabla independiente `collections` y eliminar la segregación manual por slugs en el cliente.

---

## Archivos relacionados
* `supabase/schema.sql`
* `app/tienda/page.tsx`

---

## Dependencias técnicas
* `@supabase/ssr`

---

## Resumen Ejecutivo
El sistema de colecciones estacionales de Nezus permite agrupar productos bajo campañas promocionales independientes de su formato físico. No obstante, su implementación actual, que comparte la tabla `categories` con segregación manual basada en slugs estáticos en el cliente, representa una deuda técnica y un riesgo operativo. Para escalar el catálogo de forma Enterprise, se requiere migrar a tablas separadas de base de datos antes de añadir más categorías al inventario.
