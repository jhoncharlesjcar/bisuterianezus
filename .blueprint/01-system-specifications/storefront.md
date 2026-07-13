# Storefront

## Estado
Implementado / Operativo (La landing page principal se compila de forma estática con estrategias de revalidación temporal ISR e integra de forma óptima el reordenamiento dinámico de secciones por slots).

---

## Objetivo
Servir como la carta de presentación visual e identitaria de la marca Nezus en la web, capturando el interés de los usuarios para introducirlos en el embudo de conversión del catálogo y facilitando la visualización inmediata de promociones activas.

---

## Descripción General
El Storefront es la página de inicio principal (`/`). Expone la estética visual de "Lujo Artesanal" a través de secciones clave: carrusel hero de alta costura, grilla de taxonomías de productos, catálogo destacado de compras rápidas, testimonios editoriales de clientes y un bloque final de contacto con formulario de newsletter. Se adapta dinámicamente al diseño definido en Experience Studio.

---

## Usuarios
* **Cliente**: Navega por las secciones, interactúa con carruseles y se redirige a productos.
* **Administrador**: Modifica la disposición y contenido de las secciones a través del CMS.
* **Sistema (Next.js)**: Pre-compila el HTML del storefront e invalida su caché de forma incremental.

---

## Casos de Uso
* **Visualizar Identidad de Marca**: Acceder a la página principal y explorar la filosofía artesanal de Nezus.
* **Explorar Colecciones Destacadas**: Redirigirse a la tienda filtrando por categorías desde la grilla de accesos directos.
* **Comprar desde Carrusel Destacado**: Agregar productos a la bolsa directamente desde las tarjetas de producto de la página de inicio.
* **Ver Comentarios y Testimonios**: Leer experiencias de clientes peruanos en el carrusel de valoraciones.
* **Suscribirse al Newsletter**: Introducir datos en el bloque final de contacto para recibir promociones.

---

## Flujo Funcional
1. Un usuario ingresa al dominio principal `/`.
2. El servidor de Next.js procesa la ruta `app/page.tsx` ejecutando un prerenderizado con revalidación de 1 hora (`export const revalidate = 3600`).
3. Se obtienen los datos de configuración activa del CMS en `getPublishedConfig()`.
4. El layout raíz inyecta las tipografías locales `NovareseStd` y genera las variables de color CSS correspondientes.
5. `app/page.tsx` pasa los componentes de secciones (`Hero`, `CategoryGrid`, `FeaturedProducts`, `About`, `Lookbook`, `OctagonCollection`, `Testimonials`, `Contact`) como props (slots) al componente `StorefrontLayoutWrapper`.
6. En el navegador, `StorefrontLayoutWrapper` filtra las secciones inactivas, las ordena según la configuración guardada y les aplica fondos y espaciados correspondientes.
7. Los scripts de animación de GSAP se registran e inician la coreografía de entrada vertical de títulos (`AnimatedTitle`) y carruseles a medida que el usuario realiza scroll.
8. La interacción en carruseles (Autoplay) y Quick Buy añade elementos al contexto del carrito.

---

