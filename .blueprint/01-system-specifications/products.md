# Products

## Estado
Implementado / Operativo (El catálogo con filtrado multicriterio, ordenación y barra de búsqueda en tiempo real está completamente operativo en el storefront público).

---

## Objetivo
Permitir a los clientes explorar el inventario completo de joyería de Nezus, segmentar las piezas por su categoría física o campaña comercial y encontrar productos específicos para agregarlos a la bolsa de compra.

---

## Descripción General
El módulo Products gestiona la vista de catálogo general (`/tienda`). Provee herramientas dinámicas para filtrar piezas por texto, por categorías físicas (Aretes, Collares, Pulseras, Carteras), por colecciones promocionales (Edición Limitada, Geometría del Lujo, etc.) y por rango de precios mediante un deslizador (Slider) inteligente. Incluye además criterios de ordenamiento por relevancia, novedades y precios ascendentes/descendentes.

---

## Usuarios
* **Cliente**: Busca, filtra y ordena productos; realiza compras rápidas.
* **Administrador**: Gestiona los productos, ajusta precios y actualiza el inventario desde el panel administrativo.
* **Sistema**: Sincroniza stock y recalcula estadísticas de precios.

---

## Casos de Uso
* **Filtrar por Categoría Física**: Cargar piezas pertenecientes a una taxonomía física estructurada.
* **Filtrar por Colección Especial**: Segmentar productos asociados a campañas de marketing específicas.
* **Deslizar Rango de Precios**: Limitar las piezas mostradas según cotas mínimas y máximas de precio.
* **Buscar por Texto**: Introducir palabras clave (nombre, descripción, SKU) en el buscador para obtener coincidencias.
* **Ordenar Productos**: Ordenar el grid por precio (menor/mayor), novedades (fecha de creación) o relevancia (destacados).
* **Limpiar Filtros**: Restablecer el catálogo completo a su estado inicial.

---

## Flujo Funcional
1. El Cliente navega a `/tienda`.
2. Se renderiza la página y activa el hook `loadCategories()` para consultar las taxonomías válidas desde Supabase.
3. Se realiza una consulta inicial para encontrar el precio máximo de los productos y configurar dinámicamente los límites del Slider de precios.
4. Al alterarse cualquier criterio (texto, categoría, precio, orden) ➔ se activa la función debounced `loadProducts()`.
5. `loadProducts` compone la consulta dinámica utilizando el cliente de Supabase en el navegador.
6. La base de datos procesa la consulta y devuelve el listado de registros con su conteo total.
7. El componente actualiza el estado de productos y renderiza los componentes `ProductCard`.
8. Se ejecuta la animación de revelado de máscara (clip-path vertical reveal) en GSAP sobre las tarjetas mostradas.

---

