# Product Detail

## Estado
Implementado / Operativo (La vista detallada de producto `/producto/[slug]`, la galería interactiva, el calculador de cantidades, el botón flotante de WhatsApp y la barra de compra persistente para móviles están completamente operativos).

---

## Objetivo
Exponer de forma minuciosa las características de una joya (nombre, precio, stock, descripción larga, galería de fotografías), permitiendo al cliente configurar la cantidad deseada y proceder a agregarla a la bolsa de compras o solicitar asesoría directa de compra por WhatsApp.

---

## Descripción General
El detalle de producto se sirve a través de la ruta dinámica `/producto/[slug]`. Combina una zona de previsualización de imágenes (foto de estudio y foto lifestyle de campaña) con zoom de transición suave, una sección de textos explicativos (precios normales, precios tachados de oferta y descripciones detalladas) y un panel interactivo de acciones. Incorpora un indicador de bajo stock cuando el inventario cae por debajo del umbral de advertencia y una barra inferior de compra adhesiva (*Sticky CTA*) exclusiva para pantallas móviles que acompaña el scroll del cliente.

---

## Usuarios
* **Cliente**: Explora especificaciones, amplía imágenes, ajusta cantidades, añade piezas al carrito y solicita soporte vía WhatsApp.
* **Administrador**: Edita imágenes y actualiza descripciones del producto en base de datos.
* **Sistema**: Valida la existencia del slug, calcula existencias en base a logs de inventario y renderiza valoraciones promedio.

---

## Casos de Uso
* **Visualizar Detalle Completo**: Cargar ficha de joya mediante su URL amigable (slug).
* **Navegar Galería de Imágenes**: Intercambiar la previsualización del visor principal pulsando las miniaturas del carrusel.
* **Controlar Cantidades**: Incrementar o decrementar el selector de cantidad del producto antes de comprar.
* **Agregar a la Bolsa de Compras**: Añadir la cantidad elegida del producto al carrito.
* **Agregar a Favoritos**: Guardar el producto en la lista de deseos persistente.
* **Contactar por WhatsApp**: Pulsar el enlace directo de asesoría personalizada con un texto pre-formateado con el nombre e importe de la pieza.
* **Explorar Productos Relacionados**: Visualizar un carrusel de hasta 4 joyas complementarias de la misma categoría en la zona inferior.

---

## Flujo Funcional
1. El Cliente accede a `/producto/[slug]`.
2. El servidor de Next.js evalúa el parámetro dinámico `slug` y ejecuta la consulta de base de datos a `products` incluyendo un join relacional a la tabla `categories`.
3. Si el producto no existe en base de datos ➔ ejecuta el retorno de página no encontrada `notFound()`.
4. Si el producto existe ➔ recupera hasta 4 productos relacionados filtrando por la misma categoría excluyendo el id del producto activo (`neq("id", product.id)`).
5. Se renderiza la cabecera, inyecta el JSON-LD de tipo `Product` y monta el componente `ProductDetails`.
6. En el cliente, se inicializa el visor de imágenes mostrando la fotografía principal.
7. Al hacer scroll hacia abajo, un elemento `IntersectionObserver` adjunto al botón de compra principal monitoriza si este sale del viewport.
8. Si el botón principal sale de la pantalla ➔ se activa y muestra una barra de compra adhesiva en el borde inferior (`stickyVisible: true`).
9. Si el Cliente clica "Añadir a la bolsa" ➔ se dispara un bucle que ejecuta `addToCart` tantas veces como indique la cantidad seleccionada. El carrito se actualiza y abre de forma automática el cajón lateral.

---