## Componentes
* **`Header`** ([components/layout/header.tsx](file:///c:/Users/Usuario/Desktop/nezus-website-main/components/layout/header.tsx)): Barra de navegación superior con comportamiento sticky translúcido y megamenú de categorías físicas.
* **`StorefrontLayoutWrapper`** ([components/layout/storefront-sections.tsx](file:///c:/Users/Usuario/Desktop/nezus-website-main/components/layout/storefront-sections.tsx)): Renderizador ordenado de slots de componentes.
* **`Footer`** ([components/layout/footer.tsx](file:///c:/Users/Usuario/Desktop/nezus-website-main/components/layout/footer.tsx)): Pie de página editorial con listas de políticas, datos de contacto y copyright de marca.
* **`CookieBanner`** ([components/layout/cookie-banner.tsx](file:///c:/Users/Usuario/Desktop/nezus-website-main/components/layout/cookie-banner.tsx)): Aviso de cookies de navegación que se acopla en el borde inferior.

---

## Hooks
* **`useStudioConfig`**: Suministra la configuración de diseño para la organización de slots.
* **`useGSAP`**: Ejecuta las animaciones de aparición del carrusel destacado.

---

## Providers
* **`StudioPreviewProvider`**: Envuelve la página y expone la configuración global.
* **`ThemeProvider`**: Controla clases oscuras de tema visual.
* **`Providers`**: Inyecta contextos de Auth, Cart y Wishlist al storefront.

---

## Contextos
* **`StudioPreviewContext`**: Provee el estado visual compilado.

---

## Flujo de Datos
```
[Petición GET /]
       ↓ (Server)
[getPublishedConfig() recupera layout] ➔ [Server ejecuta layouts y compila page.tsx]
       ↓
[HTML devuelto con slots inyectados en StorefrontLayoutWrapper]
       ↓ (Client)
[Wrapper ordena los slots en el DOM según la configuración]
       ↓
[GSAP inicia ScrollTrigger e interactividad lista para el usuario]
```

---

## Base de Datos
* **`studio_config`**: Tabla origen que define el ordenamiento, padding y visibilidad de las secciones de la Home.

---

## Endpoints
Este módulo no posee controladores API específicos. Los datos de productos expuestos en la grilla y carruseles son cargados mediante queries de base de datos directas en Server Components.

---

## Dependencias
* **Módulos de los que depende**: `components/layout/`, `features/brand/`, `features/products/`, `features/studio/actions`.
* **Módulos que dependen de él**: Ninguno (es el punto de entrada raíz del sistema).

---

## UX
* **Visuales**: Bloques de ancho completo (full-bleed) que eliminan divisiones visuales duras. Transición fluida de logotipo en cabecera.
* **Interacciones**: Carrusel con autoplay pausable al posar el cursor, hovers discretos de micro-zoom en fotos de campaña y enlaces con líneas inferiores animadas.
* **Responsividad**: Grilla de testimonios adaptada (4 en desktop, 2 en móviles) y reajuste de márgenes laterales a `px-1` en pantallas pequeñas para aprovechar el espacio.

---

## Accesibilidad
* **Estado actual**: Aceptable. Utiliza HTML5 semántico (`<main>`, `<header>`, `<nav>`, `<footer>`). Los enlaces principales tienen etiquetas claras. Se requiere mejorar descripciones alternativas (`alt`) de imágenes secundarias de campaña.

---

## SEO
* **Impacto**: Alto. Inyección directa de marcado estructurado JSON-LD de tipo `Organization` en la página de inicio detallando el logo, canales sociales y hotline de soporte telefónico peruano.

---

## Rendimiento
* **Optimización**: Estrategia ISR de 1 hora que mantiene la carga instantánea sin penalizaciones por consultas repetidas a la base de datos. Optimización automática de imágenes Cloudinary en las grillas expuestas.

---

## Seguridad
* **Cabeceras de Seguridad**: Encriptación estricta HSTS, Same-Origin en frames para prevenir Clickjacking y políticas CSP estrictas que bloquean scripts externos no aprobados.

---

## Limitaciones actuales
* La consulta de despachos programados en el layout raíz afecta el TTFB del storefront en cargas no cacheadas.
* No existe un sistema de fallback con skeletons de esqueleto si falla el renderizador del layout.

---

## Riesgos
* Alta concurrencia sobre páginas no cacheadas puede saturar las conexiones de base de datos debido a las consultas síncronas en `layout.tsx`.

---

## Oportunidades de mejora
* Desacoplar el publicador programado a llamadas de webhook.
* Implementar skeletons dorados para mejorar el tiempo de carga percibido.

---

## Archivos relacionados
* `app/page.tsx`
* `app/layout.tsx`
* `components/layout/storefront-sections.tsx`
* `components/layout/header.tsx`
* `components/layout/footer.tsx`

---

## Dependencias técnicas
* `@vercel/analytics` (métrica de visitas)
* `next-themes` (control de luz/oscuridad)
* `framer-motion` (animaciones de layouts secundarios)

---

## Resumen Ejecutivo
El Storefront de Nezus combina con éxito una maquetación de alto nivel estético de ancho completo con rendimiento óptimo basado en pre-renderizado estático e hidratación selectiva por slots. El uso de variables HSL dinámicas y la integración estructurada de datos de Organización garantizan coherencia visual y un buen posicionamiento SEO, aunque requiere desacoplar tareas del servidor en el layout para asegurar escalabilidad ante picos de tráfico.
