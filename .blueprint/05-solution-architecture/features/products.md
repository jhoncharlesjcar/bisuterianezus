# Feature: Products Catalog

## Objetivo técnico
Implementar una grilla de catálogo de joyas robusta y rápida de filtrar que combine búsquedas dinámicas con un sistema de ordenación multicriterio, reduciendo la latencia de red y optimizando el renderizado responsivo del catálogo.

---

## Arquitectura propuesta
Se propone un patrón de **Filtros Híbridos**:
* **Servidor (Edge Server)**: Genera el marcado inicial HTML estático (ISR) de la grilla de productos con las joyas más populares.
* **Cliente (Browser Controller)**: Administra el estado local de filtros activos de precios, categorías y búsqueda. Al cambiar un criterio, re-filtra y repinta los productos en caliente. Si se requiere paginar o buscar más allá de la memoria local, despacha peticiones parametrizadas a la API del buscador.

---

## Responsabilidades
* **Catalog Controller**: Administrar los estados del Slider de precios y taxonomías en la URL de navegación.
* **Search API Handler**: Endpoint que procesa búsquedas de texto parcial relacional SQL con ordenaciones configuradas y paginación.

---

## Flujo técnico
1. Al cargar `/tienda` ➔ el servidor sirve el catálogo base de joyas prerenderizado en la CDN.
2. El Cliente arrastra el Slider de precios a S/ 200 ➔ el controlador local detecta la detención del cursor (debounced 300ms) y actualiza la URL del navegador.
3. El controlador despacha una petición `GET /api/search?maxPrice=200` ➔ el endpoint de API recibe los parámetros, inicializa la consulta optimizada y retorna el listado de joyas.
4. El cliente recibe el JSON, desvanece la opacidad de la grilla y dibuja las tarjetas en el DOM de forma fluida.

---

## Dependencias
* **Dominios Requeridos**: Módulo de Categorías y Colecciones (para suministrar filtros y banners superiores), Media Library (para servir fotografías y videos de joyas optimizados).

---

## Riesgos técnicos
* Degradación de velocidad de base de datos bajo miles de productos. Se mitiga implementando paginación por cursores cerrada a 12 ítems por consulta.

---

## Estrategia de escalabilidad
El tipado TypeScript estructurado de un Producto permite inyectar metadatos adicionales (material, color, gemas) en el catálogo mediante columnas estructuradas de tipo JSONB en PostgreSQL sin alterar la arquitectura relacional básica de tablas.

---

## Estrategia de rendimiento
* Las imágenes de las tarjetas de joyería cargadas fuera de la pantalla inicial se diferirán (Lazy Loading).
* Las respuestas JSON del endpoint de búsquedas se comprimirán bajo el estándar Brotli.

---

## Estrategia de seguridad
* **Sanitización de Consultas**: Evitar la inyección de SQL mediante el escape estricto de parámetros en las búsquedas.
* **Privacidad de Precios**: El storefront lee los precios del catálogo en la API, pero el checkout del servidor vuelve a consultar los precios reales en la base de datos para prevenir manipulaciones maliciosas.

---

## Estrategia de recuperación ante errores
Si falla la consulta de catálogo por caídas de red ➔ se inyecta un Error Boundary local que dibuja una tarjeta de alerta beige minimalista ofreciendo un botón directo para reintentar cargar la grilla.

---

## Estrategia de mantenimiento
Los cambios en atributos o campos obligatorios de la tabla de productos deben coordinarse mediante archivos de migración SQL inmutables versionados en el repositorio del proyecto.

---

## Consideraciones futuras
* Habilitar búsquedas vectoriales avanzadas con soporte semántico de Inteligencia Artificial.
