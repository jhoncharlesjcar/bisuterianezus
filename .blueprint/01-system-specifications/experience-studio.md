# Experience Studio

## Estado
Parcial / Implementado (El panel visual de reordenamiento de secciones por slots y selección de presets de tema está operativo; el publicador programado y el router dinámico catch-all tienen integraciones básicas, pero carecen de asistentes visuales completos en la interfaz de usuario).

---

## Objetivo
Resolver la dependencia del equipo de marketing y diseño respecto al equipo de desarrollo para modificar la estructura visual, colores, banners promocionales y tipografías de la página de inicio. Existe para proveer un sistema de gestión visual de la experiencia (EMS) en tiempo real y sin necesidad de escribir código ni realizar despliegues de infraestructura.

---

## Descripción General
Nezus Experience Studio funciona como un constructor visual acoplado. Permite arrastrar y ordenar las secciones del storefront, modificar sus espaciados superiores e inferiores (paddings) de forma numérica, alterar sus fondos (backgrounds), y personalizar los banners de diapositivas y textos promocionales. Las ediciones se realizan sobre un lienzo interactivo que simula visualizaciones en móvil, tableta o escritorio, operando bajo un entorno de borradores seguros antes de su publicación definitiva.

---

## Usuarios
* **Administrador**: Modifica la disposición visual, edita textos e imágenes y publica los cambios de diseño.
* **Cliente**: Consume de forma pasiva la interfaz final optimizada y veloz generada por el CMS.
* **Sistema (Storefront)**: Procesa los bloques de base de datos y renderiza la secuencia de componentes correspondiente de forma estática o dinámica.

---

## Casos de Uso
* **Reordenar Secciones de la Home**: Cambiar la prioridad de carga de bloques (ej. colocar testimonios encima del catálogo).
* **Ocultar/Mostrar Secciones**: Desactivar componentes (ej. desactivar banner de promociones fuera de campaña).
* **Personalizar Espaciados de Sección**: Ajustar paddings superiores e inferiores numéricamente en la interfaz de diseño.
* **Seleccionar Preset de Tema**: Aplicar combinaciones de color y tipografía (Luxury Black, Rose Gold, Minimal).
* **Editar Diapositivas de Hero**: Configurar videos o imágenes, textos principales, overlay negro y enlaces de botones.
* **Modificar SEO del Sitio**: Definir metadatos globales (título, descripción, preview OG).
* **Ver Previsualizaciones Responsive**: Alternar tamaños del lienzo de previsualización (móvil, tableta, escritorio).
* **Administrar Borradores y Deshacer Cambios**: Usar pila de historial para deshacer/rehacer ediciones y restaurar borradores.

---

## Flujo Funcional
1. El Administrador inicia sesión e ingresa a `/admin/studio`.
2. Se monta el componente `StudioCanvas` y carga en su interior un `<iframe>` apuntando a `/?studio_preview=true`.
3. El iframe del storefront se carga y detecta el query parameter `studio_preview`, montando el `StudioPreviewProvider`.
4. El storefront notifica a la ventana contenedora enviando un evento de mensaje: `{ type: 'NEZUS_PREVIEW_READY' }`.
5. El canvas del Studio recibe el evento de confirmación, marca la carga como completada (`iframeLoading: false`) y envía de vuelta la configuración activa del editor (`config`).
6. El Administrador edita parámetros en el sidebar lateral de control ➔ el Zustand store actualiza su estado.
7. Al ocurrir un cambio en Zustand, se despacha un evento postMessage `{ type: 'NEZUS_STUDIO_UPDATE', config }` hacia el iframe, aplicando un límite de velocidad (throttle de 32ms) para evitar bloqueos visuales.
8. El storefront recibe la actualización, inyecta las variables HSL de tema en el bloque de estilos del head y reordena los componentes dinámicamente mediante el mapeo de slots en `StorefrontLayoutWrapper`.
9. El Administrador hace clic en "Publicar" ➔ se ejecuta la acción del servidor `publishConfig()`, la cual valida la entrada, crea un registro de versión histórica en `studio_versions`, guarda el borrador final en `studio_config` e invalida la caché estática de Next.js mediante `revalidatePath`.

---

