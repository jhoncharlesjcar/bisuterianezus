# Feature: Search Engine Optimization (SEO)

## Objetivo técnico
Implementar un sistema de indexación y metadatos dinámicos optimizado que genere descripciones Open Graph y microdatos estructurados JSON-LD estructurados de forma automática a nivel de servidor, maximizando la visibilidad orgánica en motores de búsqueda.

---

## Arquitectura propuesta
Se propone una estructura de **Metadatos Servidor Integrada**:
* **Server-side Metadata API**: Componente que intercepta los parámetros de ruta en Next.js Server Components, consulta la base de datos de productos y CMS de forma síncrona y genera la cabecera `<head>` HTML prerenderizada con las etiquetas meta correspondientes.
* **Structured Data Generator (JSON-LD)**: Función pura de servidor que serializa las especificaciones de las joyas en cadenas estructuradas JSON-LD de tipo `Product` y `Organization`, inyectándolas en el cuerpo HTML original de la página para rastreadores (crawlers).

---

## Responsabilidades
* **Metadata Builder**: Consultar información de joyas y CMS y armar objetos estructurados de títulos, descripciones e imágenes de Open Graph.
* **JSON-LD Serializer**: Formatear datos de productos (precio, stock, valoraciones, SKU, marca) bajo el esquema estandarizado Schema.org.
* **Sitemap Generator**: Endpoint dinámico `/sitemap.xml` que consulta las bases de datos de joyas y CMS y expone la lista de URLs indexables en tiempo real.

---

## Flujo técnico
1. Un rastreador (ej. Googlebot) solicita la URL `/producto/collar-resplandor`.
2. El Server Component lee el slug del producto ➔ ejecuta la consulta relacional síncrona en la base de datos.
3. El Metadata Builder extrae el nombre e imágenes optimizadas y genera las etiquetas meta `<title>`, `<meta name="description">` y las etiquetas Open Graph.
4. El JSON-LD Serializer genera la etiqueta `<script type="application/ld+json">` conteniendo el marcado estructurado del producto.
5. El servidor compila el HTML integrado y lo sirve en un solo payload con status 200, garantizando indexabilidad instantánea.

---

## Dependencias
* **Dominios Requeridos**: Catálogo de Productos y Categorías (para poblar los metadatos e inventarios), CMS Visual (para configurar las descripciones del sitio global).

---

## Riesgos técnicos
* Sobrecarga de red si el sitemap XML realiza consultas pesadas sin cachear el resultado en memoria. Se mitiga implementando políticas de revalidación por intervalos (ISR) en el sitemap.

---

## Estrategia de escalabilidad
El estructurador de metadatos del servidor está aislado en funciones independientes de negocio, permitiendo incorporar soporte multidioma (etiquetas Hreflang) en el futuro sin modificar la arquitectura relacional básica de Nezus.

---

## Estrategia de rendimiento
Toda la generación de metadatos se ejecuta en el servidor durante el render estático o regeneración incremental (ISR), eliminando la necesidad de despachar consultas pesadas de metadatos del lado del cliente, reduciendo el tiempo de interactividad.

---

## Estrategia de seguridad
* **Sanitización de Metadatos**: Sanitizar los inputs de títulos y descripciones del CMS para prevenir la inserción accidental de scripts HTML en el `<head>` de la página.
* **Exclusión de Rutas**: Excluir mediante el archivo `robots.txt` rutas privadas del servidor (ej. `/admin/*`, `/checkout`, `/perfil`, `/api/*`) para resguardar sockets y evitar indexar páginas vacías.

---

## Estrategia de recuperación ante errores
Si una consulta de producto falla y no existe la joya ➔ el sistema intercepta el fallo en el servidor y configura de forma automática etiquetas meta genéricas de respaldo (`Nezus Bisutería`) redirigiendo la visualización a una página de error `404` optimizada para el rastreador.

---

## Estrategia de mantenimiento
El archivo `robots.txt` y los generadores de sitemaps dinámicos deben mantenerse de forma estática en la raíz del proyecto para asegurar consistencia.

---

## Consideraciones futuras
* Integrar redirecciones automatizadas 301 en base de datos para corregir slugs modificados del catálogo de joyas.
