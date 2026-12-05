# Auditoría integral — Storefront UX/UI + CMS (Admin y Experience Studio)

**Proyecto:** Nezus Bisutería · rama `fix/production-readiness` (commit `1d71dfa`)
**Fecha:** 2026-12-02
**Óptica:** equipo de auditoría de e-commerce de lujo (referencias: Swarovski, Jacob & Co, Cartier) para el storefront; equipo de producto CMS estilo Shopify / WooCommerce para el panel y el Studio.

**Método:** revisión de código completa de storefront, admin, Studio, API y migraciones; prueba en vivo en `localhost` (escritorio y móvil 375 px); verificación de solo lectura del esquema en el panel de Supabase de producción (tablas `coupons`, `products`, triggers, integraciones).
**Verificación en vivo:** admin y Experience Studio revisados con sesión de administrador en `localhost` contra la base de producción (ver sección 5). No se creó, editó ni eliminó ningún dato. El dominio `nezusbisuteria.com` no respondió desde el navegador.

---

## 1. Veredicto

La base técnica es sólida (precios y cupones recalculados en servidor, RLS para productos archivados, rate limiting, CSP, auditoría de acciones). **Pero no está lista para un estándar de lujo ni para operar sin fricción**: hay 4 fallos que hoy rompen funciones de negocio en producción, el módulo de Tema del Studio no hace nada, y la experiencia de compra pierde carritos y datos.

| Área | Nota | Comentario corto |
|---|---|---|
| Identidad visual / dirección de arte | 6/10 | Tipografía y paleta correctas; fotografía de producto inconsistente y hero sin recorte móvil |
| Navegación y descubrimiento | 5/10 | Buscador con bug de cierre, filtros no compartibles, categorías hardcodeadas |
| Ficha de producto (PDP) | 5/10 | Sin galería real, sin zoom, sin feedback al añadir, faltan datos de pieza |
| Carrito y checkout | 4/10 | Se pierde el carrito al cerrar el pago; formulario sin autocompletar ni etiquetas |
| Accesibilidad (WCAG 2.2 AA) | 4/10 | Botones sin nombre, campos sin label, modales sin foco, carrusel sin pausa |
| Rendimiento / SEO técnico | 5/10 | Todo el sitio es dinámico; HTML llega invisible (`opacity:0`) |
| CMS — Catálogo y pedidos | 4/10 | Cupones rotos, inventario que no se libera, modal que pierde datos |
| CMS — Experience Studio | 4/10 | Tema sin efecto, sin autoguardado real, programación imprecisa |
| Cumplimiento legal (Perú) | 3/10 | Sin Libro de Reclamaciones; banner de cookies decorativo |

---

## 2. Hallazgos críticos (P0) — corregir antes de vender

| # | Hallazgo | Evidencia | Impacto |
|---|---|---|---|
| P0-1 | **Crear cupones desde el admin falla siempre.** El panel y la API envían `discount_type`, `discount_value`, `max_uses`, `is_active`; la tabla real tiene `type`, `amount`, `usage_limit`, `active`. | [app/api/admin/coupons/route.ts:52-68](../../app/api/admin/coupons/route.ts) vs. checkout que lee `coupon.type/amount` en [app/api/coupons/validate/route.ts:77-83](../../app/api/coupons/validate/route.ts). **Verificado en Supabase:** la tabla `coupons` tiene 16 columnas con los nombres del esquema y **0 filas**. | El módulo de Cupones del CMS es inutilizable; marketing no puede lanzar promociones. |
| P0-2 | **El stock se descuenta al crear el pedido y nunca se devuelve.** El único trigger activo es `decrement_stock` en `order_items`. La migración de reserva de 30 min usa una columna `stock` que no existe (es `stock_quantity`), su trigger no está instalado y no hay cron (`pg_cron` no instalado). Cancelar un pedido en el admin tampoco repone stock. | [supabase/migrations/20260827_stock_reservation_system.sql:26](../../supabase/migrations/20260827_stock_reservation_system.sql); triggers verificados en Supabase. | Cada pedido abandonado (pago Izypay cerrado, WhatsApp no concretado) deja piezas como "Agotado" para siempre. En piezas de 1–3 unidades esto destruye ventas. |
| P0-3 | **Cerrar el modal de pago Izypay vacía el carrito** y redirige a la tienda. | [app/checkout/page.tsx:470-475](../../app/checkout/page.tsx) | El cliente que cierra por error o tras un rechazo de tarjeta pierde todo; además deja un pedido pendiente que bloquea stock (ver P0-2). |
| P0-4 | **El modal de producto del admin se cierra aunque el guardado falle**, perdiendo todo lo escrito. `handleSave` captura el error y no lo relanza; el modal llama `onClose()` igual. | [app/admin/productos/page.tsx:49-69](../../app/admin/productos/page.tsx) + [components/admin/product-modal.tsx:103-123](../../components/admin/product-modal.tsx) | Un nombre duplicado o un error de validación borra 10 minutos de carga de producto. |
| P0-5 | **No existe Libro de Reclamaciones virtual** ni aceptación de Términos en el checkout. | Búsqueda en todo `app/`, `components/`, `features/`: sin resultados. | Obligatorio para comercio electrónico en Perú (Código de Protección y Defensa del Consumidor, Ley 29571, y su reglamento). Riesgo de multa INDECOPI. |
| P0-6 | **El banner de cookies no controla nada.** GA, GTM, Facebook y TikTok se cargan aunque el usuario pulse "Rechazar"; además el banner solo aparece en el home y en páginas del Studio. | [components/layout/analytics-scripts.tsx:13](../../components/layout/analytics-scripts.tsx) no lee `cookie-consent`; banner montado solo en [app/page.tsx](../../app/page.tsx) y [app/[slug]/page.tsx](../../app/[slug]/page.tsx). | Consentimiento engañoso (Ley 29733 de Protección de Datos; GDPR para visitantes UE). |

---

## 3. Storefront — auditoría UX/UI con estándar de lujo

### 3.1 Dirección de arte y marca
- **Fotografía de producto inconsistente.** Las fichas muestran piezas sobre soportes acrílicos con fondos oscuros y reflejos (p. ej. *Aretes Flor Multicolor*). Swarovski y Jacob & Co usan packshots sobre fondo neutro uniforme + 1–2 imágenes de uso. Es la mejora de percepción de lujo con mejor relación coste/impacto.
- **Hero sin dirección de arte móvil.** En 375 px el recorte deja la boca de la modelo y saca el arete del encuadre; el titular y el CTA quedan bajo el banner de cookies. El slide del Studio no tiene campos de imagen móvil, punto focal ni texto alternativo ([features/studio/types/hero.types.ts:3-13](../../features/studio/types/hero.types.ts)).
- **Mensajes de envío gratis duplicados** en la primera pantalla de escritorio (ticker negro + franja utilitaria del header dicen lo mismo). El lujo comunica una vez y con calma.
- **Colores fuera de paleta:** selección de texto rosa (`selection:bg-pink-200`, [app/layout.tsx:115](../../app/layout.tsx)), corazón de favoritos rojo, descuento en verde esmeralda, errores en rojo saturado. Definir estados en tonos de la marca (oro/negro/arena).
- **Microcopy poco premium:** "Privilegio exclusivo: 1 unidad(es) restante(s) en nuestro atelier" ([features/products/product-details.tsx:208](../../features/products/product-details.tsx)); mezcla de inglés ("Login") y español; textos de error en mayúsculas con tracking amplio (difíciles de leer).
- **Cursor de mano sobre todas las imágenes** (`img { cursor:pointer }` en [app/globals.css:159](../../app/globals.css)) promete clic donde no lo hay.

### 3.2 Navegación y búsqueda
- **Bug confirmado en vivo — el buscador no se puede cerrar tras hacer scroll.** El overlay `fixed` se renderiza dentro del `<header>`, que tiene `transform` inline; al hacer scroll el header se oculta y arrastra el overlay 122 px hacia arriba, dejando el botón X fuera de pantalla. No hay bloqueo de scroll, ni cierre con Escape, ni foco automático en el campo. ([components/layout/header.tsx:107](../../components/layout/header.tsx), [:170](../../components/layout/header.tsx); [components/layout/search-overlay.tsx:35](../../components/layout/search-overlay.tsx))
- El overlay no usa el endpoint de sugerencias existente (`/api/search/suggestions`) ni muestra productos/resultados predictivos; las "sugerencias" son tres textos fijos.
- **Filtros y orden de /tienda no van en la URL**: no se pueden compartir, el botón Atrás los pierde y Google no los indexa. La consulta cliente no tiene límite ni paginación.
- **Categorías y colecciones hardcodeadas** en [app/tienda/page.tsx:23](../../app/tienda/page.tsx), en el menú móvil y en el sitemap: una colección nueva creada en el CMS no aparece en la tienda sin tocar código.
- El término de búsqueda se concatena sin escapar en el filtro `or()` de PostgREST ([app/tienda/tienda-content.tsx:233](../../app/tienda/tienda-content.tsx)): búsquedas con comas o paréntesis rompen la consulta.
- Favoritos aparece para invitados en header y menú, pero lleva a `/perfil` (ruta protegida → login) y el corazón de la tarjeta lanza un toast **de error rojo** "Ingresa a tu cuenta". Lujo: permitir favoritos de invitado (localStorage) y sincronizar al registrarse.