## Componentes
* **`ProductPage`** ([app/producto/[slug]/page.tsx](file:///c:/Users/Usuario/Desktop/nezus-website-main/app/producto/[slug]/page.tsx)): Entry point de servidor. Carga metadatos SEO dinámicos, inyecta datos estructurados y monta las secciones de detalles, formulario de comentarios e historial de reseñas.
* **`ProductDetails`** ([features/products/product-details.tsx](file:///c:/Users/Usuario/Desktop/nezus-website-main/features/products/product-details.tsx)): Componente interactivo principal. Controla la galería, contadores de cantidad, enlaces de WhatsApp, Scroll Observers para Sticky CTA y carrusel inferior de relacionados.
* **`ProductReviews`** ([features/products/product-reviews.tsx](file:///c:/Users/Usuario/Desktop/nezus-website-main/features/products/product-reviews.tsx)): Listado de opiniones enviadas por compradores.
* **`WriteReviewForm`** ([features/products/write-review-form.tsx](file:///c:/Users/Usuario/Desktop/nezus-website-main/features/products/write-review-form.tsx)): Formulario de envío de valoraciones y comentarios (protegido por inicio de sesión).

---

## Hooks
* **`useCart`**: Manipula inserciones de ítems al carrito.
* **`useAuth`**: Comprueba inicio de sesión del usuario antes de habilitar favoritos.
* **`useWishlist`**: Sincroniza productos en la lista de favoritos de Supabase.
* **`useToast`**: Lanza avisos temporales de guardado exitoso de favoritos.

---

## Providers
No aplica.

---

## Contextos
No aplica.

---

## Flujo de Datos
```
[GET /producto/[slug]]
          ↓ (Server)
[Supabase: select product donde slug = URL params]
          ↓
[Retorna JSON de producto] ➔ [Inyecta metadata y JSON-LD de tipo Product]
          ↓
[Renderiza HTML con ProductDetails]
          ↓ (Client - Interacción de fotos/cantidades)
[Actualiza state local activeImage y quantity]
          ↓ (Usuario clica Añadir a la bolsa)
[Bucle ejecuta addToCart() en CartContext] ➔ [Carrito actualiza estado local y localStorage]
          ↓
[Cajón de compra CartSheet se abre automáticamente en la UI]
```

---

## Base de Datos
* **`products`**: Tabla origen. Lee campos `name`, `price`, `compare_at_price`, `description`, `image_url`, `lifestyle_image_url`, `stock_quantity`, `in_stock`, `low_stock_threshold`, `image_position`.
* **`categories`**: Join relacional para exponer el nombre de la categoría en la barra de navegación (breadcrumb).

---

## Endpoints
Este módulo no dispone de API endpoints de Next.js específicos para renderizado de fichas (resuelto mediante Server-Side rendering directo contra la base de datos). Las consultas para guardar favoritos se canalizan vía JS SDK.

---

## Dependencias
* **Módulos de los que depende**: `lib/supabase/server` (consultas), `features/products/product-card` (para relacionados), `lib/cart-context` (inserción de bolsa), `lib/wishlist-context` (favoritos).
* **Módulos que dependen de él**: `/tienda` (redirige a la URL amigable del producto).

---

## UX
* **Galería**: Transición suave de fundido mediante Framer Motion al cambiar de foto mediante thumbnails.
* **Alertas**: Banner de advertencia de stock escaso (`F9F6F0` con borde beige dorado) si las existencias son iguales o inferiores al límite programado en base de datos.
* **Mobile Sticky CTA**: Barra flotante inferior de perfil delgado con miniatura de la joya, nombre, precio e interruptor de compra rápida directa, garantizando accesibilidad de compra en pantallas largas.

---

## Accesibilidad
* **Estado actual**: Parcial. Los botones de incrementar y decrementar cantidades utilizan elementos interactivos accesibles. Se requiere dotar de roles ARIA específicos y navegación por flechas de teclado al visor de fotos principal e imágenes miniatura.

---

## SEO
* **Impacto**: Óptimo. Carga dinámica de etiquetas `title`, `description` e imágenes de Open Graph en base a los datos reales de la joya. Inyección en el DOM de un esquema estructurado JSON-LD de tipo `Product` conteniendo nombre, descripción, SKU, moneda (PEN), precio, url e indicador semántico de disponibilidad (`InStock` / `OutOfStock`).

---

## Rendimiento
* **Optimización**: Revalidación incremental estática (ISR) configurada a 1 hora (`export const revalidate = 3600`) para mitigar el consumo de base de datos en tráfico constante.

---

## Seguridad
* Las consultas iniciales se ejecutan en entorno seguro de servidor (Server Component), previniendo fugas de claves de base de datos. Las validaciones de inicio de sesión protegen los formularios de envío de reseñas y favoritos.

---

## Limitaciones actuales
* El zoom táctil interactivo en imágenes de galería no está implementado para dispositivos móviles.
* La barra de WhatsApp usa un texto de enlace genérico sin adjuntar detalles de variaciones ni imágenes del producto.

---

## Riesgos
* Si el producto carece de imágenes válidas en la base de datos, el contenedor puede generar huecos de diseño si el placeholder no se carga correctamente.

---

## Oportunidades de mejora
* Incorporar lupa o zoom táctil interactivo en la galería de imágenes desktop.
* Configurar la redirección post-login automática al intentar escribir una reseña sin sesión activa.

---

## Archivos relacionados
* `app/producto/[slug]/page.tsx`
* `features/products/product-details.tsx`
* `features/products/product-reviews.tsx`
* `features/products/write-review-form.tsx`

---

## Dependencias técnicas
* `framer-motion` (transición de imágenes)
* `lucide-react` (iconos de interfaz)
* `@supabase/ssr` (base de datos)

---

## Resumen Ejecutivo
El detalle de producto de Nezus ofrece una interfaz limpia y fluida, optimizada con metadatos y esquemas estructurados de primer nivel para posicionamiento SEO. El uso de Sticky CTAs e indicadores de escasez de existencias maximiza la tasa de conversión en móviles. Sin embargo, persisten áreas de mejora de accesibilidad en los controles del visor de imágenes y la necesidad de optimizar el flujo de autenticación al registrar reseñas de producto.
