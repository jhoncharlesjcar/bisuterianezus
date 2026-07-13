# Search

## Estado
Implementado / Operativo (El panel superpuesto del buscador `SearchOverlay` en el cliente, el contexto de control `SearchProvider` y la API del servidor `/api/search` que ejecuta búsquedas de texto plano relacionales están funcionales).

---

## Objetivo
Proveer al usuario un mecanismo directo de localización de joyas en la tienda a partir de términos en lenguaje natural (ej. "aretes de oro", "pulsera geométrica"), reduciendo el tiempo de navegación y acelerando la conversión de compra.

---

## Descripción General
El módulo Search opera bajo una combinación de cliente-servidor. Presenta un panel superpuesto a pantalla completa (`SearchOverlay`) activado desde el icono de lupa en la cabecera. Al introducir caracteres, el sistema invoca de forma asíncrona al endpoint de búsqueda `/api/search` pasándole el texto y filtros activos. La base de datos responde devolviendo coincidencias exactas y aproximadas evaluando campos clave (nombre, descripción y SKU), imprimiendo los resultados con fotos y accesos directos en el panel de forma instantánea.

---

## Usuarios
* **Cliente**: Abre el panel, introduce texto de búsqueda, consulta resultados preliminares y hace clic para navegar a la ficha del producto.
* **Sistema (SearchProvider / API)**: Sanitiza el término de búsqueda, compone los parámetros de consulta URL, ejecuta la consulta de texto y pagina los resultados de coincidencia.

---

## Casos de Uso
* **Abrir Buscador**: Pulsar la lupa de la barra superior para oscurecer la pantalla y montar el input de búsqueda.
* **Buscar por Texto**: Escribir términos para consultar de manera instantánea el inventario coincidente.
* **Limpiar Búsqueda**: Borrar el campo del buscador con un solo clic en el botón de aspa ("X").
* **Navegar a Producto Coincidente**: Hacer clic sobre una miniatura de resultado para ir directamente al detalle de la joya, cerrando el buscador automáticamente.

---

## Flujo Funcional
1. El Cliente clica el icono de lupa en el `Header`.
2. Se monta el componente `SearchOverlay` a pantalla completa con foco inmediato en el input de texto (`autoFocus`).
3. El Cliente escribe un término (ej. "aretes").
4. El estado `query` de `SearchContext` se actualiza reactivamente.
5. El hook `useSearch` dispara la llamada asíncrona `search()`:
   * Realiza un fetch `GET` al endpoint `/api/search?q=[query]`.
6. En el servidor, la API recibe el parámetro de consulta `q` y compone una consulta relacional Supabase:
   * Aplica un filtrado disyuntivo `or()` sobre la tabla `products` buscando coincidencia de patrones parciales:
     ```typescript
     queryBuilder = queryBuilder.or(`name.ilike.%${query}%,description.ilike.%${query}%,sku.ilike.%${query}%`)
     ```
7. Supabase ejecuta la consulta SQL y devuelve las joyas coincidentes junto con el conteo de páginas y total.
8. La API de Next.js retorna el JSON con los productos de coincidencia.
9. El estado local `results` del contexto se actualiza, y `SearchOverlay` dibuja la grilla vertical de resultados con miniaturas de imágenes y precios.

---

