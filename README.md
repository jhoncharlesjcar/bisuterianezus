# 💎 Nezus Bisutería Artesanal Fina

> **Plataforma E-commerce de Lujo** construida con Next.js, React y Supabase.

---

## 🚀 Tecnologías Principales

- **Frontend**: Next.js (App Router), TypeScript, Tailwind CSS v4.
- **Backend/DB**: Supabase (PostgreSQL, Auth, Storage).
- **Animaciones**: Framer Motion (Experiencia Premium).
- **UI Components**: Radix UI + Lucide Icons.
- **Integración**: Checkout personalizado vía WhatsApp.

---

## 📂 Estructura del Proyecto

```bash
├── app/          # Rutas y Endpoints (App Router)
├── features/     # Módulos de Negocio (Cart, Products, Auth, Brand)
├── components/   # Reutilizables (UI, Layout)
├── lib/          # Configuración, Contextos, Constantes y Utils
└── public/       # Activos Estáticos y Fuentes
```

---

## 🛠️ Configuración de Desarrollo

1. **Instalar dependencias** (el proyecto usa pnpm):
   ```bash
   pnpm install
   ```
2. **Variables de entorno**: copia `.env.example` a `.env.local` y completa los valores. Cada variable está documentada ahí.
3. **Ejecutar en desarrollo**:
   ```bash
   pnpm dev
   ```
4. **Verificación antes de desplegar**:
   ```bash
   pnpm lint && pnpm test && pnpm build
   ```

---

## 🚀 Puesta en Producción (Vercel + Supabase)

1. **Base de datos**: ejecuta en el SQL Editor de Supabase, en orden, `supabase/schema.sql`, `supabase/studio_schema.sql`, `supabase/studio_scheduled_publishes.sql` y los archivos de `supabase/migrations/` por fecha (los dos últimos son `20260923_production_readiness.sql` y `20260924_product_seo_and_archive.sql`, ambos idempotentes; aplícalos **antes** de desplegar el código).
2. **Variables en Vercel**: todas las de `.env.example`. Son obligatorias `ORDER_TOKEN_SECRET`, `CRON_SECRET`, `SUPABASE_WEBHOOK_SECRET`, `IZYPAY_HMAC_KEY` y `NEXT_PUBLIC_BASE_URL` con el dominio real.
3. **Izypay Back Office**: registra la URL de notificación IPN `https://TU-DOMINIO/api/payments/izypay/ipn`.
4. **Cron**: `vercel.json` ejecuta `/api/cron/scheduled-publishes` una vez al día (00:00 UTC, límite del plan Hobby). Las publicaciones programadas del Studio se aplican en esa ventana.
5. **Primer administrador**: inserta tu `user_id` en `admin_roles` (ver `supabase/setup_admin.sql`). Después se gestionan desde Panel → Usuarios.

### Dónde se edita cada cosa (una sola fuente por dato)

| Qué | Dónde |
|---|---|
| Tema, header, hero, categorías destacadas, promociones, secciones (orden y visibilidad), animaciones, footer (diseño), SEO, analíticas, páginas dinámicas | **Experience Studio** (`/admin/studio`) |
| WhatsApp, email, dirección, redes sociales, barra de anuncios, popup, textos legales | **Panel → Configuración** (`/admin/config`) |
| Productos, pedidos, cupones, reseñas, usuarios, Lista VIP y auditoría | **Panel** (`/admin/*`) |

---

## ✅ Puesta en Producción (v1.9) — *2026-09-23*

Auditoría completa (informe en [`.blueprint/14-enterprise-audit/22-production-readiness-audit.md`](.blueprint/14-enterprise-audit/22-production-readiness-audit.md)):

- **Pagos Izypay operativos**: el retorno de pago acepta el formulario que envía la pasarela, valida la firma con la clave correcta (`kr-hash-key`) y redirige al cliente. Nuevo IPN `/api/payments/izypay/ipn`.
- **Privacidad de pedidos**: los pedidos de invitados solo se consultan con un token firmado (`lib/order-token.ts`).
- **Una sola fuente por dato** ([ADR 0005](.blueprint/adr/0005-single-source-of-truth-studio-vs-config.md)): hero, promociones, categorías y SEO en el Studio; contacto y redes en Configuración.
- **Studio**: "Secciones" y "Disposición" unificados con drag & drop; Video Commerce editable; se retiró "Medios"; publicaciones programadas funcionando vía cron; gestor de Páginas accesible.
- **Panel**: Usuarios sobre `admin_roles`, Auditoría real, Reseñas corregidas, nueva **Lista VIP** con exportación CSV, archivado de productos ([ADR 0006](.blueprint/adr/0006-product-archive-via-rls.md)) y SEO por producto guardado.
- **Rendimiento**: eliminado un bucle de ~3 peticiones/segundo por visitante con sesión.
- **Limpieza**: un solo sistema de notificaciones, endpoints de uso único y migraciones peligrosas eliminados, `middleware.ts` → `proxy.ts` (Next.js 16).

