# Filters

## Estado
Implementado / Operativo (La barra lateral de filtrado con control por categorías, colecciones comerciales, deslizador de precios y modos de ordenación está completamente funcional en la página `/tienda`).

---

## Objetivo
Resolver la sobrecarga de información del cliente al navegar por el catálogo general, permitiéndole acotar la lista de joyas mostradas según sus preferencias de presupuesto y taxonomías físicas o promocionales.

---

## Descripción General
El módulo Filters gestiona los criterios de selección expuestos en la barra de filtros del catálogo. Opera combinando estados locales de React con la URL del navegador mediante parámetros de búsqueda (Search Params). Al interactuar con el Slider de precios o seleccionar una categoría, los parámetros de la URL se actualizan, lo que asegura que si un usuario comparte la URL (ej. `/tienda?category=aretes&minPrice=50`), otro cliente visualizará el catálogo filtrado con el mismo criterio exacto de búsqueda.

---

## Usuarios
* **Cliente**: Ajusta rangos de precios, selecciona categorías/colecciones, escoge el tipo de ordenación y limpia filtros.
* **Sistema (FiltersContent / URL)**: Captura las interacciones, las escribe en la URL, aplica retrasos de actualización (debouncing) en el deslizador de precios y compone las uniones lógicas de consulta.

---

## Casos de Uso
* **Filtrar por Categoría**: Seleccionar una clasificación física de producto (Aretes, Collares, Pulseras, Carteras) para acotar la búsqueda.
* **Filtrar por Colección**: Seleccionar una agrupación comercial (Edición Limitada, Geometría del Lujo, etc.) para ver piezas promocionales.
* **Ajustar Rango de Precios**: Arrastrar las manecillas del Slider para acotar los importes de precios mínimos y máximos.
* **Ordenar Catálogo**: Cambiar la ordenación de las joyas a precio ascendente, precio descendente, nombre o novedades.
* **Limpiar Criterios**: Restablecer todos los filtros activos a su estado inicial mediante un solo clic.

---

## Flujo Funcional
1. El Cliente ingresa a `/tienda`.
2. El componente `TiendaContent` lee los parámetros iniciales de la URL (usando `useSearchParams`) y sincroniza los estados locales (`selectedCategory`, `priceRange`, `sortBy`).
3. El Cliente arrastra la manecilla del Slider de precios de S/ 100 a S/ 500:
   * El estado local `priceRange` se actualiza inmediatamente para pintar las cifras numéricas en la UI.
   * Se activa un temporizador (debounce de 300ms) para impedir llamadas innecesarias a la base de datos mientras el cursor arrastra el control.
4. Finalizado el debounce, la URL del navegador se actualiza a `/tienda?minPrice=100&maxPrice=500`.
5. Un efecto secundario (`useEffect`) detecta el cambio en la URL y dispara `loadProducts()`.
6. `loadProducts` recupera las variables URL y agrega las condiciones a la consulta Supabase:
   ```typescript
   if (minPrice) queryBuilder = queryBuilder.gte("price", minPrice);
   if (maxPrice) queryBuilder = queryBuilder.lte("price", maxPrice);
   ```
7. Se ejecuta la consulta a Supabase y se actualiza la grilla del catálogo con los productos filtrados correspondientes.

---

