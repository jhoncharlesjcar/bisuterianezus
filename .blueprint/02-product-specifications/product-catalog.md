# Product Catalog (Tienda y Filtros)

## Objetivo
Proporcionar una vitrina de productos intuitiva, rápida y cómoda de explorar, que permita a los compradores segmentar el catálogo de joyas por precio, categoría física y campaña promocional, optimizando la localización de piezas deseadas.

---

## Problema que resuelve
Resuelve la frustración del usuario provocada por catálogos desordenados o lentos. Evita tener que recorrer cientos de productos de forma manual al ofrecer herramientas lógicas que aíslan las piezas relevantes según el presupuesto y estilo en segundos.

---

## Usuarios
* **Cliente / Visitante**: Busca joyas por texto, filtra por precio y taxonomías, limpia filtros y ordena las grillas de resultados.
* **Administradora**: Organiza la categorización física e introduce etiquetas comerciales de campaña.

---

## Casos de uso
* **Filtrar por Categoría Física**: Acotar la vista a piezas específicas (Aretes, Collares, etc.).
* **Filtrar por Colección de Marketing**: Visualizar agrupaciones estacionales (Edición Limitada, Promociones).
* **Deslizar Rango de Precios**: Delimitar el catálogo a un rango de presupuesto.
* **Buscar por Términos Libres**: Encontrar joyas digitando palabras aproximadas en el input de búsqueda.
* **Ordenar Catálogo**: Clasificar el orden de los productos por menor/mayor precio, novedades o relevancia comercial.
* **Limpiar Criterios de Selección**: Regresar al catálogo completo con un solo clic.

---

## Flujo funcional ideal
1. El Cliente ingresa a la tienda (`/tienda`) y visualiza un banner sofisticado con la descripción comercial del catálogo.
2. El sistema calcula de forma automática los límites de precios reales del catálogo y calibra las manecillas del Slider de control (ej. de S/ 20 a S/ 600).
3. El Cliente desliza la cota máxima del precio a S/ 250:
   * La grilla de productos actualiza su contenido de forma instantánea.
   * Los números indicadores de precio del formulario siguen el arrastre del cursor sin retrasos.
4. El Cliente clica en la categoría "Collares" y escribe "plata" en el casillero de búsqueda.
5. El sistema combina los criterios y reduce la lista a los collares de plata que cuesten menos de S/ 250.
6. La URL del navegador se actualiza de forma automática con los parámetros activos (ej. `/tienda?category=collares&maxPrice=250&q=plata`).
7. El Cliente clica en la joya coincidente para ir al detalle. Al pulsar "Retroceder" en el navegador, regresa al catálogo y encuentra sus filtros seleccionados intactos.

---

## Funcionalidades
* **Grilla Responsiva Adaptativa**: Cuadrícula de 2 columnas en teléfonos y hasta 4 columnas en escritorios.
* **Filtros Segmentados**: Separación explícita de categorías estructurales (aretes, collares) y colecciones comerciales de campaña.
* **Slider de Precios Dinámico**: Controlador bidireccional que lee los importes máximos reales del inventario para fijar sus límites.
* **Barra de Búsqueda Integrada**: Casillero de búsqueda de coincidencia instantánea sobre atributos del catálogo.
* **Sincronización en URL (Parámetros Compartibles)**: Escribe los filtros en la URL del navegador para permitir compartir catálogos filtrados específicos a otros clientes.
* **Ordenador de Relevancia**: Selector de clasificación por precios, orden alfabético e incorporaciones recientes.

---

## Reglas del negocio
* **Sincronización de Disponibilidad**: Los productos agotados (`stock = 0`) deben desplazarse automáticamente al final de la grilla del catálogo, priorizando los productos disponibles para la compra.
* **Actualización en Caliente del Banner**: Al filtrar por una categoría o colección específica, el banner decorativo superior (`CategoryBanner`) debe cambiar su foto de portada y descripción según el banner cargado para dicha clasificación en el CMS.
* **Límite de Búsqueda Mínimo**: El casillero de búsqueda solo debe activar la consulta en el servidor cuando el usuario introduzca un mínimo de 3 caracteres para evitar llamadas innecesarias.

---

## Restricciones
* El deslizador de rango de precios no debe permitir cruzar las manecillas (el precio mínimo nunca debe superar al precio máximo).
* No se permiten filtros concurrentes en conflicto (ej. mostrar categorías físicas y colecciones en el banner a la vez si no guardan relación).

---

## Permisos
* La consulta y filtrado del catálogo es pública y abierta.

---

## Estados posibles
* **Cargando (Loading Catalog)**: Muestra un skeleton animado de las tarjetas de producto en tonos beige.
* **Resultados Encontrados**: Muestra la grilla con el número total de joyas coincidentes.
* **Sin Resultados Coincidentes**: Pantalla informativa con consejos de búsqueda y un botón directo para limpiar los filtros activos.

---

## Validaciones
* El deslizador de precios debe redondear los valores al entero más cercano en Soles (PEN) durante el arrastre interactivo para simplificar la visualización financiera.

---

## Criterios de aceptación
* Arrastrar el deslizador de precios o seleccionar filtros debe actualizar la grilla del catálogo en menos de **300ms** tras detener el cursor (debounced).
* Compartir la URL filtrada con otro dispositivo debe cargar exactamente el mismo listado de productos y colocar los filtros en la misma posición visual.
* La transición de la grilla de productos debe realizar un desvanecimiento suave de opacidad al cambiar de criterios, evitando saltos visuales incómodos.

---

## Experiencia esperada
La navegación por el catálogo debe sentirse ágil, sin recargas de página y de gran fluidez visual. La grilla debe adaptarse con comodidad al scroll vertical, y los controles de filtrado laterales deben deslizarse en dispositivos móviles mediante un botón flotante compacto de fácil acceso.

---

## Indicadores de éxito
* Tiempo medio del usuario para localizar un producto utilizando filtros: **Menos de 20 segundos**.
* Porcentaje de usuarios que utilizan filtros al navegar por la tienda: **Superior al 50%**.
* Tasa de rebote en la vista de catálogo: **Inferior al 30%**.

---

## Dependencias funcionales
* **Módulos Requeridos**: Módulo de Productos y Categorías (para poblar el inventario y descripciones), Experience Studio (para recuperar los banners de portadas de categorías).

---

## Riesgos
* Lentitud en grillas y bloqueos visuales si se cargan miles de productos simultáneamente sin una estrategia de carga diferida o paginación por rangos atómica en el servidor.

---

## Futuras evoluciones
* Integrar soporte de selección múltiple (casillas de verificación) para permitir filtrar por varias categorías de forma simultánea (ej. ver aretes y collares a la vez).
* Incorporar indicadores numéricos de cantidad de joyas disponibles al lado de cada filtro antes de hacer clic en él (faceting).