---

## ⚡ Izypay, Admin Hardening & Carrito Animado (v1.8) - *Últimas Actualizaciones*

Se ha integrado la pasarela de pagos, elevado la seguridad del panel a nivel Enterprise y refinado la experiencia del carrito:

### 1. 💳 Integración de Pasarela Izypay
- **Flujo Criptográfico Seguro**: Implementación de `/api/payments/izypay/session` (generación de Form Token) y `/api/payments/izypay/verify` (validación de firma HMAC-SHA256).
- **IPN Webhook**: Soporte nativo para Notificaciones Instantáneas de Pago, garantizando que el estado del pedido y el stock se actualicen incluso si el usuario cierra el navegador post-compra.

### 2. 🛡️ Hardening del Panel Administrativo (Nivel Enterprise)
- **Supabase Realtime en Pedidos**: La tabla de órdenes (`/admin/pedidos`) escucha eventos en tiempo real. Los pedidos nuevos aparecen al instante sin necesidad de recargar la página.
- **Bypass Seguro con Audit Logs**: Las mutaciones utilizan `createAdminClient` previa validación del rol de administrador (`admin_roles`) en `proxy.ts` y en cada endpoint. Todas las acciones sensibles (borrados, edición de precios) se registran vía `logAuditAction`.
- **Historial contable protegido**: `order_items` guarda nombre, imagen y precio del producto, así que borrar un producto no altera pedidos pasados. Desde v1.9, eliminar un producto lo **archiva** (`is_deleted`): desaparece de la tienda y conserva sus referencias en pedidos, videos y favoritos.

### 3. ✨ Experiencia Premium en Carrito ("Lujo Pausado")
- **Botón "Add to Cart" Animado**: Reemplazo del botón estándar por `<AnimatedAddToCartButton>`. Cuenta con una coreografía CSS exacta de 2.45s donde un destello dorado viaja físicamente hacia el icono del carrito en el Header, reforzando el *feedback* háptico-visual de la compra sin saturar la interfaz.

---

## ⚡ Nuevas Páginas Dedicadas, Fixes de Admin y Ajustes Vercel (v1.7)

## 🎭 GSAP Motion Design System (v1.6) - *Animaciones de Lujo*

Se implementó una coreografía de animaciones uniforme y optimizada basada enteramente en **GSAP** (GreenSock) para garantizar una experiencia de "Lujo Silencioso" y 60 FPS:
- **Reveal por Máscaras (Clip-path)**: Todas las imágenes de campaña y productos en la tienda se revelan simulando el efecto de "levantar un velo", eliminando los fade-ins desincronizados.
- **Stagger Editorial**: La cuadrícula de la tienda y filtros (`app/tienda`) carga con un ritmo secuencial delicado (`stagger: 0.05`) que guía el ojo del usuario de manera armónica.
- **Parallax Imperceptible**: Fondos y emblemas decorativos (como el Newsletter) incorporan un sutil parallax (5%-8%) al hacer scroll, añadiendo profundidad sin marear al usuario.
- **Performance GPU**: Todas las animaciones delegan el trabajo al hilo secundario de la GPU (opacity, clip-path), eliminando reflows y saltos bruscos (ej. eliminación del `y: 20` del carrusel de productos).
- **Consistencia Visual**: Eliminación de Framer Motion en componentes clave para unificar todo bajo la dirección de arte "Nezus Motion".

---

## 🎨 Rediseño Editorial y Fluidez Visual (v1.4) - *Mejoras Anteriores*

Se han implementado directrices de diseño UX/UI de nivel Senior para transformar el sitio en una experiencia visual continua, equilibrada y de alta costura:

### 1. Sistema Tipográfico Unificado (`NovareseStd`)
- **Implementación Global**: Configurado como la fuente tipográfica predeterminada (`font-sans` y `font-serif`) mediante la directiva `@theme` en Tailwind CSS v4.
- **Coherencia**: Todo el contenido base, descripciones y títulos del proyecto heredan la fuente elegante NovareseStd, eliminando inconsistencias tipográficas anteriores.