## Componentes
* **`FiltersContent`** ([app/tienda/page.tsx#L450]): Contenedor de los formularios de filtrado. Rellena los botones de categorías físicas, lista de colecciones de marketing, deslizador Radix UI y selectores de ordenamiento.

---

## Hooks
* **`useSearchParams`**: Sincroniza el estado inicial del catálogo con las variables expuestas en la URL.
* **`useRouter`**: Escribe y actualiza los parámetros en la URL al interactuar con los controles de filtrado.

---

## Providers
No aplica.

---

## Contextos
No aplica.

---

## Flujo de Datos
```
[Cliente arrastra Slider de Precios]
                 ↓
[Actualiza state React 'priceRange' en TiendaContent]
                 ↓ (Debounce de 300ms)
[Actualiza URL a /tienda?minPrice=X&maxPrice=Y]
                 ↓ (useEffect detecta cambio de URL)
[loadProducts() lee URL y compone la consulta Supabase]
                 ↓
[Supabase filtra productos utilizando .gte() y .lte()]
                 ↓
[Actualiza listado final de joyas y renderiza ProductCard]
```

---

## Base de Datos
* **`products`**: Tabla origen sobre la cual se evalúan las condiciones de filtro:
  * `category_id`: Filtrado por taxonomías físicas.
  * `collection_id`: Filtrado por agrupaciones comerciales.
  * `price`: Condición de comparación mayor/igual que (`gte`) o menor/igual que (`lte`).
  * `in_stock`: Condición de disponibilidad de existencias.
  * `created_at` / `price` / `name`: Criterios utilizados para el ordenamiento de los registros.

---

## Endpoints
Este módulo realiza consultas directas a base de datos Supabase desde el cliente, sin consumir controladores de API.

---

## Dependencias
* **Módulos de los que depende**: `@radix-ui/react-slider` (deslizador de rango), `lib/supabase/client` (consultas), `app/tienda/page.tsx`.
* **Módulos que dependen de él**: `Products` (requiere los estados de filtro para componer la visualización del catálogo).

---

## UX
* **Visuales**: Botones de categorías con bordes minimalistas dorados que se rellenan de color cuando están activos.
* **Slider**: Deslizador de rango de trazo delgado con dos manecillas circulares con respuesta interactiva fluida.
* **Móvil**: Panel de filtros colapsado dentro de un modal deslizable a pantalla completa para no interferir con la navegación en pantallas verticales pequeñas.

---

## Accesibilidad
* **Estado actual**: Parcial. El Slider de Radix UI gestiona el foco de teclado por tabulaciones. Se requiere añadir etiquetas descriptivas explícitas (`aria-label`) a las manecillas indicando cuál controla el precio mínimo y cuál controla el precio máximo.

---

## SEO
* **Impacto**: Los enlaces directos de categorías y colecciones guían a bots de búsqueda a URLs parametrizadas. Se requiere configurar la etiqueta canonical para evitar indexaciones duplicadas por permutación de filtros en los motores de búsqueda.

---

## Rendimiento
* **Optimización**: El uso de un temporizador de retraso (debounce de 300ms) previene la sobrecarga de consultas paralelas a Supabase al arrastrar el control de precios, protegiendo las cuotas de red y base de datos.

---

## Seguridad
* Los límites de los filtros se validan antes de despachar las consultas. El Route de API de búsqueda `/api/search` implementa validaciones equivalentes en el servidor.

---

## Limitaciones actuales
* La interfaz visual solo permite filtrar por una sola categoría física o colección a la vez (no soporta selección múltiple mediante casillas de verificación).
* No cuenta con un indicador dinámico del conteo de productos disponibles por cada filtro (facetas de búsqueda) antes de hacer clic en él.

---

## Riesgos
* Si las llamadas de red se retrasan, el usuario puede percibir desincronización entre la posición de la manecilla del precio y las joyas mostradas en el catálogo.

---

## Oportunidades de mejora
* Rediseñar la interfaz para soportar filtrado múltiple de categorías y colecciones mediante casillas de verificación.
* Incorporar recuentos dinámicos en tiempo real de artículos disponibles por cada filtro (faceting).

---

## Archivos relacionados
* `app/tienda/page.tsx`
* `components/ui/slider.tsx`

---

## Dependencias técnicas
* `@radix-ui/react-slider`

---

## Resumen Ejecutivo
El sistema de filtros del catálogo de Nezus integra controles de búsqueda, ordenamiento y cotas de precio con sincronización fluida en la URL del navegador. El temporizador de retraso protege con éxito el rendimiento de base de datos contra el arrastre continuo del Slider. Implementar selección múltiple y recuentos de productos dinámicos son las principales oportunidades para escalar el catálogo a nivel Enterprise.
