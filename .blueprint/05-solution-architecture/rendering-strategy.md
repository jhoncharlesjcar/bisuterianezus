# Estrategia de Renderizado (Rendering Strategy)

Este documento establece las reglas y criterios de diseño técnico que determinan cómo y dónde se procesa y dibuja la interfaz de la tienda Nezus, balanceando la velocidad de carga (SEO/TTFB) y la reactividad interactiva (UX).

---

## 1. Clasificación de Estrategias por Páginas

El sistema clasifica las páginas principales en base a tres estrategias de renderizado del lado del servidor y del cliente:

| Ruta / Vista | Estrategia Propuesta | Justificación del Negocio | Mecanismo de Caché / Actualización |
| :--- | :--- | :--- | :--- |
| **Home (/)** | ISR (Incremental Static Regeneration) | Carga instantánea para nuevos visitantes y visibilidad SEO premium. | Revalidación automática bajo demanda al guardar en el CMS. |
| **Catálogo (/tienda)** | Híbrido (Server + Client-side Filters) | Carga inicial estática ultra veloz, con filtrado interactivo instantáneo. | Caché de catálogo compartida, revalidación por cambios en stock. |
| **Detalle (/producto/[slug])** | ISR (Dinámico) | Posicionamiento orgánico de fichas de joyas con metadatos JSON-LD. | Purgas programadas por stock o actualización en el CMS. |
| **Checkout (/checkout)** | CSR (Client-Side Rendering puro) | Procesa datos de envío privados y dinámicos de formularios de clientes. | Excluido de caché (no indexable, dinámico). |
| **Perfil (/perfil)** | CSR protegido por Servidor | Acceso a panel de favoritos personal de forma segura. | No cacheable (sesiones JWT privadas). |
| **CMS Canvas (/admin/studio)** | CSR Interactivo | Edición interactiva visual con actualizaciones en tiempo de tipeo. | No cacheable. |

---

## 2. Server Components vs Client Components (Reglas de Uso)

### 2.1 Cuándo usar Server Components (Por Defecto)
* Para toda la estructura estática, maquetación de banners, recuperación inicial de catálogos y lectura directa de base de datos en Next.js.
* **Beneficio**: Reduce el tamaño del paquete JavaScript que descarga el celular del cliente, acelerando el despliegue del storefront.

### 2.2 Cuándo usar Client Components (Delimitación Estricta)
* Restringidos únicamente a los componentes que requieran interactividad del navegador o lectura de APIs locales (ej. inputs de formularios, cajones deslizantes del carrito, botones interactivos con hovers y gestos GSAP, Slider de rango de precios).
* **Regla de oro**: Desplazar el marcador de cliente hacia las hojas del árbol de componentes (colocar la etiqueta de cliente en el componente del botón, no en toda la sección de la página).

---

## 3. Streaming y Suspense

* **Carga Diferida de Reseñas**: En la ficha del producto, la galería y los datos de precios deben renderizarse de forma instantánea del lado del servidor. Las reseñas y comentarios de clientes (que requieren consultas complejas) se inyectan de forma asíncrona mediante un componente de carga en diferido (Streaming/Suspense) con skeletons dorados, evitando bloquear el TTFB general de la página.