### 2. Transición de Logo Estilo Swarovski
- **Efecto Scroll**: El logotipo central gigante del Hero se desvanece y se desplaza suavemente hacia arriba (translate-Y) al hacer scroll sin sufrir deformaciones por escala.
- **Fusión en Header**: En sincronía con el desvanecimiento del logo central, el logotipo del menú de navegación de la esquina izquierda aparece limpiamente reemplazándolo.

### 3. Layout Continuo de Ancho Completo (Full-Bleed)
- **Nosotros & Promociones**: Los bloques "Nosotros" y la colección "Octagon" se expandieron al 100% del ancho de la pantalla (`w-full`), eliminando los márgenes laterales artificiales.
- **Alternancia Dinámica**: Se estructuraron en cuadrículas de 50/50 y se estandarizó una altura mínima de `600px`. Se programaron para alternar su orientación para enriquecer la lectura visual:
  - *Lookbook 3*: Texto (Izquierda) ➔ Imagen (Derecha)
  - *Promociones*: Imagen (Izquierda) ➔ Texto (Derecha)
- **Cero Huecos Blancos**: Los rellenos inferiores se redujeron a `pb-0`, eliminando cualquier franja blanca o separación brusca entre secciones contiguas.

### 4. Cuadrícula de Testimonios Ajustada
- **Distribución Multidispositivo**: Mostrando ahora exactamente **4 testimonios** simultáneos en computadoras de escritorio y **2 testimonios** en dispositivos móviles (en formato de cuadrícula lado a lado).
- **Legibilidad Mobile**: Adaptación especial de paddings, tamaños de avatares y jerarquía de texto para evitar desbordamientos y mantener un diseño impecable en pantallas pequeñas.

### 5. Compresión y Micro-ajustes de Espacios
- **Cabecera**: Reducción del 50% en las alturas del Header y en la separación de enlaces y botones para una barra de navegación más minimalista.
- **Banner del Club**: Reducción del 10% en el alto del banner rosa de suscripción, con un desplazamiento del 10% hacia la izquierda en su emblema octogonal decorativo.

---

## 🛍️ Sistema de Checkout y E-commerce Optimizado (v1.5) - *Nuevas Funcionalidades*

Se ha implementado el flujo de conversión final y optimizaciones críticas de rendimiento, SEO y modularidad visual:

### 1. Flujo Completo de Checkout & Pedidos
- **Creación de Órdenes**: Endpoint `POST /api/orders` para procesar pedidos en base de datos generando un formato personalizado de ticket `NZ-YYYYMMDD-XXXX`.
- **Formulario de Pago y Envío**: Nueva vista interactiva en `/checkout` que consolida el carrito, calcula los totales dinámicamente y recopila los datos del cliente.
- **Confirmación con Enlace WhatsApp**: Vista `/pedido-confirmado` que carga de forma segura los datos de la orden (soporta invitados mediante bypass de auth por UUID/Número de Orden) y crea un enlace de redirección a WhatsApp con formato estético premium detallando el pedido y datos de entrega.

### 2. Rendimiento y DX (Developer Experience)
- **Descomposición del Header**: El archivo monolítico `header.tsx` se dividió extrayendo el cintillo animado de anuncios a `top-ticker.tsx` y el menú dinámico de categorías a `mega-menu.tsx`.
- **Memoización de Supabase Clients**: Envoltura de `createClient()` usando `useMemo` dentro de `auth-context.tsx` y `wishlist-context.tsx` para evitar regeneraciones del cliente en el ciclo de vida del frontend.

### 3. Sincronización del Schema DB (`supabase/schema.sql`)
- **Alineación con TypeScript**: Incorporación de la columna `short_description TEXT` a la tabla `products` y cambio de nombre de la tabla de favoritos a `wishlists` (plural).

### 4. Indexación y SEO Avanzado
- **Robots.txt**: Archivo dinámico `/robots.txt` para controlar el rastreo de bots (excluyendo `/admin` y `/perfil`).
- **Structured Data JSON-LD**: Bloques de datos estructurados de tipo `Organization` en la página de inicio y `Product` / `Offer` en el detalle del producto para rich snippets de Google.