## Componentes
* **`StudioCanvas`** ([features/studio/components/shell/studio-canvas.tsx](file:///c:/Users/Usuario/Desktop/nezus-website-main/features/studio/components/shell/studio-canvas.tsx)): Responsable de montar el lienzo del iframe, aplicar el escalado porcentual (zoom CSS transform) para visualización responsive y capturar/despachar eventos de sincronía postMessage.
* **`StudioSidebar`** ([features/studio/components/shell/studio-sidebar.tsx](file:///c:/Users/Usuario/Desktop/nezus-website-main/features/studio/components/shell/studio-sidebar.tsx)): Renders de menús de navegación lateral y selección de módulos de configuración.
* **`StudioTopbar`** ([features/studio/components/shell/studio-topbar.tsx](file:///c:/Users/Usuario/Desktop/nezus-website-main/features/studio/components/shell/studio-topbar.tsx)): Barra superior de herramientas. Gestiona la pila de historial (deshacer/rehacer), botones de guardado/publicación, fecha de programación y selección de viewport.
* **`StorefrontLayoutWrapper`** ([components/layout/storefront-sections.tsx](file:///c:/Users/Usuario/Desktop/nezus-website-main/components/layout/storefront-sections.tsx)): Recibe los componentes Server-Side renderizados como slots y altera su ordenación y espaciado de forma client-side a partir de la configuración inyectada por el CMS.

---

## Hooks
* **`useStudioStore`** ([features/studio/store/studio-store.ts](file:///c:/Users/Usuario/Desktop/nezus-website-main/features/studio/store/studio-store.ts)): Suscripción al almacenamiento global del editor. Controla variables de UI (viewport, módulo activo, selección de sección) y operaciones de config/historial.
* **`useStudioConfig`** ([features/studio/components/shell/studio-preview-provider.tsx](file:///c:/Users/Usuario/Desktop/nezus-website-main/features/studio/components/shell/studio-preview-provider.tsx)): Acceso al contexto del previsualizador para validar si la página se está ejecutando dentro de un iframe del editor.

---

## Providers
* **`StudioPreviewProvider`**: Encapsula el storefront público. Inicializa el escucha de eventos de mensaje (`NEZUS_STUDIO_UPDATE`), actualiza los estados locales e inyecta dinámicamente el stylesheet generado en tiempo real.

---

## Contextos
* **`StudioPreviewContext`** (Declarado en `studio-preview-provider.tsx`): Almacena la configuración activa (`config`) y el flag de previsualización (`isPreview`).

---

## Flujo de Datos
```
[Administrador Edita en Sidebar]
        ↓
[Zustand Store actualiza 'config']
        ↓ (useEffect - useStudioStore.subscribe)
[Throttled postMessage (32ms)]
        ↓
[Iframe (StudioPreviewProvider) escucha 'NEZUS_STUDIO_UPDATE']
        ↓
[Regenera CSS Variables en Head] ➔ [React reordena slots en StorefrontLayoutWrapper]
        ↓ (Administrador clica Publicar)
[Server Action: publishConfig(config)]
        ↓ (Sanitiza XSS & Inserta registros)
[Supabase: studio_versions / studio_config]
        ↓ (revalidatePath)
[Next.js revalida '/' y '/tienda'] ➔ [Nuevos clientes reciben HTML estático actualizado]
```

---

## Base de Datos
* **`studio_config`**: Almacena el bloque JSON publicado por clave (theme, header, hero, sections, seo, footer, analytics).
* **`studio_drafts`**: Almacena borradores intermedios por clave y usuario administrador creador.
* **`studio_versions`**: Tabla de histórico. Guarda un snapshot del archivo de configuración completo.
* **`studio_themes`**: Tabla de presets de temas (Luxury Black, Rose Gold, Minimal).
* **`studio_scheduled_publishes`**: Almacena la cola de cambios de diseño agendados en fechas futuras.

---

## Endpoints
Este módulo no consume controladores API de Next.js. Las operaciones de persistencia se ejecutan mediante Server Actions:
* **`publishConfig(config: StudioConfig)`**: Publica la configuración, guarda el historial de versiones e invalida la caché.
* **`getPublishedConfig()`**: Recupera la configuración activa unificada fusionando valores persistidos con fallbacks de fábrica.
* **`resetConfigToDefaults()`**: Restablece los borradores y configuraciones activas a valores por defecto.

---

## Dependencias
* **Módulos de los que depende**: `lib/supabase` (conexión), `lib/auth-context` (identidad de administrador), componentes del storefront (`Hero`, `CategoryGrid`, etc.).
* **Módulos que dependen de él**: `RootLayout` y dynamic pages (`/[slug]`), que leen la configuración del tema y secciones para renderizar la página.

---

## UX
* **Responsive**: Interfaz adaptable con simuladores para dimensiones exactas (escritorio, tableta, móvil).
* **Lienzo de Diseño**: Soporta un interruptor de "Interacción" (`interactive: true/false`). Si está desactivado (modo diseño), los clicks sobre enlaces dentro del iframe son bloqueados para permitir seleccionar las secciones sin navegar accidentalmente a otras páginas.
* **Estados Visuales**: Loading Skeletons con efectos de desvanecimiento dorado al sincronizar el iframe. Avisos "Dirty State" que marcan si existen cambios sin guardar.

---

## Accesibilidad
* **Estado actual**: Deficiente en el panel del Studio. Los botones de zoom, viewports y la lista de capas no poseen etiquetas ARIA (`aria-label`, `aria-describedby`) ni soporte robusto para navegación enteramente por teclado.

---

## SEO
* **Impacto**: El Studio inyecta los valores SEO de `config.seo` (siteName, siteDescription, defaultOgImage, twitterHandle) directamente en el `generateMetadata` del layout raíz, permitiendo a editores controlar el rastreo y posicionamiento en buscadores sin intervención técnica.

---

## Rendimiento
* **Optimización**: Se aplica una técnica de limitación de frecuencia (throttling de 32ms) para el envío de configuraciones pesadas vía postMessage, reduciendo la carga de CPU y la degradación visual en el repintado del iframe.

---

## Seguridad
* **Autenticación**: Las acciones del servidor comprueban que el usuario posea una sesión válida antes de persistir datos.
* **Autorización**: El middleware restringe el acceso de `/admin/studio` a cuentas de administrador. Sin embargo, las políticas RLS en la tabla `studio_scheduled_publishes` están mal configuradas y exponen los lanzamientos a cualquier usuario registrado.
* **Sanitización**: `publishConfig` ejecuta la función `sanitizeObject` recursivamente antes de persistir, evitando vulnerabilidades de Stored XSS en variables de metadatos o banners.

---

## Limitaciones actuales
* El reordenamiento se hace con drag & drop en la lista del módulo **Secciones** del panel lateral, no arrastrando directamente sobre el canvas.
* Las publicaciones programadas se aplican cuando corre el cron de Vercel (una vez al día a las 00:00 UTC en el plan Hobby), no al minuto exacto.
* No cuenta con un creador visual libre de formularios ni secciones personalizadas (limitado a secciones estandarizadas y pre-codificadas).

---

## Riesgos
* Modificaciones simultáneas por múltiples administradores pueden causar colisiones de sobreescritura, ya que no existe un sistema de bloqueo de co-edición en tiempo real.

---

## Oportunidades de mejora
* Agregar soporte para bloquear y desbloquear secciones en edición simultánea de usuarios.
* Mover el asistente de creación de páginas dinámicas a un panel modular visual integrado.

---

## Archivos relacionados
* `features/studio/actions/config.actions.ts`
* `features/studio/actions/draft.actions.ts`
* `features/studio/actions/publish.actions.ts`
* `features/studio/store/studio-store.ts`
* `features/studio/components/shell/studio-canvas.tsx`
* `features/studio/components/shell/studio-sidebar.tsx`
* `features/studio/components/shell/studio-preview-provider.tsx`
* `components/layout/storefront-sections.tsx`

---

## Dependencias técnicas
* `zustand` (State Management)
* `lucide-react` (iconos)
* `@supabase/ssr` (SDK cliente-servidor)
* `gsap` (ScrollTrigger / transiciones)

---

## Resumen Ejecutivo
Nezus Experience Studio es un motor CMS visual e interactivo robusto que resuelve con éxito el reordenamiento y personalización dinámica del storefront de e-commerce mediante una arquitectura de slots desacoplada. Integra un editor responsive y un previsualizador iframe bidireccional. Sin embargo, requiere resolver vulnerabilidades de RLS en sus tablas asociadas y corregir la navegación por teclado (accesibilidad) para alcanzar calidad Enterprise.

## Actualización 2026-09-23 — Módulos y fuente única de datos

**Módulos del panel lateral (13):** Tema, Header, Hero, Categorías, Promociones, Video Commerce, Secciones (orden por drag & drop + visibilidad + propiedades, antes dividido en "Secciones" y "Disposición"), Animaciones, Footer, Analíticas, SEO, Publicar e Historial. El botón **Páginas** de la barra superior abre el gestor de páginas dinámicas (`/admin/studio/pages`).

**Retirados:** "Disposición" (fusionado en Secciones) y "Medios" (solo mostraba "Próximamente").

**Fuente única por dato:**

| Dato | Se edita en | Notas |
|---|---|---|
| Slides del Hero | Studio → Hero | La tabla `home_banners` ya no se lee. |
| Tarjetas de promociones | Studio → Promociones | `home_promotions` y `lib/promotions-cms.json` eliminados. |
| Categorías destacadas | Studio → Categorías (`studio_config.categories.featuredIds`) | Se eliminó el `PUT /api/admin/categories` que escribía `categories.is_featured`. |
| SEO global (título, descripción, OG) | Studio → SEO | Se retiró el SEO duplicado de Panel → Configuración. |
| WhatsApp, email, dirección, redes | Panel → Configuración (`site_config`) | Se retiraron los campos de contacto del Footer del Studio. |

**Seguridad:** todas las server actions que escriben (`publishConfig`, `resetConfigToDefaults`, `saveDraft`, `schedulePublish`, `cancelScheduledPublish`, páginas, presets y versiones) verifican `requireAdmin` además de las políticas RLS. Los slugs de páginas dinámicas se validan contra las rutas existentes de la tienda.

**Normalización:** `withAllSections` (en `features/studio/lib/config-defaults.ts`) agrega al leer la configuración las secciones que falten en configuraciones antiguas (por ejemplo, Video Commerce), para que se puedan editar en el Studio.
