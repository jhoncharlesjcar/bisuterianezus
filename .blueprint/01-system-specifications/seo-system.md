# SEO System

## Estado
Implementado / Operativo (La generación de metadatos dinámicos, el mapa de sitio dinámico `sitemap.ts`, el generador de `robots.ts` e inyecciones de esquemas estructurados de microdatos de tipo Organización y Producto están completamente operativos).

---

## Objetivo
Optimizar la indexación de las páginas de Nezus en los buscadores (Google, Bing) e incrementar el CTR orgánico atrayendo mayor tráfico cualificado a la tienda mediante marcado estructurado y metadatos dinámicos.

---

## Descripción General
El módulo SEO System centraliza la inyección de etiquetas e información de rastreo en el storefront. Permite a los bots de búsqueda rastrear dinámicamente el catálogo completo y extraer información semántica precisa sobre precios, stock, redes oficiales y datos del negocio de forma estructurada. Integra compatibilidad con la API de metadatos de Next.js, sincronizando los metadatos globales definidos por el administrador en el CMS.

---

## Usuarios
* **Cliente**: Encuentra productos de Nezus en búsquedas externas y visualiza previsualizaciones atractivas en redes.
* **Sistema (SEO System)**: Compone de forma automática los tags HTML del encabezado, genera sitemaps dinámicos en base a los productos activos e inyecta los objetos estructurados JSON-LD en el DOM.

---

## Casos de Uso
* **Generar Metadata de Catálogo**: Inyectar títulos y descripciones de meta tags dinámicos basados en la categoría o producto activo.
* **Generar Mapa de Sitio (Sitemap)**: Crear un archivo XML `/sitemap.xml` dinámico con las rutas corporativas e inventario de joyas activo.
* **Inyectar Esquema Organización**: Registrar el marcado semántico corporativo (canales sociales, logotipos, hotline telefónica) en el index.
* **Inyectar Esquema Producto**: Inyectar precios, disponibilidad de stock y códigos de inventario (SKU) en las páginas de detalle de joya.
* **Declarar Reglas de Rastreo**: Limitar el acceso de bots indexadores a rutas privadas mediante `/robots.txt`.

---

## Flujo Funcional
1. Un motor de búsqueda (ej. Googlebot) solicita la URL `/producto/arete-octagon`.
2. El servidor de Next.js procesa `app/producto/[slug]/page.tsx` y ejecuta la función `generateMetadata()`:
   * Consulta a base de datos el producto con slug `"arete-octagon"`.
   * Retorna un objeto con título, descripción y tags Open Graph específicos de la joya.
3. Paralelamente, el componente inyecta en el HTML de servidor un script JSON-LD de tipo `Product`:
   ```html
   <script type="application/ld+json">...</script>
   ```
4. El servidor compila el HTML final del head inyectando los tags meta y el script estructurado.
5. El bot de búsqueda lee las etiquetas y el marcado estructurado de forma inmediata sin ejecutar JavaScript complejo.
6. Si el bot solicita `/sitemap.xml` ➔ Next.js ejecuta `app/sitemap.ts`, el cual consulta los slugs de todas las categorías y productos activos en Supabase y compone el archivo de mapa del sitio en tiempo real con las URLs absolutas finales.

---

