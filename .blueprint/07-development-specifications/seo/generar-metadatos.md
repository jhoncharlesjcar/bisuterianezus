# Feature: Generar Metadatos y JSON-LD

---

## Objetivo
Implementar la generación automática de metadatos dinámicos del lado del servidor (etiquetas de título, descripción y Open Graph) e inyectar microdatos estructurados JSON-LD (Schema.org de tipo `Product` y `Organization`) en las páginas del catálogo e inicio de Nezus.

---

## Contexto
Asegura que los motores de búsqueda (ej. Googlebot) indexen de forma correcta las joyas exclusivas, sus características físicas, precios y existencias en tiempo real, maximizando el posicionamiento orgánico.

---

## Referencias
* Product Specification: [search-system.md](file:///c:/Users/Usuario/Desktop/nezus-website-main/.specs/02-product-specifications/search-system.md)
* Technical Design: [seo.md](file:///c:/Users/Usuario/Desktop/nezus-website-main/.specs/05-technical-design/features/seo.md)
* Implementation Plan: [00-master-roadmap.md](file:///c:/Users/Usuario/Desktop/nezus-website-main/.specs/06-implementation-plan/00-master-roadmap.md)

---

## Alcance
* **Permitido**: Etiquetas `<meta>` básicas, etiquetas de redes sociales (Open Graph, Twitter Cards) e inyección de microdatos JSON-LD con datos del catálogo Supabase.
* **Fuera de Alcance**: Indexar páginas privadas (checkout, administración, perfiles de usuario).

---

## Dependencias
* RLS de base de datos (`F1`), Server-side Components base (`F10`)

---

## Archivos involucrados
* `[MODIFICADO]` `app/layout.tsx` (Metadatos base globales del sitio)
* `[MODIFICADO]` `app/productos/[slug]/page.tsx` (Función `generateMetadata` de Next.js e inyección de JSON-LD)

---

## Flujo esperado
1. Un crawler web de Google solicita `/productos/collar-perlas`.
2. Next.js ejecuta `generateMetadata(params)` de forma síncrona en el servidor.
3. Se realiza una consulta relacional optimizada a la base de datos de joyas.
4. Se arma e inyecta en el `<head>` el título, descripción e imagen representativa del producto.
5. Se serializa la ficha técnica de la joya en una etiqueta `<script type="application/ld+json">`.
6. Se sirve el documento compilado en un solo payload HTML al crawler.

---

## Casos exitosos
* Extracción e inyección de metadatos de producto óptimos con puntuación de SEO Lighthouse en 100/100.

---

## Casos de error
* El producto solicitado no existe ➔ se intercepta en servidor y se inyectan metadatos genéricos de respaldo (`Nezus Bisutería`), sirviendo un error `404` optimizado para rastreadores.

---

## Estados
* **Loading**: No aplica (la generación es síncrona en el servidor durante la compilación del HTML).

---

## Validaciones
* Sanitizar rigurosamente los caracteres de título y descripción extraídos de base de datos para mitigar inyecciones accidentales de scripts.

---

## Reglas de negocio
* Cumplir con los principios de Lujo y estética editorial en títulos: sencillos, descriptivos y refinados (ej: *"Collar Resplandor | Bisutería Artesanal Fina Nezus"*).

---

## Requisitos técnicos
* Uso de la API nativa de metadatos de Next.js (`generateMetadata`) para asegurar rendimiento óptimo en el Edge.

---

## Seguridad
* Exclusión explícita de indexación en robots.txt para carpetas de administración `/admin/*` y pasarelas de checkout `/checkout`.

---

## Performance
* Cero peticiones de metadatos desde el navegador del cliente; toda la extracción de información se realiza en caliente en el servidor CDN en milisegundos.

---

## Criterios de aceptación
* [ ] Las páginas del catálogo contienen un script JSON-LD estructurado válido bajo Schema.org.
* [ ] El analizador sintáctico de metadatos no arroja errores ni advertencias en la Search Console.

---

## Casos de prueba
* *TC-GM-01*: Validar que el JSON-LD inyectado contenga los campos requeridos: `name`, `image`, `description`, `sku` y `offers` (con `price` y `priceCurrency`).

---

## Riesgos
* Demoras en el render de servidor si la base de datos es lenta. Mitigado usando Brotli y regeneración estática (ISR).

---

## Rollback
* Deshabilitar la función `generateMetadata` dinámica en las páginas del catálogo e inyectar metadatos estáticos generales.

---

## Documentación que debe actualizarse
* `.specs/05-technical-design/features/seo.md`

---

## Estado
Ready
