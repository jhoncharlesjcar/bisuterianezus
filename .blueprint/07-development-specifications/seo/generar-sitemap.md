# Feature: Generar Sitemap XML Dinámico

---

## Objetivo
Implementar la generación del archivo dinámico `/sitemap.xml` que expone en tiempo real las rutas públicas de la tienda, categorías y páginas autogestionadas del CMS, optimizado mediante regeneración incremental (ISR) para no saturar la base de datos de producción.

---

## Contexto
Permite que los motores de búsqueda descubran, rastreen e indexen las nuevas joyas y páginas promocionales agregadas desde el Experience Studio de forma inmediata y automática.

---

## Referencias
* Product Specification: [search-system.md](file:///c:/Users/Usuario/Desktop/nezus-website-main/.specs/02-product-specifications/search-system.md)
* Technical Design: [seo.md](file:///c:/Users/Usuario/Desktop/nezus-website-main/.specs/05-technical-design/features/seo.md)

---

## Alcance
* **Permitido**: Endpoint xml en `/sitemap.xml` que combine URLs estáticas de la tienda con registros dinámicos del catálogo e Experience Studio.
* **Fuera de Alcance**: Indexar endpoints internos de API, sockets de administración o rutas de depuración de software.

---

## Dependencias
* RLS de base de datos (`F1`), Server-side Components (`F10`)

---

## Archivos involucrados
* `[NUEVO]` `app/sitemap.ts` (Generador del sitemap nativo de Next.js)
* `[NUEVO]` `public/robots.txt` (Archivo de configuración de crawling estático)

---

## Flujo esperado
1. Un bot crawler solicita la URL `https://nezus.com/sitemap.xml`.
2. El servidor Next.js intercepta la ruta e invoca el script `sitemap.ts`.
3. El script ejecuta consultas relacionales rápidas en base de datos para obtener las joyas vigentes y páginas publicadas del CMS.
4. Genera y responde con un marcado estructurado XML indexable con cabeceras correctas.
5. Next.js cachea la respuesta en el Edge CDN durante un periodo de 6 horas (ISR).

---

## Casos exitosos
* Generación del mapa del sitio en formato XML válido con un listado limpio de enlaces.

---

## Casos de error
* Caída de base de datos ➔ se responde usando la caché perimetral previa o con el listado mínimo de URLs estáticas de Nezus.

---

## Estados
* **Loading**: No aplica (resuelto en el servidor).

---

## Validaciones
* El archivo de salida XML debe estructurarse estrictamente bajo el estándar del protocolo Sitemaps 0.9.

---

## Reglas de negocio
* El sitemap debe actualizarse de forma autónoma. Si una página se descontinúa o elimina del CMS, debe desaparecer del sitemap de forma automática en el próximo intervalo de revalidación.

---

## Requisitos técnicos
* Uso de la función nativa `sitemap` en Next.js Server Components.

---

## Seguridad
* Excluir URLs privadas configurando de forma explícita reglas de denegación (`Disallow: /admin/`) en `robots.txt`.

---

## Performance
* Cacheado perimetral estricto (ISR = 6 horas) para evitar la saturación de base de datos por bombardeos concurrentes de bots de rastreo.

---

## Criterios de aceptación
* [ ] El sitemap se visualiza correctamente en `/sitemap.xml` con cabecera `Content-Type: application/xml`.
* [ ] Cero enlaces rotos (404 o 500) expuestos en el mapa.

---

## Casos de prueba
* *TC-GS-01*: Validar que al crear una nueva página en el Experience Studio e invalidar el caché, esta aparezca listada correctamente con etiqueta `<loc>`.

---

## Riesgos
* Tiempos de respuesta lentos en el primer render de base de datos. Mitigado limitando el sitemap dinámico a joyas y páginas activas, excluyendo borradores.

---

## Rollback
* Revertir cambios en `app/sitemap.ts` y servir un archivo estático tradicional plano.

---

## Documentación que debe actualizarse
* `.specs/05-technical-design/logging-monitoring.md`

---

## Estado
Ready
