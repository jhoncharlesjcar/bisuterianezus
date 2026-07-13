# SEO Studio (08-seo-studio.md)

Este documento detalla el comportamiento del **SEO Studio** bajo el principio rector de Nezus Experience Studio 3.0: 

> *"Si un usuario necesita buscar en Google qué significa una opción, esa opción no debería estar visible."*

---

## 1. Automatización Total e Invisible

La administradora nunca interactúa con acrónimos ni conceptos técnicos de posicionamiento. El sistema genera, formatea e inyecta de forma silenciosa la metadata óptima en segundo plano:

* **URLs Canónicas e Indexación (Canonical & Robots)**: El sistema calcula y asigna la URL oficial de forma autónoma. Al crear un producto o categoría, genera la ruta amigable sin peligro de contenido duplicado. El archivo `robots.txt` y el `sitemap.xml` se actualizan y envían a los motores de búsqueda de manera transparente tras cada publicación.
* **Datos Estructurados (JSON-LD)**: Al guardar una pieza en el catálogo, el sistema compila automáticamente el marcado estructurado de esquema `Product` (incluyendo nombre, miniatura, precio, stock de Supabase e histórico de valoraciones) y `VideoObject` para los videos, habilitando Rich Snippets en Google.
* **Metadata de Compartición (Open Graph & Twitter Cards)**: Las proporciones de imagen, optimización a WebP y etiquetas de visualización para redes sociales se gestionan sin intervención humana.

---

## 2. Traducción de la Complejidad a Acciones Simples

En el panel de edición, los términos técnicos son traducidos a metáforas cotidianas y campos intuitivos:

* **En lugar de "Meta Description", se pregunta**: 
  * *"¿Cómo quieres que aparezca este producto en Google?"*
  * Se provee un cuadro de texto simple que auto-completa descripciones sugeridas y simula visualmente cómo lucirá el resultado en la pantalla de un teléfono inteligente.
* **En lugar de "Open Graph Image", se muestra**:
  * *"Imagen para compartir en Redes Sociales (WhatsApp, Instagram)"*
  * Al seleccionar cualquier imagen del catálogo, el sistema la recorta y adapta en segundo plano al formato exacto.

---

## 3. El Panel SEO Centralizado

El panel de control resume el estado orgánico de la tienda de forma comprensible:

```
SEO Studio

Estado General
★★★★★ Excelente
Google puede leer correctamente tu sitio.

✔ Joyas optimizadas
✔ Categorías optimizadas
✔ Videos de campaña configurados
✔ Enlaces para redes sociales listos
✔ Mapa del sitio (Sitemap) actualizado
```

* **Gestión de Incidencias**: Solo si hay elementos que requieran atención humana (por ejemplo, una joya publicada sin descripción o una imagen sin descripción Alt), se listarán como tareas pendientes de un solo clic (ej. *"Hay 3 joyas sin descripción detallada. [Completar con asistente]"*).