## Componentes
* **`SearchOverlay`** ([components/layout/search-overlay.tsx](file:///c:/Users/Usuario/Desktop/nezus-website-main/components/layout/search-overlay.tsx)): Interfaz de pantalla completa con fondo desvanecido translúcido. Gestiona el input de texto principal y la visualización de resultados o advertencia de catálogo vacío.

---

## Hooks
* **`useSearch`** ([lib/search-context.tsx](file:///c:/Users/Usuario/Desktop/nezus-website-main/lib/search-context.tsx)): Hook de acceso a las variables del buscador y ejecutor de búsquedas asíncronas.

---

## Providers
* **`SearchProvider`** ([lib/search-context.tsx](file:///c:/Users/Usuario/Desktop/nezus-website-main/lib/search-context.tsx)): Proveedor del contexto de búsqueda. Encapsula filtros de ordenación, palabras clave, listas de resultados y banderas de carga.

---

## Contextos
* **`SearchContext`**: Contexto React que comparte estados y disparadores de búsqueda.

---

## Flujo de Datos
```
[Cliente escribe en SearchOverlay Input]
                   ↓
[Actualiza state React 'query' en SearchProvider]
                   ↓
[search() ejecuta fetch GET a /api/search?q=query]
                   ↓ (Next.js API Handler)
[Supabase select con filtros de coincidencia parcial ilike]
                   ↓
[Retorna array de productos coincidentes]
                   ↓
[Actualiza state 'results'] ➔ [Renders tarjetas en SearchOverlay]
```

---

## Base de Datos
* **`products`**: Tabla origen sobre la cual se evalúan las coincidencias de texto. Filtra sobre las columnas `name` (nombre), `description` (descripción comercial de la pieza) y `sku` (código de inventario).

---

## Endpoints
* **`GET /api/search`** ([app/api/search/route.ts](file:///c:/Users/Usuario/Desktop/nezus-website-main/app/api/search/route.ts)):
  * **Entrada**: Parámetros query `q` (texto), `categories` (categorías), `minPrice`/`maxPrice` (precio), `sortBy` (ordenación), `page` y `perPage` (paginación).
  * **Salida**: JSON `{ products: Product[], total: Number, page: Number, total_pages: Number }`.
  * **Errores**: Retorna `status 500` con mensaje de error si la consulta a base de datos falla o es interrumpida.

---

## Dependencias
* **Módulos de los que depende**: `lib/supabase/server` (consultas), `lib/search-context`, `components/ui/input`.
* **Módulos que dependen de él**: `Header` (aloja el icono disparador del overlay de búsqueda).

---

## UX
* **Visuales**: Fondo con desenfoque de cristal dorado translúcido (backdrop-blur) que mantiene al cliente ubicado en su contexto actual.
* **Transición**: Entrada rápida del panel superior y lista de resultados con desvanecimiento de opacidad suave.
* **Interacciones**: Botón de aspa ("X") que limpia instantáneamente el texto y enfoca nuevamente el input. Se oculta el scroll del cuerpo de la página de fondo al estar el overlay activo.

---

## Accesibilidad
* **Estado actual**: Parcial. Se gestiona el bloqueo del foco de teclado en el input al abrirse. Sin embargo, no dispone de etiquetas descriptivas completas para el botón de cerrado de overlay ni se indica mediante roles ARIA el cambio en el conteo de resultados para tecnologías de lectura de pantalla.

---

## SEO
* **Impacto**: La página superpuesta no indexa URLs independientes ya que se ejecuta a pantalla completa en la misma ruta mediante estado local. La API `/api/search` está bloqueada a bots de búsqueda en el archivo `robots.txt` para prevenir peticiones redundantes.

---

## Rendimiento
* **Cuello de botella**: La consulta utiliza operadores SQL `ilike` con comodines porcentuales (`%termino%`). Este tipo de consulta en bases de datos relacionales no aprovecha los índices estándar de árbol B y obliga a Postgres a realizar un escaneo secuencial completo de la tabla (Full Table Scan). Al crecer la base de datos a miles de productos, las búsquedas concurrentes saturarán la CPU del servidor.

---

## Seguridad
* **Sanitización**: Las consultas disyuntivas del Route Handler están controladas sintácticamente por el SDK de Supabase, reduciendo riesgos de inyecciones SQL. Las variables URL de entrada son parseadas antes de realizar las llamadas a base de datos.

---

## Limitaciones actuales
* La búsqueda es de coincidencia de texto literal plano. Carece de soporte para tolerancia a errores tipográficos (typo-tolerance) o coincidencias fonéticas (ej. buscar "cayar" en lugar de "collar" no devolverá resultados).
* No cuenta con autocompletado inteligente de palabras ni historial de búsquedas recientes del cliente.

---

## Riesgos
* Escaneos completos recurrentes en base de datos si múltiples usuarios ejecutan búsquedas complejas con comodines en catálogo de gran tamaño de forma paralela.

---

## Oportunidades de mejora
* Migrar las consultas del handler a un sistema de búsqueda de texto completo nativo en Postgres (Full-Text Search con soporte de diccionarios en español) o integrar búsqueda semántica basada en embeddings con pgvector.

---

## Archivos relacionados
* `components/layout/search-overlay.tsx`
* `lib/search-context.tsx`
* `app/api/search/route.ts`

---

## Dependencias técnicas
* `@supabase/supabase-js` (SDK cliente-servidor)
* `lucide-react` (iconos)

---

## Resumen Ejecutivo
El buscador de Nezus proporciona un acceso rápido a los productos a través de una interfaz superpuesta con desenfoque visual de primer nivel estético. Si bien es funcional y rápido para inventarios pequeños, el uso de consultas relacionales de tipo `ilike` representa un límite de escalabilidad para catálogos masivos. Migrar a búsquedas indexadas y añadir soporte de tolerancia a fallos tipográficos son las principales oportunidades de optimización del buscador.