### 3.3 Ficha de producto (PDP)
- **Sin feedback al añadir (confirmado en vivo):** "Añadir a la bolsa" no abre el carrito ni muestra aviso; solo cambia el botón y un contador pequeño. El comentario del código dice que la bolsa se abre sola, pero no es así ([product-details.tsx:64-65](../../features/products/product-details.tsx)). Estándar de lujo: mini-bolsa lateral con la pieza, subtotal y "Finalizar compra".
- **Galería limitada a 2 imágenes**, sin zoom, sin pantalla completa, sin vídeo. Las marcas de referencia muestran 5–8 vistas, macro de engaste y vídeo corto.
- **Faltan datos de pieza:** materiales, baño, medidas/peso, cierre, cuidados, empaque de regalo, tiempo de entrega. Solo hay una descripción libre.
- **Políticas hardcodeadas** en la PDP ([product-details.tsx:295-320](../../features/products/product-details.tsx)) aunque el admin tiene campos de políticas de envío/devolución que no se muestran en ningún lugar.
- Selector de cantidad oculto en móvil ([product-details.tsx:221](../../features/products/product-details.tsx)).
- Jerarquía de reseñas invertida: el formulario "Escribe una reseña" aparece antes que las reseñas, y no hay rating agregado junto al nombre.
- Breadcrumb sin enlace a la categoría y sin `BreadcrumbList`; el JSON-LD de producto no incluye `brand` ni `aggregateRating`.
- `<a>` envolviendo `<Button>` (WhatsApp, favoritos del header, popup): interactivos anidados, HTML inválido y doble parada de tabulación.
- **Slugs con tildes rotas (confirmado):** "Corazón" genera `/producto/aretes-corazn-verde-y-rojo` porque el slug elimina caracteres no ASCII en lugar de normalizarlos ([app/api/admin/products/route.ts:90-93](../../app/api/admin/products/route.ts)).

### 3.4 Carrito y checkout
- **Formulario sin etiquetas asociadas ni autocompletado (confirmado en vivo):** 0 de 9 campos tienen `label` vinculado, ninguno tiene `autocomplete` ni `name`. El navegador y los gestores no pueden autocompletar dirección/teléfono; los lectores de pantalla no identifican los campos ([app/checkout/checkout-form.tsx](../../app/checkout/checkout-form.tsx)).
- El checkout mantiene ticker promocional, menú completo y buscador. Shopify y las casas de lujo usan un checkout cerrado (logo + "volver a la bolsa").
- El cupón aparece antes que los datos de envío y muy destacado: invita a salir a buscar cupones.
- El botón dice siempre "Realizar Pedido" sea cual sea el método; debería decir "Continuar al pago", "Enviar pedido por WhatsApp", etc.
- **Yape/Plin y Transferencia no muestran QR ni números de cuenta** ni antes ni después de comprar; "Contra Entrega — solo Lima" no se valida contra la región elegida.
- Pedido por WhatsApp: `window.open` se llama después de un `await`, por lo que Safari iOS y otros bloqueadores suelen impedirlo; aun así el carrito ya se vació ([app/checkout/page.tsx:224-226](../../app/checkout/page.tsx)).
- Carrito: "Limpiar bolsa" sin confirmación ni deshacer; botones +/−/✕ sin `aria-label`; el ítem no enlaza a su ficha; cantidad sin tope de stock.
- **Umbral de envío gratis (S/100) y costo (S/10) repetidos en 5 sitios** (ticker, PDP, bolsa, checkout, API). Un cambio comercial obliga a tocar código y arriesga mostrar un precio distinto al cobrado. Debe venir del CMS.

### 3.5 Accesibilidad (WCAG 2.2 AA)
- 6 enlaces/botones visibles sin nombre accesible en el home (búsqueda, favoritos, menú, redes sociales) y varios más en la PDP.
- Popup de marketing y modal de Izypay sin `role="dialog"`, sin trampa de foco ni cierre con Escape; el botón de cerrar del popup no tiene etiqueta.
- El ticker rota cada 3,6 s sin pausa ni respeto a `prefers-reduced-motion` (WCAG 2.2.2) — [components/layout/top-ticker.tsx:32-37](../../components/layout/top-ticker.tsx).
- El H1 del home es "Tradición y Diseño Nezus Colección" (sección inferior), no el mensaje del hero.
- Contraste bajo en textos de 9–10 px con `text-black/40` en todo el sitio y el admin.

### 3.6 Rendimiento y SEO técnico
- **Todo el sitio se renderiza en cada visita.** El layout raíz lee la configuración del Studio con un cliente Supabase que usa `cookies()` ([lib/supabase/server.ts:6](../../lib/supabase/server.ts) → [app/layout.tsx:107](../../app/layout.tsx)); eso desactiva el renderizado estático. El último build no prerenderizó ninguna página: los `revalidate` y `generateStaticParams` no tienen efecto. Cada visita consulta Supabase y no hay caché CDN.
- **El HTML llega invisible (confirmado):** `PageTransition` envuelve toda la página en `<div style="opacity:0;transform:translateY(8px)">` en el HTML del servidor ([components/animations/page-transition.tsx:21-24](../../components/animations/page-transition.tsx)). Nada se ve hasta que hidrata React: penaliza LCP y deja la página en blanco si falla el JS.
- `DomGuard` modifica `Node.prototype.removeChild/insertBefore` globalmente para ocultar errores de hidratación ([components/layout/dom-guard.tsx](../../components/layout/dom-guard.tsx)): oculta bugs reales.
- Sitemap con dominio fijo (ignora el dominio canónico del Studio), sin las páginas del Studio y con categorías como `?category=` (duplican `/aretes`, etc.). `robots.txt` no excluye `/checkout`, `/api`, `/login`, `/buscar`, `/pedido-confirmado`.
- `WhatsAppButton` existe pero no se usa en ninguna página, siendo WhatsApp el canal principal de venta.

---

## 4. CMS — auditoría con óptica Shopify / WooCommerce

### 4.1 Catálogo (Productos)
| Capacidad | Shopify / Woo | Nezus | Observación |
|---|---|---|---|
| Estado de publicación (Activo/Borrador/Archivado) | Sí | **No** | El switch "Activo/Inactivo" en realidad cambia `in_stock`: un producto "Inactivo" sigue visible como "Agotado" ([app/admin/productos/page.tsx:210-219](../../app/admin/productos/page.tsx)). |
| Precio de comparación (oferta) | Sí | **No editable** | `compare_at_price` existe en BD y el storefront muestra "Oferta", pero el formulario no tiene el campo. |
| SKU, descripción corta, slug, punto focal de imagen | Sí | **No editables** | Campos usados por el storefront y la búsqueda del admin, ausentes en el modal. |
| Vídeo de hover / descripción corta | — | **Columna inexistente** | `video_url` y `short_description` no existen en la tabla `products` (verificado): esas funciones del storefront nunca pueden activarse. |
| Galería de imágenes | Ilimitada, reordenable | 2 fijas | Sin texto alternativo por imagen. |
| Variantes (talla, color, baño) | Sí | No | Bloquea collares por largo, anillos por talla, baño oro/plata. |
| Inventario con umbral por producto | Sí | Parcial | El admin marca bajo stock con 5 fijo e ignora `low_stock_threshold`. |
| Acciones masivas, filtros, orden, paginación | Sí | No | Íconos de Filtro/Descarga importados pero sin uso. |
| Importar/Exportar CSV, duplicar producto | Sí | No | — |
| Ver y restaurar archivados | Sí | No | "Eliminar" archiva, pero no hay vista para recuperarlo. |
| SEO al crear | Sí | **Se pierde** | El POST ignora `meta_title`/`meta_description` ([app/api/admin/products/route.ts:88](../../app/api/admin/products/route.ts)); solo se guardan al editar. |
| Errores claros | Sí | No | Se muestran errores crudos de Postgres (p. ej. slug duplicado) y, por P0-4, el formulario se cierra. |

### 4.2 Pedidos
- Estados libres, sin reglas de transición (de "Entregado" se puede volver a "Pendiente") y sin reponer stock al cancelar.
- **Borrado definitivo de pedidos** ([app/api/admin/orders/route.ts:127](../../app/api/admin/orders/route.ts)): Shopify nunca elimina pedidos (archiva) por contabilidad y SUNAT.
- Sin notificación al cliente al pasar a "Enviado" (la página de confirmación promete "te notificaremos al despachar"), sin número de seguimiento visible para el cliente, sin reembolsos ni notas internas con historial.
- Sin exportación para contabilidad ni emisión de comprobante electrónico.

### 4.3 Experience Studio (page builder)
- **El módulo "Tema" no tiene efecto.** Genera 20 variables CSS (`--studio-color-*`, `--studio-font-*`, `--studio-radius-*`…) que ningún componente del storefront usa; solo se consume `--studio-header-blur` ([features/studio/lib/css-variables.ts:25-58](../../features/studio/lib/css-variables.ts)). Además el sanitizador elimina `(` y `)`, así que `rgba()`, `oklch()` o `cubic-bezier()` quedarían rotos. El administrador cambia colores y no pasa nada — contradice el principio "Fiel al resultado" de [PRODUCT.md](../../PRODUCT.md).
- **Guardado de borradores sin control:** cada pulsación de tecla o movimiento de slider dispara una server action `saveDraft` sin debounce; los errores se silencian (`.catch(() => null)`); peticiones fuera de orden pueden guardar un valor viejo. El botón "Guardar" ejecuta ~12 llamadas secuenciales y marca "Guardado" aunque fallen todas ([studio-topbar.tsx:72-82](../../features/studio/components/shell/studio-topbar.tsx)).
- **Publicar no informa errores** y no pide confirmación ni muestra qué cambia ([studio-topbar.tsx:84-95](../../features/studio/components/shell/studio-topbar.tsx)).
- **Los borradores no se limpian al publicar** y son por usuario: en la siguiente sesión se superponen sobre lo publicado (incluso si otro admin publicó después).
- **Deshacer/Rehacer:** solo 20 pasos (un arrastre de slider los consume); no se persiste en borradores; y `Ctrl+Z` se captura globalmente con `preventDefault`, impidiendo deshacer texto dentro de un campo ([studio-topbar.tsx:123-137](../../features/studio/components/shell/studio-topbar.tsx)).
- **No hay aviso de cambios sin guardar** al salir del Studio (sin `beforeunload`).
- **Publicación programada imprecisa:** el cron de Vercel corre una vez al día a las 00:00 UTC ([vercel.json](../../vercel.json)) — una campaña programada para las 10:00 de Lima sale a las 19:00. Además publica una foto del config tomada al programar, que sobrescribe todo lo publicado después.
- **Vista previa solo del home** (`/?studio_preview=true`, [studio-canvas.tsx:207](../../features/studio/components/shell/studio-canvas.tsx)): header, footer y SEO no se pueden previsualizar en PDP o categorías; al navegar dentro del iframe se pierde el modo preview. La vista previa no excluye los píxeles de analítica, el popup ni el banner de cookies: hoy no hay píxeles activos, pero en cuanto se activen las analíticas cada sesión del Studio contará como visita.
- Secciones About, Lookbook, Contacto y Testimonios tienen el contenido hardcodeado; el Studio solo controla su animación.
- "Restablecer" borra la configuración publicada y los borradores de **todos** los admins con `window.confirm/prompt`.