## Componentes
* **`TiendaContent`** ([app/tienda/page.tsx](file:///c:/Users/Usuario/Desktop/nezus-website-main/app/tienda/page.tsx)): Contenedor lógico del catálogo. Controla los estados de carga, filtros, ordenación y grilla responsive.
* **`FiltersContent`** ([app/tienda/page.tsx](file:///c:/Users/Usuario/Desktop/nezus-website-main/app/tienda/page.tsx#L450)): Panel de control de filtros (barra de búsqueda, botones de categorías, lista de colecciones y Slider de precios).
* **`ProductCard`** ([features/products/product-card.tsx](file:///c:/Users/Usuario/Desktop/nezus-website-main/features/products/product-card.tsx)): Tarjeta de visualización individual del producto.
* **`CategoryBanner`** ([features/brand/category-banner.tsx](file:///c:/Users/Usuario/Desktop/nezus-website-main/features/brand/category-banner.tsx)): Cabecera decorativa del catálogo que muestra el título de la categoría y la ruta de navegación (breadcrumb).

---

## Hooks
* **`useGSAP`**: Controla el trigger de animación por ScrollTrigger de la grilla de productos.
* **`useSearchParams`**: Captura los parámetros iniciales de la URL (ej. `/tienda?category=aretes`) al navegar desde la Home.

---

## Providers
* Inyectados a través de `Providers` en la raíz (acceso a contexts de Cart, Wishlist y Auth).

---

## Contextos
* `StudioPreviewContext` (lectura de configuraciones de movimiento del CMS).

---

## Flujo de Datos
```
[Cliente altera Filtro (ej. precio o categoría)]
                       ↓
[Actualiza estado local (priceRange, category)]
                       ↓ (useEffect con debounce de 300ms)
[loadProducts() compone query Supabase]
                       ↓
[Supabase ejecuta consulta con filtros y ordenación]
                       ↓
[Retorna array de productos y exact count]
                       ↓
[React actualiza state 'products'] ➔ [Se renderizan los ProductCard]
                       ↓
[GSAP activa entrada animada de la grilla en el DOM]
```

---

## Base de Datos
* **`products`**: Tabla origen. Lee campos `name`, `slug`, `price`, `compare_at_price`, `image_url`, `stock_quantity`, `in_stock`, `featured`.
* **`categories`**: Tabla asociada para joins relacionales (`category_id` y `collection_id`).

---

## Endpoints
Este módulo consulta la base de datos de Supabase directamente desde el cliente del navegador a través de JS SDK, prescindiendo de endpoints de API para las cargas generales.

---

## Dependencias
* **Módulos de los que depende**: `lib/supabase/client`, `features/products/product-card`, `features/brand/category-banner`, `components/ui/slider`.
* **Módulos que dependen de él**: `/producto/[slug]` (detalle del producto) y `/app/page.tsx` (que renderiza categorías y destacados).

---

## UX
* **Carga**: Spinner central dorado mientras se ejecuta la consulta.
* **Resultados Vacíos**: Vista ilustrada con buscador alternativo si no existen coincidencias para los criterios seleccionados.
* **Móvil**: Barra de filtros condensada en un botón flotante y márgenes de pantalla de `px-1` para maximizar el ancho del grid en teléfonos.

---

## Accesibilidad
* **Estado actual**: Parcial. Los inputs de texto tienen etiquetas vinculadas. Sin embargo, el Slider de precios carece de soporte para controles por teclado (`Home`, `End`, flechas de dirección) y carece de etiquetas de rol `aria-valuenow` dinámicas.

---

## SEO
* **Impacto**: El título del banner de categoría y las migas de pan se actualizan dinámicamente según la categoría activa, enriqueciendo la indexación de páginas temáticas.

---

## Rendimiento
* **Cuello de botella**: Al no poseer límites de paginación en la grilla principal, el cliente descarga todos los productos coincidentes. Con un inventario superior a 500 productos, esto provocará degradación de velocidad de red y bloqueos de repintado en el navegador.

---

## Seguridad
* **Políticas RLS**: Las lecturas en las tablas `products` y `categories` están permitidas públicamente (`USING (true)`), eliminando barreras de acceso. Las escrituras están bloqueadas a nivel de base de datos requiriendo rol de administrador.

---

## Limitaciones actuales
* La grilla no soporta scroll infinito ni paginación clásica por botones en el cliente.
* La barra de búsqueda realiza coincidencia de texto crudo sin tolerancia a errores tipográficos.

---

## Riesgos
* Consultas masivas recurrentes por clientes pueden exceder las cuotas de lectura de base de datos bajo tráfico pesado si no se incorpora un sistema de caché de resultados.

---

## Oportunidades de mejora
* Incorporar paginación nativa basada en rangos (`.range()`) de base de datos.
* Implementar skeletons de carga dorados para reducir el Cumulative Layout Shift.

---

## Archivos relacionados
* `app/tienda/page.tsx`
* `features/products/product-card.tsx`
* `features/brand/category-banner.tsx`

---

## Dependencias técnicas
* `gsap` & `@gsap/react` (ScrollTrigger reveals)
* `@radix-ui/react-slider` (deslizador de rango)
* `lucide-react` (iconos)

---

## Resumen Ejecutivo
El catálogo de productos de Nezus provee una experiencia de búsqueda y filtrado fluida e intuitiva basada en consultas client-side directas. Si bien el flujo visual y de transiciones de GSAP ofrece una estética refinada, la ausencia de paginación en el servidor y de soporte de accesibilidad completo en los inputs de rango compromete la escalabilidad a nivel Enterprise, requiriendo un rediseño de las llamadas a base de datos antes de expandir el inventario.
