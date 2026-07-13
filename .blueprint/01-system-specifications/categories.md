# Categories

## Estado
Implementado / Base de Datos (La estructura relacional y taxonomía física de categorías está completamente operativa e integrada con el catálogo, la barra lateral de filtros y el megamenú de la cabecera).

---

## Objetivo
Definir la clasificación física estricta de las joyas en la base de datos (aretes, collares, pulseras, carteras) para estructurar el inventario, simplificar el filtrado de productos y facilitar la navegación del usuario.

---

## Descripción General
Categories representa el primer nivel de clasificación del catálogo de Nezus. A diferencia de las agrupaciones comerciales (colecciones), las categorías responden a características físicas y estructurales de los productos. Se cargan de forma dinámica en la cabecera de la web para componer el menú de categorías y en la barra de filtros del catálogo.

---

## Usuarios
* **Cliente**: Navega a través de las clasificaciones físicas y filtra las grillas del catálogo.
* **Administrador**: Crea, edita o elimina categorías; asocia productos a categorías específicas.
* **Sistema (Next.js/Supabase)**: Enlaza productos con categorías mediante llaves foráneas (`category_id`) y controla la integridad referencial.

---

## Casos de Uso
* **Listar Categorías**: Recuperar la lista completa de clasificaciones físicas activas en base de datos.
* **Filtrar por Categoría**: Cargar en la tienda únicamente los productos enlazados a la categoría seleccionada.
* **Vincular Producto a Categoría**: Asignar una clasificación física obligatoria al crear o editar una pieza.
* **Administrar Categorías**: Crear nuevas categorías físicas o desactivar clasificaciones obsoletas.

---

## Flujo Funcional
1. Al cargar la cabecera (`Header`) o la página de catálogo (`/tienda`), se realiza una llamada a la tabla `categories`.
2. Supabase devuelve la lista ordenada alfabéticamente de las categorías válidas.
3. El componente `MegaMenu` renderiza los accesos directos en el menú superior y `FiltersContent` dibuja la lista en la barra lateral.
4. El Cliente hace clic en una categoría (ej. "Aretes") ➔ la URL se actualiza a `/tienda?category=aretes`.
5. El catálogo de productos detecta el cambio de URL y aplica la condición `query.eq("category_id", matchedCat.id)` para filtrar los resultados de base de datos.

---

## Componentes
* **`MegaMenu`** ([components/layout/mega-menu.tsx](file:///c:/Users/Usuario/Desktop/nezus-website-main/components/layout/mega-menu.tsx)): Panel de navegación desplegable en la cabecera que expone las categorías físicas principales.
* **`CategoryGrid`** ([features/products/category-grid.tsx](file:///c:/Users/Usuario/Desktop/nezus-website-main/features/products/category-grid.tsx)): Cuadrícula de accesos directos con imágenes de categoría expuesta en la página de inicio.
* **`FiltersContent`**: Barra lateral de filtros que recupera e imprime las categorías para el filtrado de búsqueda.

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
[Tabla categories en Supabase]
             ↓
[Query select en Header / Tienda Content]
             ↓
[Componentes renderizan accesos directos]
             ↓ (Cliente hace clic en enlace)
[Actualiza URL a /tienda?category=[slug]]
             ↓
[Filtro products.category_id = categories.id] ➔ [Devuelve productos enlazados]
```

---

## Base de Datos
* **`categories`** ([supabase/schema.sql](file:///c:/Users/Usuario/Desktop/nezus-website-main/supabase/schema.sql#L12)): Define campos:
  * `id`: UUID (Llave primaria).
  * `name`: VARCHAR (Nombre visible).
  * `slug`: VARCHAR (URL amigable, valor único).
  * `description`: TEXT (Descripción complementaria).
  * `image_url`: TEXT (Imagen de portada para la Home).
  * `created_at`: TIMESTAMP (Fecha de registro).

---

## Endpoints
Este módulo no dispone de API handlers de Next.js. Las categorías se consultan directamente utilizando el SDK cliente de Supabase en el navegador.

---

## Dependencias
* **Módulos de los que depende**: `lib/supabase/client`.
* **Módulos que dependen de él**: `Products` (requiere asociar llaves foráneas), `Header` / `MegaMenu` (requiere listar enlaces).

---

## UX
* **Visuales**: La Home muestra las categorías principales en una cuadrícula con imágenes minimalistas. El megamenú superior resalta la categoría activa y despliega transiciones suaves en hover.

---

## Accesibilidad
* **Estado actual**: Bueno. Los enlaces de categorías usan elementos `<a>` semánticos navegables por tabulación. El megamenú responde a focos y estados activos de teclado.

---

## SEO
* **Impacto**: La URL parametrizada estructurada (ej. `/tienda?category=aretes`) facilita el rastreo de bots de búsqueda, aunque requiere canonización para no competir con combinaciones de filtros adicionales.

---

## Rendimiento
* **Optimización**: Las consultas a categorías son extremadamente rápidas (menos de 50ms) debido a que la tabla maneja pocos registros e integra índices únicos en el campo `slug`.

---

## Seguridad
* **RLS**: Protegida con políticas públicas de lectura (`USING (true)`). La creación o alteración de registros está restringida de forma exclusiva a cuentas con el rol `admin` verificado en la tabla `admin_roles`.

---

## Limitaciones actuales
* No soporta anidamientos ni jerarquías complejas (ej. subcategorías como "Aretes de Botón" o "Aretes de Gota").
* Las imágenes de categoría en la Home y megamenú son editadas manualmente en la base de datos (no integradas en el flujo interactivo de Experience Studio).

---

## Riesgos
* La eliminación de una categoría vinculada a productos puede causar la anulación masiva del campo `category_id` en los productos afectados (`ON DELETE SET NULL`), dejándolos sin clasificación física en la grilla principal.

---

## Oportunidades de mejora
* Añadir soporte para subcategorías (taxonomía anidada).
* Integrar la edición de categorías principales en los paneles de control de Nezus Experience Studio.

---

## Archivos relacionados
* `supabase/schema.sql`
* `components/layout/mega-menu.tsx`
* `features/products/category-grid.tsx`
* `app/tienda/page.tsx`

---

## Dependencias técnicas
* `@supabase/ssr` (SDK de Supabase)

---

## Resumen Ejecutivo
El sistema de categorías físicas de Nezus proporciona una estructura relacional estable e intuitiva para segmentar los productos en colecciones tangibles. Se mapea en la navegación principal y filtros del catálogo. Aunque cuenta con políticas RLS de seguridad correctas, la falta de soporte para subcategorías y la edición manual directa en base de datos representan limitaciones que deben resolverse para la evolución del catálogo de la plataforma a escala Enterprise.