### 4.4 Configuración y gobierno
- **Dos fuentes de verdad:** `/admin/config` (`site_config`: WhatsApp, redes, ticker, popup, políticas) y el Studio (`studio_config`: header, footer, SEO…). Las redes y textos legales viven en sitios distintos.
- Las políticas de envío, devoluciones y términos editables en `/admin/config` **no se muestran en ningún lugar del sitio**.
- Etiqueta "Super Admin" fija para cualquier administrador ([app/admin/layout.tsx:154](../../app/admin/layout.tsx)); no hay roles (editor de contenido, operador de pedidos) como en Shopify Staff.
- Formularios del admin con etiquetas sin `htmlFor`, confirmaciones nativas del navegador y botones de icono sin nombre ni tooltip.
- La caché en memoria (`serverCache.invalidate`) no sirve en Vercel con varias instancias; la revalidación del storefront depende de un webhook externo de Supabase.

---

## 5. Verificación en vivo con sesión de administrador (2026-12-02)

| Pantalla | Confirmado |
|---|---|
| **Dashboard** | **Métricas inventadas, fijas en el código:** "+12.5%" en ventas, "Eficiencia de envío 94%", "Satisfacción cliente 4.8/5" y el "Dato del día: las ventas han crecido un 15%", todo con ventas y pedidos en 0 ([app/admin/page.tsx:79](../../app/admin/page.tsx), [:217](../../app/admin/page.tsx), [:227](../../app/admin/page.tsx), [:239](../../app/admin/page.tsx)). El botón "Exportar datos" no tiene acción. Un dueño puede tomar decisiones con datos falsos: debe tratarse como P0. |
| **Productos** | 53 productos; **44 tienen stock 10**, el valor por defecto del formulario (el inventario probablemente no refleja existencias reales); 11 sin SKU; duplicados ("Collar Perlas con Flor Lila" ×2, "Árbol de Navidad Brillante" / "Árbol Navideño Brillante"); errata "Corazónes". En la tabla, el lápiz (editar) y la papelera (eliminar) están pegados, sin nombre ni tooltip: durante la prueba un clic cayó en Eliminar y solo lo frenó la confirmación nativa. |
| **Editor de producto** | Campos disponibles: nombre, descripción, precio, stock, categoría, colección, venta, destacado, imagen principal, imagen hover, meta título y meta descripción. **Confirmado que faltan** oferta, SKU, slug, descripción corta y vídeo. Escape no cierra el modal y no tiene `role="dialog"`. |
| **Pedidos / Cupones** | 0 pedidos y 0 cupones registrados. |
| **Configuración** | Email de soporte, dirección y URLs de Instagram/Facebook/TikTok **vacíos**, aunque el footer sí muestra redes (salen de otra fuente). Por eso el menú móvil no muestra iconos sociales y la página no publica datos de contacto. |
| **Studio — Tema** | Prueba en el DOM de la vista previa: con todas las variables del Tema en rojo, Comic Sans y radios de 40 px, **0 de 1.247 elementos cambian**. |
| **Studio — Edición** | Abre siempre en estado "Sin publicar" porque hay borradores guardados. Ctrl+Z se bloquea dentro de los campos de texto. No hay aviso al salir con cambios sin publicar. |
| **Studio — Publicar** | La UI promete "aplicará los cambios… cuando se cumpla el plazo" con fecha y hora exactas, pero el cron corre una vez al día (00:00 UTC). |
| **Studio — Vista previa** | El botón "Vista previa" de la barra superior abre el **sitio público ya publicado** en otra pestaña, no el borrador ([studio-topbar.tsx:235-237](../../features/studio/components/shell/studio-topbar.tsx)). |
| **Studio — Historial** | Solo 2 versiones, ambas de hace 5 meses, sin autor ni resumen de cambios. |

---

## 6. Plan de acción

**Sprint 1 — Operación y legal (bloqueante)**
0. Quitar las métricas inventadas del dashboard (o calcularlas de verdad) y conectar o retirar "Exportar datos".
1. Alinear cupones admin ↔ BD (`type/amount/usage_limit/active`) y probar crear → aplicar en checkout.
2. Inventario: reponer stock al cancelar; reserva con expiración real (corregir `stock`→`stock_quantity`, instalar trigger y programar liberación).
3. Izypay: cerrar el modal no vacía el carrito; reintentar pago del mismo pedido.
4. Modal de producto: no cerrar en error, avisar de cambios sin guardar, mensajes legibles.
5. Libro de Reclamaciones virtual en footer y checkout + casilla de Términos.
6. Consentimiento de cookies real: cargar analítica solo tras "Aceptar", banner global.

**Estado del Sprint 1 (implementado el 2026-12-02, pendiente de migraciones y commit)**

| # | Qué se hizo | Archivos clave | Verificado |
|---|---|---|---|
| 0 | KPIs con datos reales, "Alertas operativas" (pendientes, stock bajo, agotados, reseñas), exportación CSV de pedidos (hora de Lima, protegida contra inyección de fórmulas) | `app/admin/page.tsx`, `app/api/admin/stats/route.ts`, `app/api/admin/orders/export/route.ts` | En vivo (dashboard y CSV 200) |
| 1 | El API traduce el formulario a las columnas reales (`type/amount/usage_limit/active/usage_count`); validación zod; fecha de vencimiento hasta las 23:59 de Lima | `app/api/admin/coupons/route.ts`, `app/admin/cupones/page.tsx` | Typecheck (no se crearon cupones en producción) |
| 2 | Cancelar o eliminar un pedido pendiente devuelve el stock una sola vez; las tarjetas reservan 60 min y `pg_cron` libera cada 10 min; pago tardío queda marcado para revisar stock | `supabase/migrations/20261202_stock_release.sql`, `app/api/orders/route.ts`, `lib/izypay-payment.ts` | Requiere ejecutar la migración |
| 3 | Cerrar el pago con tarjeta conserva el carrito, avisa "pago no completado" y cancela el pedido sin pagar (libera stock); Escape y `role="dialog"`; la pestaña de WhatsApp se abre dentro del clic | `app/checkout/page.tsx`, `app/api/orders/[id]/cancel/route.ts` | Typecheck |
| 4 | El modal no se cierra si falla el guardado (error legible en línea), avisa de cambios sin guardar (X, fondo, Escape), exige categoría; slugs sin tildes y únicos; guarda SEO al crear; errores de BD traducidos | `components/admin/product-modal.tsx`, `app/admin/productos/page.tsx`, `app/api/admin/products/route.ts` | En vivo (Escape con cambios y error de categoría) |
| 5 | `/libro-reclamaciones` con numeración LR-AAAA-NNNNNN, plazo de 15 días hábiles, constancia imprimible; panel `/admin/reclamaciones`; enlaces en footer y checkout; casilla obligatoria de Términos validada en el servidor y guardada en `orders.terms_accepted_at` | `supabase/migrations/20261202_libro_reclamaciones.sql`, `app/libro-reclamaciones/*`, `app/api/reclamaciones/route.ts`, `app/api/admin/reclamaciones/route.ts` | En vivo (página, panel, rechazo 400 sin Términos) |
| 6 | Los píxeles (GA, GTM, Meta, TikTok, Hotjar) solo cargan tras "Aceptar todas" y nunca en la vista previa del Studio; banner global con opciones de igual peso; se puede cambiar desde la Política de Privacidad | `lib/cookie-consent.ts`, `components/layout/cookie-banner.tsx`, `components/layout/analytics-scripts.tsx`, `app/layout.tsx` | En vivo (0 píxeles antes de aceptar) |

Pendiente de la tienda: completar `LEGAL_BUSINESS_NAME`, `LEGAL_RUC` y `LEGAL_ADDRESS`, y enviar por correo la copia de la hoja de reclamación (hoy el consumidor la imprime o la guarda en PDF). Hallazgo nuevo: al recargar una página del panel aparece "Acceso Denegado" durante uno o dos segundos antes de cargar (la verificación de rol muestra el error en lugar de un estado de carga).

**Sprint 2 — Conversión**
7. Mini-bolsa al añadir; checkout cerrado; `label`/`autocomplete`/`name` en todos los campos; CTA según método; instrucciones Yape/Transferencia.
8. Arreglar buscador (portal fuera del header, bloqueo de scroll, Escape, foco, resultados predictivos).
9. Quitar `opacity:0` del render inicial; sacar `cookies()` del layout raíz (cliente público + `revalidateTag`) para recuperar ISR/CDN.
10. Umbral de envío y políticas desde el CMS (una sola fuente).

**Estado del Sprint 2 (implementado el 2026-12-03, pendiente de migración y commit)**