### 5. Ajustes Visuales de la Tienda
- **Estética Editorial**: Peso tipográfico del Hero Carousel reducido a `font-light` para la esencia Swarovski.
- **Botones de Filtro/Orden**: Aumentados un **30%** en tamaño de texto/iconos y un **20%** en ancho horizontal (`px-8` / `px-10`).
- **Reducción de Espacios**: Eliminación del espacio divisorio e intermedio entre la barra de filtros y la cuadrícula.
- **Espacio Lateral Móvil**: Ajuste a `px-1` en el contenedor para posicionar las tarjetas de productos más pegadas a los bordes de la pantalla.
- **Eliminación de Efecto Hover**: Se removió la animación que levantaba las tarjetas en el eje Y al pasar el cursor.

---

## 🏛️ Nueva Arquitectura de Catálogo (v1.3)

Se ha separado la estructura de taxonomía estricta de las campañas de marketing para mejorar el filtrado:
- **Categorías Principales**: Clasificación física estricta (`Aretes`, `Collares`, `Pulseras`, `Carteras`).
- **Colecciones Especiales**: Agrupaciones comerciales promocionales (ej. `Edición Limitada`, `Geometría del Lujo`).
- **Migración de Datos**: Se actualizó la base de datos para que todos los productos respeten su Categoría Principal independientemente de la Colección a la que pertenezcan, resolviendo el problema de exclusión mutua en los filtros.
- **Navegación**: Menús y barra lateral de filtros (Store UI) actualizados para mostrar ambas taxonomías de forma paralela.

---

## 💎 Nezus Experience Studio (v2.1) — *Sistema de Gestión Empresarial*

Nezus Experience Studio ha evolucionado hacia un **Headless CMS & Experience Management System (EMS)** completo. Permite administrar visualmente el 100% de la interfaz de usuario, temas, páginas, marketing y scripts del storefront sin modificar código:

### 1. Secciones: Orden, Visibilidad y Propiedades (Drag & Drop)
- **Orden de Secciones**: Permite reordenar la estructura de la página arrastrando y soltando las secciones (Hero, Colecciones, Nosotros, Testimonios, etc.).
- **Mapeo de Datos Híbrido**: Utiliza un patrón de **Slots** en React que mantiene el renderizado SSR para SEO de los componentes pesados, mientras el Studio reordena los bloques en el cliente.
- **Márgenes y Fondos**: Configura la visibilidad (mostrar/ocultar), rellenos superiores/inferiores y fondos de cada sección de forma independiente.

### 2. Header, Hero & Marketing Builders
- **Header Personalizado**: Administra la altura del menú, la activación de la barra fija (*Sticky*), el nivel de desenfoque del efecto de cristal (*Glassmorphism*) y la visibilidad de iconos.
- **Hero Slider Dinámico**: Administrador completo de slides. Soporta carga de videos MP4 de alta gama de Cloudinary o imágenes, configuración de títulos fluidos, opacidad del overlay negro y botones de acción.
- **Módulo de Promociones (Fase 8)**: Controla el banner promocional "Octagon", textos de campaña y el contador regresivo comercial sin necesidad de tocar código.

### 3. SEO Studio Enterprise (Fase 9)
- **Score SEO en Tiempo Real**: Auditoría interactiva que califica la configuración SEO sobre 100 puntos basándose en buenas prácticas.
- **Open Graph Preview**: Previsualizador exacto de cómo se verá la tienda compartida en WhatsApp, Facebook y Twitter.
- **JSON-LD Integrado**: Inyección automática de esquemas *Organization* y *Product* para indexación semántica en Google.

### 4. Gestión de Páginas Dinámicas (Fase 6)
- **Router Dinámico Catch-all (`/[slug]`)**: Permite la generación de infinitas landings y campañas públicas integradas orgánicamente a la tienda.
- **Wizard de Plantillas Estrictas**: Crea páginas nuevas utilizando 4 plantillas aprobadas por el Design System (Colección, Campaña, Editorial, Informativa), garantizando que editores de contenido no rompan la estética visual de la marca.

### 5. Arquitectura, Historial & Publicación Programada
- **Historial & Rollback (Fase 10)**: Registro de versiones (snapshots) con capacidad de restaurar y volver a cualquier estado de diseño publicado anteriormente con un solo clic.
- **Publicaciones Programadas**: Cola de lanzamientos automáticos para activar cambios de diseño en una fecha y hora futura de forma autónoma.
- **Prevención de Errores (Fase 12)**: Implementación de Error Boundaries, validación de orígenes `postMessage` cruzados, control estricto de loops de re-render (memory leaks solucionados), y optimización total de Zustand State.

---

## ✒️ Autoría
Diseñado y Desarrollado por **Jcar Labs** para Nezus.