## Componentes
Este módulo no posee componentes visuales interactivos; opera a nivel de archivos de configuración y cabeceras del servidor:
* **`sitemap.ts`** ([app/sitemap.ts](file:///c:/Users/Usuario/Desktop/nezus-website-main/app/sitemap.ts)): Generador dinámico de mapa del sitio en formato XML.
* **`robots.ts`** ([app/robots.ts](file:///c:/Users/Usuario/Desktop/nezus-website-main/app/robots.ts)): Define políticas y exclusiones de rastreo para bots de búsqueda.
* **`ProductPage (generateMetadata)`**: Creador de cabeceras meta personalizadas y datos de Open Graph para fichas de producto.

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
[Googlebot solicita /producto/slug]
                   ↓ (Server)
[generateMetadata() ejecuta select Supabase por slug]
                   ↓
[Recupera datos de la joya: precio, nombre, descripción]
                   ↓
[Next.js inyecta tags meta y script JSON-LD en HTML head]
                   ↓
[HTML compilado devuelto al bot de búsqueda]
```

---

## Base de Datos
* **`products`**: Origen de datos para inyección de esquemas de tipo Producto e indexaciones dinámicas en sitemaps.
* **`categories`**: Origen para listado de URLs de categorías físicas y colecciones en sitemaps.
* **`studio_config`**: Extrae la configuración global SEO definida por el administrador en el CMS (siteName, siteDescription).

---

## Endpoints
* **`/sitemap.xml`**: Expone dinámicamente las rutas válidas e inventario activo.
* **`/robots.txt`**: Expone las exclusiones del enrutador (bloquea `/checkout`, `/pedido-confirmado`, `/admin/*`).

---

## Dependencias
* **Módulos de los que depende**: `lib/supabase/client` (para listar URLs e inventarios en sitemap), API de metadatos de Next.js App Router.
* **Módulos que dependen de él**: `/producto/[slug]`, `/[slug]` y `RootLayout`.

---

## UX
* **Visuales**: Optimiza la generación de tarjetas enriquecidas de previsualización (Rich Cards) en redes sociales (Instagram, WhatsApp, Facebook) al incluir etiquetas Open Graph (`og:image`, `og:title`) e imágenes de campaña formateadas en Cloudinary.

---

## Accesibilidad
No aplica (opera a nivel de metadatos y cabeceras invisibles).

---

## SEO (Autoevaluación)
* **Estado actual**: Excelente en datos estructurados y sitemaps. Se detecta una brecha de indexación por contenido duplicado (duplicate content) debido a la ausencia de etiquetas canonical autogeneradas en las URLs del catálogo parametrizadas con filtros de precios y ordenación.

---

## Rendimiento
* **Optimización**: La generación de sitemaps XML e inyecciones de metadatos en fichas de producto está integrada con la caché ISR estática de Next.js, lo que evita realizar consultas repetidas de red a Supabase durante el rastreo del bot.

---

## Seguridad
* **Sanitización**: Las cadenas de texto de descripciones comerciales son filtradas y escapadas antes de inyectarse en los bloques script de tipo JSON-LD para evitar inyecciones XSS por caracteres especiales de descripción.

---

## Limitaciones actuales
* No posee una etiqueta canonical dinámica autogenerada en el layout raíz para unificar URLs variantes de búsqueda.
* No cuenta con datos estructurados de tipo migas de pan (BreadcrumbList) en las fichas de producto.

---

## Riesgos
* Penalizaciones de relevancia en motores de búsqueda si se indexan múltiples URLs idénticas de catálogo generadas por combinaciones aleatorias de filtros sin canonicals unificados.

---

## Oportunidades de mejora
* Incorporar la inyección automatizada de la etiqueta canonical autorreferenciada en el layout raíz basada en el pathname activo.
* Implementar marcado Schema.org de tipo `BreadcrumbList` en la ficha de detalle de producto.

---

## Archivos relacionados
* `app/sitemap.ts`
* `app/robots.ts`
* `app/layout.tsx`
* `app/producto/[slug]/page.tsx`

---

## Dependencias técnicas
* `@supabase/ssr`
* `next/headers` (lectura de cabeceras de servidor)

---

## Resumen Ejecutivo
El sistema SEO de Nezus integra cabeceras metadatos dinámicas y marcado semántico estructurado de primer nivel para potenciar la visibilidad en motores de búsqueda de forma automatizada. Su sitemap dinámico mantiene el catálogo indexado sin sobrecargar la base de datos gracias a caché estática. Implementar la inyección de etiquetas canonical dinámicas representa la única brecha crítica para consolidar un sistema SEO de nivel Enterprise.