| # | Qué se hizo | Archivos clave | Verificado |
|---|---|---|---|
| 7 | Mini-bolsa global al añadir (pieza, subtotal, cuánto falta para envío gratis, "Finalizar compra"); checkout cerrado (cabecera mínima, sin navegación, footer ni popup); `label`/`id`/`name`/`autocomplete` en todos los campos; botón según el método; instrucciones de Yape/Plin y transferencia desde el CMS | `components/layout/mini-bag.tsx`, `lib/cart-context.tsx`, `app/checkout/page.tsx`, `app/checkout/checkout-form.tsx` | En vivo |
| 8 | Buscador en portal sobre `<body>` (ya no se desplaza con el header), bloqueo de scroll, Escape, foco al abrir y al cerrar, resultados predictivos con imagen y precio; botones de búsqueda con nombre accesible | `components/layout/search-overlay.tsx`, `components/layout/header-*.tsx` | En vivo (tras scroll, "collar" → 3 resultados) |
| 9 | La primera carga se pinta visible (sin `opacity:0`); el layout raíz lee la configuración del Studio con cliente público y caché por etiqueta (`updateTag` al publicar). Resultado: `/`, `/tienda`, categorías y fichas pasan de dinámicas a pre-renderizadas con revalidación | `components/animations/page-transition.tsx`, `lib/studio-config-server.ts`, `features/studio/actions/*.ts` | `pnpm build` |
| 10 | Umbral de envío gratis, costo de envío y datos de pago editables en Panel → Configuración → Envíos y pagos; una sola fuente para checkout, carrito, header, ficha, ticker y validación del servidor | `supabase/migrations/20261203_store_settings.sql`, `lib/store-settings.ts`, `app/api/orders/route.ts`, `app/admin/config/page.tsx` | En vivo (valores por defecto 100 / 10 mientras falte la migración) |

**Sprint 3 — CMS al nivel Shopify**
11. Estado de producto (Borrador/Activo/Archivado) separado del stock; campos faltantes (oferta, SKU, descripción corta, slug, vídeo, galería con alt); slugs con normalización de tildes y unicidad.
12. Studio: conectar las variables del Tema al storefront o retirar el módulo; debounce + estado de guardado real; limpiar borradores al publicar; errores visibles; `beforeunload`; preview por ruta; sin analítica en preview.
13. Programación con precisión horaria (cron cada 5–15 min o Supabase `pg_cron`) y aplicando solo los cambios programados.
14. Pedidos: transiciones válidas, archivar en vez de borrar, notificación de envío con tracking, exportación CSV.

**Estado del Sprint 3 (implementado el 2026-12-02, pendiente de migraciones y commit)**

| # | Qué se hizo | Archivos clave | Verificado |
|---|---|---|---|
| 11 | Estado del producto (Activo / Borrador / Archivado) separado del stock: un agotado sigue visible como "Agotado" y un borrador no se muestra ni se puede comprar (RLS + validación al crear el pedido). Archivar en vez de borrar, con vista "Archivados" y "Restaurar" (vuelve como borrador). Campos nuevos en el modal: enlace editable, SKU único, precio antes de la oferta (validado > precio), descripción corta, aviso de stock bajo por producto, alt de la imagen principal, galería de hasta 8 fotos con alt y orden, vídeo. La ficha muestra la galería con sus textos alternativos | `supabase/migrations/20261204_catalog_status.sql`, `app/api/admin/products/route.ts`, `components/admin/product-modal.tsx`, `app/admin/productos/page.tsx`, `features/products/product-details.tsx`, `app/api/orders/route.ts` | Typecheck + build (no se crearon ni editaron productos en producción) |
| 12 | Un único autoguardado con debounce (1,2 s) que guarda solo los módulos cambiados, con estado real ("Guardando…", "Borrador guardado HH:MM · sin publicar", error con "Reintentar") y reintento al volver la conexión; aviso al cerrar la pestaña o salir del Studio con cambios sin guardar; publicar pide confirmación, muestra el error y limpia los borradores; Ctrl+Z ya no se captura dentro de campos de texto; vista previa por ruta (Inicio, Tienda, categorías, Club, Nosotros); "Vista previa" pasa a "Ver tienda" (abre lo publicado). Tema: el color de acento se aplica en la tienda, los colores y la curva de animación se validan (antes la curva se rompía) y el panel explica qué se aplica y qué no | `features/studio/lib/use-draft-autosave.ts`, `features/studio/components/shell/studio-topbar.tsx`, `studio-canvas.tsx`, `features/studio/lib/css-variables.ts`, `features/studio/actions/config.actions.ts` | Typecheck + tests |
| 12b | **Hallazgo nuevo y corregido:** el Studio guardaba los textos escapados para HTML y React los volvía a escapar: la tienda mostraba `&amp;` y `&#x27;`, los enlaces con `&` se rompían y cada publicación duplicaba el escape. Ahora se guarda el texto tal cual (sin etiquetas ni URLs `javascript:`) y lo ya guardado se repara al leerlo. El JSON-LD escapa `<` | `features/studio/lib/sanitizer.ts`, `lib/studio-config-server.ts`, `app/page.tsx`, `app/producto/[slug]/page.tsx` | Tests (`__tests__/sprint3.test.ts`) |
| 13 | `pg_cron` aplica las publicaciones programadas cada minuto (antes, un cron diario a las 19:00 de Lima que publicaba la configuración completa). Al programar se guardan solo los módulos que cambiaron y se listan en la cola ("Cambia: Hero, Promociones"); fallos visibles por tarea. La tienda lo muestra en un máximo de 5 minutos | `supabase/migrations/20261205_scheduled_publish_cron.sql`, `features/studio/actions/publish.actions.ts`, `features/studio/lib/scheduled-publish-runner.ts` | Typecheck (requiere la migración) |
| 14 | Transiciones válidas en panel, API y base de datos (pendiente → en proceso → enviado → entregado; cancelar solo antes de enviar; el pago tardío con tarjeta sigue pudiendo reabrir). El modal ofrece solo los siguientes estados posibles. Al marcar "Enviado": empresa y número de seguimiento, aviso automático por WhatsApp y botón "Enviar seguimiento por WhatsApp" como respaldo. El cliente ve el seguimiento en "Mis pedidos" y en la página de su pedido. Los pedidos ya no se borran: se archivan (solo entregados o cancelados) y se pueden restaurar | `supabase/migrations/20261206_order_fulfillment.sql`, `lib/order-status.ts`, `app/api/admin/orders/route.ts`, `components/admin/order-detail-modal.tsx`, `app/admin/pedidos/page.tsx`, `lib/whatsapp-server.ts` | Typecheck + tests |

Notas: WhatsApp Business solo entrega mensajes iniciados por la tienda dentro de la ventana de 24 h; fuera de ella Meta exige una plantilla aprobada, por eso queda el botón manual. El resto de variables del Tema (fondo, tipografías, radios) siguen sin aplicarse: conectarlas cambia el diseño de toda la tienda y conviene hacerlo junto con el Sprint 4.

**Sprint 4 — Percepción de lujo**
15. Sesión de fotos de catálogo con fondo uniforme; hero con imagen móvil y punto focal.
16. PDP: galería 5+ vistas con zoom, ficha técnica (material, medidas, cuidados), empaque de regalo.
17. Revisión de microcopy y paleta de estados; accesibilidad AA completa.

**Estado del Sprint 4 (implementado el 2026-12-03, pendiente de la migración 20261208 y commit)**

| # | Qué se hizo | Archivos clave | Verificado |
|---|---|---|---|
| 15 | Hero con dirección de arte: imagen propia para móvil (`<picture>`, solo se descarga la que toca), punto focal por diapositiva para escritorio y móvil (selector 3×3 en el Studio) y texto alternativo. Botón para pausar la presentación; con "reducir movimiento" empieza en pausa. La sesión de fotos es tarea de la tienda: guía en `docs/ux-ui/guia-fotografia-catalogo.md` (5 tomas por pieza, fondo y luz, formatos, hero) | `features/brand/hero.tsx`, `features/studio/components/hero/hero-builder.tsx`, `features/studio/types/hero.types.ts` | Typecheck + navegador |
| 16 | Ficha: galería nueva con zoom ×2 al pasar el ratón, deslizar en táctil, miniaturas y visor a pantalla completa (flechas del teclado, Escape, contador). Ficha técnica editable en el panel (material, baño, medidas, peso, cierre, cuidados) y mostrada en un acordeón junto a envíos y devoluciones (textos de Configuración). Valoración media con enlace a reseñas, migas de pan accesibles y JSON-LD con marca, galería, `aggregateRating` y `BreadcrumbList`. Empaque de regalo con mensaje para la tarjeta (máx. 200): la tienda lo activa y fija su precio en Configuración → Envíos y pagos (apagado por defecto); el servidor recalcula el total, el pedido del panel muestra el empaque y la tarjeta, y el WhatsApp del pedido lo incluye | `features/products/product-gallery.tsx`, `features/products/product-details.tsx`, `lib/product-specs.ts`, `components/admin/product-modal.tsx`, `app/api/admin/products/route.ts`, `app/checkout/page.tsx`, `app/api/orders/route.ts`, `components/admin/order-detail-modal.tsx`, `supabase/migrations/20261208_luxury_details.sql` | Typecheck + tests (`__tests__/sprint4.test.ts`) |
| 17 | Paleta de estados como tokens (`success`, `danger`, `warning`, `favorite`, `sand`) con contraste AA medido; textos secundarios de la tienda pasan de `black/40` (2,85:1) a `black/60` (5,7:1). Popup de marketing como diálogo accesible (foco atrapado, Escape, título y cierre con nombre); ticker con botón de pausa, pausa al pasar el ratón o enfocar, sin deslizamiento con "reducir movimiento" y sin repetir en escritorio el envío gratis que ya muestra el header. Enlaces que envolvían botones (favoritos, WhatsApp, CTA del hero) corregidos y con nombre accesible. Microcopy de stock bajo, agotado ("Avísame por WhatsApp") y errores del checkout revisado | `app/globals.css`, `components/layout/marketing-popup.tsx`, `components/layout/top-ticker.tsx`, `components/layout/header-mobile.tsx`, archivos de la tienda | Typecheck + navegador |

Notas: sin la migración 20261208 la tienda funciona igual (sin ficha técnica ni empaque de regalo); guardar una ficha técnica en el panel avisa de que falta la migración. Las variables restantes del Tema (fondo, tipografías, radios) siguen sin conectarse: cambian el diseño de toda la tienda y conviene decidirlo con una maqueta antes.

**Sprint 5 — Descubrimiento, fidelización y SEO técnico** (hallazgos abiertos de 3.2, 3.4 y 3.6)
18. Tienda con filtros, orden y búsqueda en la URL; paginación; búsqueda segura; categorías y colecciones desde la base de datos (tienda, menús, sitemap).
19. Favoritos para invitados con sincronización al iniciar sesión.
20. Bolsa: deshacer al quitar o vaciar, enlace a la ficha, nombres accesibles y tope por stock; contra entrega validada contra el distrito.
21. Sitemap con dominio canónico y páginas del Studio; `robots.txt` sin rutas privadas; `DomGuard` limitado a páginas traducidas.

**Estado del Sprint 5 (implementado el 2026-12-03, pendiente de commit)**

| # | Qué se hizo | Archivos clave | Verificado |
|---|---|---|---|
| 18 | Los filtros viven en la URL (`category`, `search`, `sort`, `min`, `max`): se pueden compartir, Atrás los recupera y las categorías con página propia (`/aretes`…) la conservan. Primera página desde el servidor con el total real y "Ver más piezas" de 24 en 24 (orden estable). La búsqueda limpia comas, paréntesis, comillas y comodines antes de armar el filtro (antes rompían la consulta), ignora tildes ("corazon" encuentra "Corazón": de 1 a 15 resultados) y busca también en la descripción corta. Los títulos animados de todo el sitio se leen como frase completa (antes "GeometríadelLujo"). Categorías y colecciones salen de la base: se muestran las cuatro páginas base y cualquier categoría o colección con piezas visibles (una colección nueva del panel aparece sola; "Anillos" y "Medallas", sin piezas, no). Menús, migas de pan y JSON-LD enlazan a la página real de cada categoría. Metadatos y canónica propios en `/tienda` y en cada categoría | `lib/catalog.ts`, `lib/catalog-server.ts`, `app/tienda/shop-page.tsx`, `app/tienda/tienda-content.tsx`, `app/api/categories/route.ts`, `components/layout/mega-menu.tsx`, `components/layout/header-mobile.tsx` | Tests + navegador |
| 19 | El corazón funciona sin cuenta: los favoritos se guardan en el navegador (con precio y stock actualizados al volver, y sin piezas archivadas) y se unen a la cuenta al iniciar sesión. Nueva página `/favoritos` (también para clientes con cuenta) con "Pedir mis favoritos por WhatsApp"; ya no aparece el aviso rojo "Ingresa a tu cuenta" | `lib/wishlist-context.tsx`, `app/favoritos/*`, `features/products/product-card.tsx`, `product-details.tsx`, `quick-view-modal.tsx` | Navegador |
| 20 | Bolsa: quitar una pieza o vaciarla se puede deshacer desde el aviso; foto y nombre llevan a la ficha; botones +/−/✕ con nombre; la cantidad no supera el stock ("Pieza única", "Máximo 3 disponibles"). Contra entrega: se desactiva con explicación si la dirección no es de Lima Metropolitana y el servidor rechaza el pedido fuera de esa zona | `lib/cart-utils.ts`, `lib/cart-context.tsx`, `features/cart/cart-sheet.tsx`, `lib/payment-rules.ts`, `app/checkout/page.tsx`, `app/api/orders/route.ts` | Tests + navegador |
| 21 | Sitemap con el dominio canónico del Studio, categorías por su URL real (sin `?category=` duplicados), productos visibles y páginas publicadas del Studio, regenerado cada hora. **Hallazgo nuevo y corregido:** `/robots.txt` respondía error 500 porque convivían `public/robots.txt` y `app/robots.ts`; queda solo el generado, que excluye panel, API, perfil, favoritos, checkout, confirmación, login, registro, búsqueda interna y vistas previas del Studio. `DomGuard` ya no parchea el DOM siempre: solo cuando el navegador traduce la página (donde React falla sin el parche) | `app/sitemap.ts`, `app/robots.ts`, `components/layout/dom-guard.tsx` | Navegador |

Notas: contra entrega queda limitado a Lima Metropolitana (provincia 1501), como dice el texto del checkout; si el Callao también se atiende en mano, basta con añadir `0701` en `lib/payment-rules.ts`. Quedan para un Sprint 6 los hallazgos del panel (acciones masivas, filtros y paginación de productos, duplicar, importar/exportar CSV, variantes, roles) y las variables restantes del Tema.

**Sprint 6 — Panel de catálogo** (hallazgos abiertos de 4.1)
22. Productos del panel con filtros (estado, categoría o colección, stock), orden, búsqueda y paginación.
23. Acciones masivas y duplicar producto.
24. Exportar el catálogo a CSV e importar precios, precio antes, stock y estado con vista previa antes de aplicar.

**Estado del Sprint 6 (implementado el 2026-12-03, pendiente de commit)**

| # | Qué se hizo | Archivos clave | Verificado |
|---|---|---|---|
| 22 | La lista de productos guarda vista, búsqueda, categoría o colección (también "Sin categoría"), stock (bajo / agotados) y orden (recientes, nombre, precio, stock) en la URL, así que Atrás y los enlaces compartidos conservan la lista. La búsqueda ignora tildes y mira nombre, SKU y enlace. Paginación de 25 en 25 con "Mostrando 1–25 de N", columna de categoría y colección, y estrella en los destacados. El modal de producto vuelve a ofrecer todas las categorías y colecciones (desde Sprint 5 usaba la API pública, que oculta las vacías) | `app/admin/productos/page.tsx`, `lib/product-admin.ts`, `app/api/admin/categories/route.ts`, `components/admin/product-modal.tsx` | Tests + typecheck |
| 23 | Casillas por fila y por página (con "Seleccionar los N filtrados", máx. 200) y barra de acciones: publicar, pasar a borrador, destacar, quitar destacado, asignar categoría o colección, archivar (con confirmación) y, en Archivados, restaurar como borrador. Cada acción masiva queda en la auditoría y refresca la tienda. "Duplicar" crea una copia en borrador ("Copia de…", enlace único, sin SKU) con acceso directo a editarla | `app/api/admin/products/bulk/route.ts`, `app/api/admin/products/duplicate/route.ts`, `app/api/admin/products/_shared.ts` | Tests + typecheck |
| 24 | "Exportar CSV" descarga el catálogo (sin archivados) separado por ";", con BOM para que Excel muestre las tildes y protegido contra fórmulas. "Importar precios y stock" lee ese mismo archivo editado (o cualquiera con columna ID o SKU), muestra antes de tocar nada qué cambia en cada producto y qué filas tienen errores (precio no válido, precio antes que deja de ser oferta, stock negativo, estado desconocido, filas repetidas o inexistentes) y solo aplica al pulsar "Aplicar N cambios"; el servidor vuelve a calcular el plan contra el catálogo vivo | `lib/csv.ts`, `lib/product-admin.ts`, `app/api/admin/products/export/route.ts`, `app/api/admin/products/import/route.ts`, `components/admin/product-import-dialog.tsx` | Tests (`__tests__/sprint6.test.ts`) + typecheck |

Notas: la etiqueta del usuario en el menú del panel decía "Super Admin" a todo administrador; ahora muestra su rol real ("Super Admin" o "Administrador"). Quedan para un sprint posterior las variantes (talla, largo, baño), los roles del panel y las variables restantes del Tema.

**Sprint 7 — Equipo y gobierno del panel** (hallazgos abiertos de 4.4 y del Sprint 1)
25. Roles y permisos por sección: Super Admin y administradores con secciones elegidas, aplicados en el servidor, el menú y cada página; solo quien gestiona el equipo da o quita acceso.
26. Sin "Acceso Denegado" falso al entrar o recargar el panel.
27. Confirmaciones accesibles en lugar de las nativas del navegador.

**Estado del Sprint 7 (implementado el 2026-12-03, pendiente de commit)**

| # | Qué se hizo | Archivos clave | Verificado |
|---|---|---|---|
| 25 | **Hallazgo nuevo y corregido:** `admin_roles` ya tenía rol y permisos, pero nadie los miraba: cualquier administrador entraba a todo y podía dar o quitar acceso de administrador a cualquier cuenta. Ahora hay 8 secciones (Productos, Pedidos, Cupones, Reseñas, Clientes, Contenido, Reclamaciones, Auditoría). Un Super Admin entra a todas y es el único que gestiona el equipo; un administrador solo entra a las que tiene marcadas. Se comprueba en cada API del panel, en las acciones del Studio y en los comprobantes de pedido; el menú solo muestra las secciones permitidas y una página no permitida explica cómo pedir acceso. Nueva página **Equipo**: añadir una cuenta existente, elegir rol y secciones y quitar el acceso, con reglas en el servidor (nadie cambia su propio acceso y siempre queda al menos un Super Admin). Para no dejar a nadie fuera, mientras no exista un Super Admin todos los administradores conservan el acceso completo y pueden nombrarse Super Admin desde Equipo. Cada cambio queda en la auditoría | `lib/admin-access.ts`, `lib/admin-utils.ts`, `lib/admin-route.ts`, `lib/team-server.ts`, `app/api/admin/team/route.ts`, `app/api/admin/users/route.ts`, `app/api/admin/*`, `features/studio/actions/*`, `app/admin/equipo/page.tsx`, `app/admin/layout.tsx` | Tests (`__tests__/sprint7.test.ts`) + typecheck |
| 26 | El panel le pregunta al servidor (que lee la cookie de sesión) en vez de esperar a que el navegador conozca al usuario: ya no aparece "Acceso Denegado" mientras carga la sesión, ni se queda bloqueado si el navegador tarda en recuperarla | `lib/admin-context.tsx`, `app/api/admin/check/route.ts` | Typecheck |
| 27 | Diálogo de confirmación propio (título, explicación, botón con el nombre de la acción, foco en "Cancelar", Escape) en lugar de `confirm()` en Productos (archivar, acciones masivas, descartar cambios), Pedidos, Cupones, Reseñas, Usuarios y el Studio (publicar, salir sin guardar, páginas, publicaciones programadas, presets, Reels, TikTok). El interruptor de acceso en Usuarios tiene nombre y solo lo usa quien gestiona el equipo | `components/admin/confirm-dialog.tsx` y las pantallas citadas | Typecheck |

Notas: los permisos se aplican en la API, que es por donde pasa todo el panel; las políticas RLS de la base siguen permitiendo a cualquier fila de `admin_roles`, así que limitar también la base por sección queda como refuerzo posterior. El Dashboard sigue abierto a todo el equipo. "Restablecer" del Studio mantiene a propósito su doble confirmación escribiendo RESTABLECER. Las variantes de producto y las variables restantes del Tema quedan para el siguiente sprint.

**Sprint 8 — Variantes de producto** (hallazgo abierto de 4.1)
28. Variantes por pieza (largo, talla, baño, color…) con stock, SKU y precio opcional propios, editables en el panel.
29. Ficha con selector de opción; bolsa, checkout y pedidos por variante; el stock se descuenta y se devuelve por variante.

**Estado del Sprint 8 (implementado el 2026-12-03, pendiente de la migración 20261209 y commit)**

| # | Qué se hizo | Archivos clave | Verificado |
|---|---|---|---|
| 28 | Nueva tabla `product_variants`. En el modal de producto, "Añadir variantes": qué cambia entre opciones (Largo, Talla, Baño…), y por cada opción nombre, stock, precio (vacío = el de la pieza), SKU, si se muestra y su orden. Con variantes activas, el stock de la pieza pasa a ser la suma (lo mantiene la base de datos), así que listas, filtros, avisos de stock bajo y CSV siguen funcionando; la importación no deja cambiar el stock total de una pieza con opciones. Duplicar copia también las opciones (sin SKU). La lista del panel indica cuántas opciones tiene cada pieza | `supabase/migrations/20261209_product_variants.sql`, `lib/variants.ts`, `components/admin/variants-editor.tsx`, `components/admin/product-modal.tsx`, `app/api/admin/products/*` | Tests (`__tests__/sprint8.test.ts`) + typecheck |
| 29 | La ficha muestra las opciones como botones (con su precio si cambia y tachadas si están agotadas), empieza en la primera con stock y ajusta precio, stock, "Quedan N", WhatsApp y la barra fija del móvil a la opción elegida; el JSON-LD publica el rango de precios. La misma pieza en dos opciones son dos líneas en la bolsa, cada una limitada a su stock. El servidor comprueba que la opción exista, esté activa y sea de esa pieza, y usa su precio. El pedido guarda la opción (`order_items.variant_id` y el nombre "Collar — 45 cm", que ya ven el panel, la confirmación, Mis pedidos y WhatsApp); el stock se descuenta y se devuelve por variante. En las tarjetas, la vista rápida y Reels, las piezas con opciones llevan a la ficha ("Elegir opción") | `features/products/product-details.tsx`, `app/producto/[slug]/page.tsx`, `lib/cart-context.tsx`, `features/cart/cart-sheet.tsx`, `components/layout/mini-bag.tsx`, `app/checkout/page.tsx`, `app/api/orders/route.ts` | Tests + typecheck |
| 29b | **Hallazgos nuevos y corregidos en la función de pedidos de producción** (`create_order_transactional`): no guardaba el correo del cliente (`shipping_email` quedaba vacío aunque la columna existe) y recalculaba el total sin el empaque de regalo, así que el total guardado no lo incluía. La nueva versión guarda el correo y el empaque y suma su precio al total | `supabase/migrations/20261209_product_variants.sql` | Revisada contra la definición en producción |

Notas: hasta ejecutar la migración 20261209 la tienda funciona igual que antes (sin opciones) y el panel avisa si se intenta guardar variantes. Las variables restantes del Tema siguen pendientes de una maqueta.

**Sprint 9 — Contenido editable de la portada** (hallazgo abierto de 4.3)
30. El título y el antetítulo de cada sección del Studio llegan de verdad a la tienda.
31. Sobre Nosotros, Lookbook y Testimonios se editan desde el Studio (textos, imágenes, enlaces y listas), con los textos actuales como valores por defecto.

**Estado del Sprint 9 (implementado el 2026-12-04, pendiente de commit)**

| # | Qué se hizo | Archivos clave | Verificado |
|---|---|---|---|
| 30 | **Hallazgo nuevo y corregido:** los campos "Título personalizado" y "Subtítulo" de Secciones se guardaban y publicaban, pero la portada no los leía (las secciones se montaban sin props y el contenedor solo aplicaba fondo y márgenes): cambiar un título en el Studio no tenía ningún efecto. Ahora Colecciones, Productos, Sobre Nosotros, Lookbook, Video Commerce, Testimonios y Newsletter leen su título y antetítulo (en Newsletter, el texto; el enlace a los términos se añade siempre). Los campos muestran en gris el texto actual y tienen etiqueta asociada. En Hero, Promociones y Footer el panel indica que sus textos se editan en su propio módulo | `features/studio/components/shell/use-section.ts`, `features/brand/*.tsx`, `features/products/category-grid-content.tsx`, `features/products/featured-products-content.tsx`, `features/video-commerce/components/video-gallery.tsx`, `features/studio/components/sections/section-builder.tsx` | Navegador (vista previa del Studio) |
| 31 | Editores en Secciones → Propiedades. **Sobre Nosotros:** texto bajo el título, imagen y su texto alternativo, etiqueta, titular, párrafo y enlace. **Lookbook:** texto bajo el título e historias (hasta 6, ordenables) con etiqueta, título, descripción, imagen, texto alternativo y hasta 2 enlaces. **Testimonios:** texto bajo el título y testimonios (hasta 12, ordenables) con cita, nombre, ciudad, pieza, valoración y "compra verificada"; las iniciales se calculan del nombre. Se guarda en `customProps` (pasa por el autoguardado, la publicación y el sanitizador existentes). La tienda valida al leer: enlaces solo a páginas del sitio, anclas o https; imágenes solo del propio sitio o de Cloudinary, Supabase y Unsplash (los dominios que permiten `next/image` y la CSP: otro dominio rompería la sección), con aviso en el panel y la imagen anterior mientras tanto. Un campo vacío o una lista sin elementos completos vuelve al contenido actual, así que la portada nunca queda en blanco. Los textos alternativos del Lookbook y de Sobre Nosotros pasan a describir la imagen en español | `features/studio/lib/section-content.ts`, `features/studio/components/sections/section-content-editors.tsx` | Tests (`__tests__/sprint9.test.ts`) + navegador sin guardar borradores |

Notas: los testimonios actuales parecen textos de ejemplo y cinco llevan la insignia de compra verificada; conviene reemplazarlos por opiniones reales (con permiso de las clientas) o desmarcar "Compra verificada", porque mostrar como verificadas reseñas que no lo son es publicidad engañosa. El historial de versiones con autor y resumen de cambios, las variables restantes del Tema y las políticas RLS por sección siguen pendientes.

**Sprint 10 — Seguimiento interno** (hallazgos abiertos de 4.2 y 4.3)
32. Historial de cada pedido (quién hizo qué y cuándo) y notas internas del equipo.
33. Historial de versiones del Studio con autor y resumen de qué cambió.

**Estado del Sprint 10 (implementado el 2026-12-04, pendiente de commit)**

| # | Qué se hizo | Archivos clave | Verificado |
|---|---|---|---|
| 32 | El detalle del pedido muestra su historial en orden: pedido recibido (método y total), pago con tarjeta confirmado, cambios de estado, seguimiento (empresa y número), resultado del aviso de envío por WhatsApp, cancelación por el cliente al cerrar el pago, archivado y restaurado; cada línea con fecha (hora de Lima) y quién lo hizo ("Sistema" si fue automático). Los pedidos anteriores al registro toman "Enviado" y "Entregado" de sus fechas. Notas internas: el equipo escribe una nota (máx. 1000 caracteres, Ctrl+Enter guarda) que queda con su nombre y hora, no se puede editar y nunca se muestra al cliente. Se guardan en `site_audit_logs` (acción NOTE, solo service role), así que no hace falta migración. Los cambios de estado se registran antes de responder, por eso aparecen en cuanto se guarda. La página Auditoría muestra las acciones en español ("Cambio", "Nota interna"…). "Notas del Cliente" pasa a "Notas del pedido", porque ahí también se añaden avisos del sistema | `lib/order-timeline.ts`, `app/api/admin/orders/[id]/history/route.ts`, `components/admin/order-history.tsx`, `components/admin/order-detail-modal.tsx`, `app/api/admin/orders/route.ts`, `lib/izypay-payment.ts`, `app/api/orders/[id]/cancel/route.ts`, `app/admin/audit/page.tsx` | Tests (`__tests__/sprint10.test.ts`) + respuestas de la API (sin pedidos en producción para abrir el detalle) |
| 33 | Cada versión del historial del Studio muestra quién la publicó y qué módulos cambió respecto a la anterior ("Cambia: Hero, Secciones" o "Sin cambios"), comparando el contenido y no el orden de las claves. **Hallazgo nuevo y corregido:** "Restaurar" volvía a publicar la versión, pero dejaba los borradores de quien restauraba, que se superponían al abrir el Studio (lo mismo que el Sprint 3 corrigió al publicar); ahora se limpian. Restaurar o renombrar una versión que falla muestra el error (antes no pasaba nada); el nombre se limpia y se limita a 80 caracteres. Listar versiones exige permiso de Contenido | `features/studio/lib/version-diff.ts`, `features/studio/actions/version.actions.ts`, `features/studio/components/version/version-history.tsx` | Tests + navegador (2 versiones reales: autor y "Cambia: Analítica") |
| 33b | **Hallazgo nuevo y corregido:** la página Pedidos suscribía los avisos en tiempo real a un canal con nombre fijo; al volver a montarse (navegar ida y vuelta, modo desarrollo) recibía el canal ya suscrito y fallaba con "cannot add postgres_changes callbacks after subscribe()", así que dejaban de llegar los avisos de pedido nuevo. Ahora usa un canal por montaje y se cancela si la página se cierra antes | `app/admin/pedidos/page.tsx` | Navegador (sin el error) |

Notas: los reembolsos (requieren la API de Izypay) y el comprobante electrónico SUNAT (requiere un proveedor OSE/PSE) quedan fuera del panel por ahora. Siguen pendientes las variables restantes del Tema, las políticas RLS por sección y la copia por correo de la hoja de reclamación.

**Sprint 11 — Permisos por sección en la base de datos** (refuerzo pendiente del Sprint 7)
34. Las políticas RLS piden la sección de cada administrador, con las mismas reglas que la API del panel.

**Estado del Sprint 11 (implementado y migración 20261210 aplicada en producción el 2026-12-04, pendiente de commit)**

| # | Qué se hizo | Archivos clave | Verificado |
|---|---|---|---|
| 34 | **Hallazgo confirmado en producción:** 31 políticas RLS (productos, categorías, opciones, pedidos, cupones, reseñas, perfiles, reclamaciones, Configuración, Studio, banners y Reels) dejaban pasar a cualquier fila de `admin_roles`; con su propia sesión, un administrador de Pedidos podía editar productos o el Studio llamando directo a Supabase, saltándose los permisos que aplica la API desde el Sprint 7. Nueva función `admin_has_area(sección)` con las reglas de `lib/admin-access.ts` (Super Admin entra a todo; mientras no haya Super Admin, todos conservan acceso completo; un administrador solo a sus secciones; "users" equivale a Clientes) y cada política reemplazada por la de su sección, evaluada una vez por consulta. Las lecturas públicas (productos activos, opciones activas) no cambian. **Hallazgo nuevo y corregido:** `is_admin()` (protegía Reels) daba acceso también por `profiles.role = 'admin'`, la vía antigua que el código marca como obsoleta; ahora solo cuenta `admin_roles`. Se quita una política duplicada de `admin_roles`. Hoy los tres administradores tienen acceso completo porque no hay Super Admin: la migración no le quita nada a nadie hasta que se nombre uno en Panel → Equipo | `supabase/migrations/20261210_rls_by_area.sql`, `lib/admin-access.ts` (`RLS_TABLE_AREAS`) | Tests (`__tests__/sprint11.test.ts`: cada política pide solo su sección, ninguna deja pasar a cualquier administrador, la regla SQL coincide con la del panel en todas las combinaciones). En producción: prueba en seco con deshacer al final (administrador actual: todo; con otro Super Admin simulado: Productos, Pedidos y Clientes sí, Contenido, Reclamaciones y Auditoría no, 0 borradores del Studio visibles; visitante: 53 productos activos y 0 pedidos), luego aplicada: 30 políticas por sección y 0 que dejen pasar a cualquier administrador. Panel (productos, pedidos, cupones, reseñas, reclamaciones, Reels, configuración, categorías, Studio) y tienda responden igual |

Notas: el dashboard, los nombres de autores y la auditoría ya usan el cliente de servicio, así que no dependen de estas políticas. Siguen pendientes las variables restantes del Tema y la copia por correo de la hoja de reclamación.

**Sprint 12 — Una sola fuente de contacto y caché fiable** (hallazgos abiertos de 4.4)
35. El teléfono, el correo, la dirección y las redes salen de un solo lugar (Panel → Configuración, con los datos de la marca como respaldo) en todo el sitio.
36. Fuera la caché en memoria del servidor, que en Vercel no se comparte entre instancias.

**Estado del Sprint 12 (implementado el 2026-12-04, pendiente de commit)**

| # | Qué se hizo | Archivos clave | Verificado |
|---|---|---|---|
| 35 | Nuevo `resolveStoreContact()`: toma WhatsApp, correo, dirección e Instagram/Facebook/TikTok de Configuración y, si un campo está vacío o no sirve (número incompleto, correo mal escrito, enlace sin `https://` o con `javascript:`), usa el dato de la marca. Lo usan el pie de página, el menú móvil, el mapa de /nosotros, los enlaces de WhatsApp y los datos para buscadores (JSON-LD) de la portada, que ahora también llevan correo y dirección. El número se muestra como "+51 935 128 673" y en el mapa se puede tocar para llamar. En el servidor se lee con `unstable_cache` etiquetada (`SITE_CONFIG_TAG`), que comparten todas las instancias, y guardar Configuración la refresca; en el navegador, guardar también descarta la copia de 10 minutos. **Hallazgo nuevo y corregido:** el menú móvil solo leía Configuración, que hoy tiene las redes vacías, así que no mostraba ningún icono; ahora muestra Instagram, Facebook, TikTok y WhatsApp, con nombre accesible. **Hallazgo nuevo y corregido:** la CSP bloqueaba el mapa de OpenStreetMap de /nosotros (`frame-src` no lo incluía) y el recuadro salía gris; ahora carga | `lib/store-contact.ts`, `lib/store-contact-server.ts`, `lib/cache-tags.ts`, `hooks/use-site-config.ts`, `components/layout/footer.tsx`, `components/layout/header-mobile.tsx`, `components/brand/store-map.tsx`, `app/page.tsx`, `app/api/admin/config/route.ts`, `next.config.mjs` | Tests (`__tests__/sprint12.test.ts`: respaldo, prioridad de Configuración, valores inválidos, formato y que ningún otro archivo repita el teléfono, el correo o las redes) + navegador (pie, menú móvil, mapa, JSON-LD) |
| 36 | Se elimina `serverCache`. **Productos destacados:** la portada ya es ISR y se regenera al cambiar el catálogo; la copia en memoria de 3 minutos podía volver a meter productos viejos en una página regenerada en otra instancia. **Estadísticas del panel:** la copia de 2 minutos solo se borraba en la instancia que atendía el cambio de pedido, así que el dashboard podía mostrar cifras viejas; ahora se calculan al abrirlo. **Permisos:** un administrador quitado o con menos secciones seguía entrando hasta un minuto en las instancias que lo tenían guardado; ahora se consulta en cada petición (dos búsquedas por clave en paralelo) y `requireAdmin` reutiliza el usuario que ya obtuvo, en vez de pedirlo dos veces. Se borra `isUserAdmin`, que nadie usaba | `lib/cache.ts`, `lib/admin-utils.ts`, `lib/team-server.ts`, `features/products/featured-products.tsx`, `app/api/admin/stats/route.ts`, `app/api/admin/orders/route.ts`, `app/api/admin/products/_shared.ts` | Tests (ningún archivo usa `serverCache`) + API del panel (permisos, estadísticas, configuración y pedidos responden 200) |

Notas: las coordenadas del mapa y el horario de la tienda siguen escritos en el componente, porque Configuración no tiene esos campos. Las políticas de envío, devoluciones y términos de Configuración siguen sin mostrarse en el sitio. Siguen pendientes las variables restantes del Tema y la copia por correo de la hoja de reclamación.

**Sprint 13 — Deshacer fiable y restablecer seguro en el Studio** (hallazgos abiertos de 4.3 y 4.4)
37. Deshacer/Rehacer: un gesto (arrastrar un deslizador, escribir una palabra) es un solo paso, y caben 100.
38. "Restablecer" con diálogo propio, copia de seguridad del diseño publicado y sin borrar los borradores de otros administradores.
39. Ningún aviso nativo del navegador (`alert`, `confirm`, `prompt`) en el panel ni en el Studio.

**Estado del Sprint 13 (implementado el 2026-12-04, pendiente de commit)**

| # | Qué se hizo | Archivos clave | Verificado |
|---|---|---|---|
| 37 | Las ediciones del mismo módulo y campo con menos de 1 s entre sí se guardan como un solo paso (se conserva el valor de antes del gesto y se actualiza el final); una pausa, otro módulo u otro campo abren un paso nuevo, y deshacer o rehacer siempre corta el gesto. Antes cada movimiento del deslizador ocupaba un paso de solo 20: un arrastre borraba todo lo que se podía deshacer. El historial sube a 100 pasos (cada uno guarda solo el módulo que cambió) | `features/studio/lib/history.ts`, `features/studio/store/studio-store.ts` | Tests (`__tests__/sprint13.test.ts`: arrastre de 30 movimientos = 1 paso, pausa y otro módulo = paso nuevo, rama tras deshacer, tope de 100) |
| 38 | **Antes:** dos ventanas nativas (`confirm` y `prompt`) y, al aceptar, se borraban la configuración publicada y los borradores de **todos** los administradores, sin copia; un fallo mostraba un `alert` genérico. **Ahora:** diálogo del panel que explica qué pasa y cómo volver atrás, con el botón desactivado hasta escribir RESTABLECER. Primero guarda lo publicado como versión «Antes de restablecer» (si no puede, no toca nada); luego publica los valores de fábrica como versión «Valores de fábrica» por la vía normal, que borra solo los borradores de quien restablece. Se deshace desde Historial de versiones → Restaurar | `features/studio/actions/config.actions.ts`, `features/studio/components/shell/studio-topbar.tsx`, `components/admin/confirm-dialog.tsx` (`requireText`) | Tests (la copia va antes de publicar y aborta si falla; no se borra `studio_config` ni `studio_drafts` ajenos) + navegador (el botón sigue desactivado con «restablecer» en minúsculas, se activa con RESTABLECER; se canceló sin restablecer) |
| 39 | Los 10 `alert()` que quedaban (subir imagen y SEO con IA en el producto, presets del Tema, videos de Reels, límite de 3 categorías destacadas) pasan a avisos del panel (sonner), con textos más claros | `components/admin/product-modal.tsx`, `features/studio/components/theme/theme-presets.tsx`, `features/studio/components/video-commerce/video-commerce-builder.tsx`, `features/studio/components/categories/categories-builder.tsx` | Test (ningún archivo del panel ni del Studio usa `alert`, `prompt` ni `window.confirm`) |

Notas: no se probó en el navegador mover un deslizador ni restablecer de verdad, porque el Studio guarda cada cambio como borrador en producción. El historial de deshacer sigue viviendo solo en la pestaña (al recargar el Studio empieza vacío; los borradores sí se conservan). Siguen pendientes las variables restantes del Tema y la copia por correo de la hoja de reclamación.

**Sprint 14 — Textos legales desde Configuración y formularios accesibles** (hallazgos abiertos de 4.4)
40. Términos, envíos y devoluciones de Configuración llegan a /terminos (la ficha de producto ya los usaba).
41. Cada etiqueta de los formularios del panel y del Studio está vinculada a su campo, y los botones de solo icono tienen nombre.

**Estado del Sprint 14 (implementado el 2026-12-04, pendiente de commit)**

| # | Qué se hizo | Archivos clave | Verificado |
|---|---|---|---|
| 40 | **Hallazgo confirmado:** el campo «Términos y Condiciones Generales» de Configuración no se mostraba en ningún sitio (/terminos era texto fijo) y la ayuda prometía páginas de envíos y devoluciones que no existen. Ahora /terminos lee los tres textos (caché compartida con `SITE_CONFIG_TAG`, se refresca al guardar): los términos escritos reemplazan las condiciones generales, y envíos y devoluciones salen de sus campos. Un campo vacío conserva el texto actual, así que la página nunca queda en blanco. Solo texto (nada de HTML llega a la página): una línea en blanco separa párrafos, «-» o «•» hacen una lista y «## Título» o «2. Título» un subtítulo. La API rechaza textos de más de 20 000 caracteres o que no sean texto. La ayuda del panel dice dónde aparece cada texto. La página tiene título y descripción propios | `lib/legal-text.ts`, `lib/site-texts-server.ts`, `app/terminos/page.tsx`, `app/api/admin/config/route.ts`, `app/admin/config/page.tsx` | Tests (`__tests__/sprint14.test.ts`: párrafos, listas, subtítulos, una frase numerada no es subtítulo, HTML como texto, tope de longitud) + navegador (/terminos con Configuración vacía muestra el texto de siempre) |
| 41 | 58 etiquetas vinculadas con `htmlFor`/`id` en Configuración (14), Cupones (7, incluido el interruptor «Cupón Activo»), y en el Studio: Analítica, Footer, Header, Hero, Páginas, Promociones, Publicar, Secciones, SEO, presets del Tema y Reels. En listas (diapositivas del Hero, promociones) el id lleva el índice y en el campo reutilizable del SEO usa `useId`, para que no se repitan. Al hacer clic en una etiqueta se enfoca su campo y los lectores de pantalla anuncian el nombre del campo. «Vincular joyas» de Reels pasa a ser un grupo con nombre (`role="group"`). Nombre accesible para los botones de solo icono que no lo tenían: editar y eliminar cupón, eliminar reseña, menú del panel en móvil y subir, bajar y eliminar diapositiva | Los 13 formularios citados, `app/admin/layout.tsx`, `app/admin/resenas/page.tsx` | Test (en esos formularios toda etiqueta tiene `htmlFor` o envuelve su campo, y cada `htmlFor` apunta a un `id` existente). No se revisó el panel en el navegador: la sesión de administrador del navegador integrado se cerró |

Notas: para probar los términos propios hay que escribirlos en Configuración (no se guardó nada en producción). Quedan sin vincular las etiquetas de las zonas para soltar imágenes del producto, que no son campos. Siguen pendientes las variables restantes del Tema y la copia por correo de la hoja de reclamación.

**Sprint 15 — Contraste AA del texto** (hallazgo abierto de 3.5)
42. Todo texto de la tienda, el panel y el Studio alcanza 4,5:1 de contraste (WCAG 2.2 AA, criterio 1.4.3).

**Estado del Sprint 15 (implementado el 2026-12-05, pendiente de commit)**

| # | Qué se hizo | Archivos clave | Verificado |
|---|---|---|---|
| 42 | **Hallazgo confirmado:** el texto en negro al 20–50 % sobre blanco daba entre 1,5:1 y 3,9:1 (al 40 %, el más usado, 2,8:1) y el blanco al 20–45 % sobre los paneles oscuros del Studio entre 1,8:1 y poco menos de 4,5:1, en ayudas, precios anteriores, fechas, etiquetas y estados vacíos. Ahora el negro tenue pasa al 60 % (5,7:1) y el blanco tenue sobre oscuro al 55 % (6:1 o más sobre #0a0a0a y #1c1c1e): 270 clases en 51 archivos. Se cambió solo en elementos con texto: los iconos decorativos (51 apariciones) mantienen su tono, porque WCAG no exige contraste a lo decorativo. Los efectos al pasar el ratón que quedaban casi iguales al nuevo tono se reforzaron (8 casos), para que el cambio se siga notando. La jerarquía visual se mantiene con el tamaño, el peso y los tonos al 70–90 % | 51 archivos de `app/`, `components/` y `features/` | Tests (`__tests__/sprint15.test.ts`: fórmula WCAG para los tonos nuevos y antiguos; ningún texto conserva negro al 20–50 % ni blanco al 20–45 %) + navegador: medición de contraste de cada texto visible en la portada, /tienda, /terminos, /nosotros y /libro-reclamaciones, todo ≥ 4,5:1 (o ≥ 3:1 en texto grande) |

Notas: los marcadores de posición de los campos (`placeholder`, 31 casos) siguen tenues: WCAG no los trata como texto obligatorio, y el nombre del campo lo dan las etiquetas vinculadas en el Sprint 14. El texto blanco sobre fotos (encabezado sobre el hero) depende de cada imagen y no se puede medir de forma fija. El panel y el Studio no se revisaron en el navegador: la sesión de administrador del navegador integrado está cerrada. Siguen pendientes las variables restantes del Tema y la copia por correo de la hoja de reclamación.

**Sprint 16 — Dirección pública real y ajustes SEO que llegan a la tienda** (revisión en vivo del 2026-12-05)
43. La tienda se anuncia con una dirección que existe (canonical, sitemap, robots, JSON-LD, vistas previas y enlaces de WhatsApp).
44. Los ajustes del Studio → SEO que no hacían nada pasan a aplicarse o se explican.

**Estado del Sprint 16 (implementado el 2026-12-05, pendiente de commit)**

| # | Qué se hizo | Archivos clave | Verificado |
|---|---|---|---|
| 43 | **Hallazgo en producción:** `nezusbisuteria.com` no existe (el DNS responde «dominio inexistente»), pero producción se lo decía a todos: `og:url` (vista previa al compartir en WhatsApp o Facebook), `metadataBase`, los datos de Organización, Producto y migas de pan, los 69 enlaces del sitemap y `Host`/`Sitemap` de robots.txt. Google no puede leer un sitemap en un dominio que no existe. El Studio no tenía dominio guardado: era el valor por defecto, repetido en 7 sitios del código. Ahora una sola función (`resolveSiteUrl`) decide la dirección: el dominio del Studio si es una URL válida; si no, `NEXT_PUBLIC_BASE_URL` (salvo que diga localhost en Vercel); si no, el dominio de producción que informa Vercel (`VERCEL_PROJECT_PRODUCTION_URL`: el dominio propio cuando se conecte, mientras tanto `bisuterianezus.vercel.app`). **Hallazgo nuevo y corregido:** el enlace al comprobante que se manda al cliente por WhatsApp usaba `NEXT_PUBLIC_BASE_URL` con `http://localhost:3000` de respaldo. En el Studio, el dominio canónico vacío significa «automático», con ayuda y aviso si lo escrito no es válido; la vista previa social y la puntuación SEO siguen la misma regla | `lib/site-url.ts`, `lib/catalog-server.ts`, `app/layout.tsx`, `app/page.tsx`, `app/producto/[slug]/page.tsx`, `lib/whatsapp-server.ts`, `lib/store-contact.ts`, `features/studio/lib/config-defaults.ts`, `features/studio/components/seo/*` | Producción antes del cambio (canonical, `og:url`, sitemap y robots apuntaban al dominio inexistente; nslookup sin respuesta). Tests (`__tests__/sprint16.test.ts`: orden de prioridad, localhost ignorado en Vercel, URLs inválidas, ningún archivo con el dominio inexistente) |
| 44 | **Hallazgo nuevo y corregido:** cuatro ajustes del Studio → SEO se guardaban pero no hacían nada. «Google Site Verification» ahora genera la etiqueta de Search Console (acepta el código o la etiqueta meta completa que muestra Google, y descarta cualquier otra cosa). «Organization Schema» y «Product Schema» ahora quitan esos datos estructurados de la portada y de las fichas si se desactivan (la miga de pan se mantiene). El campo «Robots.txt» se reemplaza por una explicación, porque el archivo se genera solo con las rutas privadas excluidas | `app/layout.tsx`, `app/page.tsx`, `app/producto/[slug]/page.tsx`, `features/studio/components/seo/seo-builder.tsx` | Tests (verificación con código, con etiqueta y con texto inválido; las páginas leen los interruptores) |

Notas: no se revisó en el navegador porque el servidor de desarrollo se detuvo. Tras desplegar, Google Search Console debe registrar `https://bisuterianezus.vercel.app` (o el dominio propio cuando se conecte) y recibir el sitemap. Si se compra `nezusbisuteria.com`, basta con conectarlo en Vercel → Domains y volver a desplegar: la dirección cambia sola, sin tocar el código ni el Studio. Siguen pendientes las variables restantes del Tema y la copia por correo de la hoja de reclamación.
