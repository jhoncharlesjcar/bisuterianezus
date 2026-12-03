# Auditoría de Puesta en Producción (22-production-readiness-audit.md)

* **Fecha**: 2026-09-23
* **Alcance**: Storefront, checkout y pagos, Panel administrativo, Experience Studio, base de datos Supabase y despliegue en Vercel.
* **Rama**: `fix/production-readiness`
* **Verificación**: typecheck, lint (0 errores), tests (6/6) y `next build` limpios. Probado en local contra la base de producción con sesión de administrador: 11 endpoints del panel, los 13 módulos del Studio, guardado en Configuración y borradores del Studio.

---

## 1. Hallazgos críticos corregidos

| # | Área | Problema | Corrección |
|---|---|---|---|
| 1 | Pagos | El retorno de Izypay (`kr-post-url-success`) llega como formulario, pero la ruta hacía `req.json()`: error 500 y pedidos pagados que quedaban pendientes. Además se verificaba la firma con la contraseña REST en vez de la clave HMAC. | `lib/izypay-payment.ts` lee formulario o JSON, elige la clave según `kr-hash-key` (`password` o `sha256_hmac`), verifica monto e idempotencia y redirige al cliente. Nuevo endpoint IPN `/api/payments/izypay/ipn`. |
| 2 | Privacidad | `GET /api/orders/NZ-...` devolvía nombre, teléfono y dirección de pedidos de invitados solo con el número de orden, que es predecible. | Token HMAC obligatorio (`lib/order-token.ts`) para invitados en detalle, comprobante y sesión de pago. El token viaja en la URL de confirmación y en el enlace del comprobante por WhatsApp. |
| 3 | Studio | El cron de publicaciones programadas usaba el cliente con cookies, que en el cron no tiene sesión: RLS bloqueaba todo y nunca se publicaba nada. | `runDueScheduledPublishes` usa el service role y ya no se expone como server action. |
| 4 | Rendimiento | Cada evento de sesión (refresco de token, sincronización entre pestañas o iframes) creaba un objeto `user` nuevo y disparaba otra vez las cargas de perfil, favoritos y permisos: unas 3 peticiones por segundo por visitante con sesión. | Los contextos dependen del id del usuario; el callback de `onAuthStateChange` ya no hace `await` a Supabase. Medido tras el arreglo: 0 peticiones en 10 segundos. |
| 5 | Tienda | Había dos sistemas de toasts y el `<Toaster />` de Radix nunca se montaba: login, carrito, favoritos y registro no mostraban ningún aviso. | Un solo sistema (sonner) con un adaptador en `hooks/use-toast.ts`. |
| 6 | Panel | Usuarios: la lista salía vacía (tabla `profiles` sin filas) y el switch de admin editaba `profiles.role`, que no da acceso y además violaba un `CHECK`. | La lista sale de Supabase Auth y los permisos se gestionan en `admin_roles`; no se puede revocar el acceso propio. Trigger `handle_new_user` y relleno de perfiles faltantes en la base. |
| 7 | Panel | Auditoría mostraba datos inventados con texto blanco sobre fondo blanco, y la tabla `site_audit_logs` no existía. | `/api/admin/audit`, página reescrita y tabla creada. |
| 8 | Panel | Reseñas daba error 500: el join `reviews → profiles` no existe (`reviews.user_id` apunta a `auth.users`). | El autor se une aparte con el service role. |
| 9 | Productos | El SEO generado con IA se descartaba: faltaban las columnas y Zod eliminaba los campos. | Migración `20260924` y schema de la API aceptan `meta_title` y `meta_description`; la página de producto los usa. |
| 10 | Seguridad | `GET /api/auth/logout` permitía cerrar la sesión de cualquier persona desde otra web (CSRF) y redirigía a `localhost` en producción. | Solo `POST`. |
| 11 | Seguridad | Endpoints de uso único seguían desplegados; uno sobrescribía **todos** los precios del catálogo. | Eliminados: `add-christmas`, `bulk-prices`, `migrate-products`, `update-images`, `update-skus`. |
| 12 | Base de datos | `add_admin_stats_rpc.sql` (sin chequeo de admin) y `COMBINED_run_in_dashboard.sql` reemplazaban versiones endurecidas si se ejecutaban después. | Eliminados. La RPC de estadísticas se ejecuta con la sesión del admin y autoriza solo por `admin_roles`. |

---

## 2. Duplicación eliminada

Ver [ADR 0005](../adr/0005-single-source-of-truth-studio-vs-config.md).

* Hero y Promociones: solo el Studio (se eliminaron `/api/admin/banners`, `/api/admin/promotions` y `lib/promotions-cms.json`).
* SEO global: solo el Studio. Contacto y redes: solo Configuración. Número de WhatsApp centralizado en `useBusinessWhatsApp()` (antes estaba escrito a mano en 8 archivos).
* Studio: "Secciones" y "Disposición" fusionados en un módulo con drag & drop; se retiró "Medios" y el botón de notificaciones sin función.
* Código muerto eliminado: `components/ui/{toast,toaster,sonner,use-toast,use-mobile}`, `components/layout/theme-provider.tsx`, `lib/supabase/middleware.ts`, `lib/export-utils.ts`, `lib/products.ts`, `features/studio/index.ts`, `studio-permissions.ts`, `/api/studio/config`, `/api/videos` y `/animacion-demo`.

---

## 3. Funcionalidad nueva o completada

* **Lista VIP**: el formulario de productos "Próximamente" era simulado (mostraba éxito y descartaba el correo). Ahora usa `POST /api/waitlist` (tabla `waitlist_signups`) y hay una página en el panel (`/admin/lista-vip`) con exportación a CSV.
* **Archivado de productos**: ver [ADR 0006](../adr/0006-product-archive-via-rls.md).
* **Club Nezus**: llamaba a `/api/products`, que no existe; ahora lee de Supabase.
* **Páginas dinámicas**: accesibles desde el botón "Páginas" del Studio; los slugs se validan contra las rutas existentes.
* **Login**: respeta `?redirect=` (solo rutas internas).
* **Next.js 16**: `middleware.ts` renombrado a `proxy.ts`.

---

## 4. Migraciones

| Archivo | Contenido |
|---|---|
| `supabase/migrations/20260923_production_readiness.sql` | `site_config` (columnas y lectura pública), `site_audit_logs`, `studio_pages` con RLS, `get_admin_dashboard_stats` endurecida, `waitlist_signups`, trigger `handle_new_user` (no bloquea registros si falla) y relleno de perfiles. |
| `supabase/migrations/20260924_product_seo_and_archive.sql` | `products.meta_title`, `meta_description`, `is_deleted` y política de lectura que oculta los archivados. **Aplicar antes de desplegar el código.** |

Ambas son idempotentes y ya se aplicaron en producción el 2026-09-23 (verificado: 5 de 5 usuarios con perfil y columnas presentes).

---

## 5. Pendientes para salir a producción

1. Variables en Vercel: `ORDER_TOKEN_SECRET`, `CRON_SECRET`, `SUPABASE_WEBHOOK_SECRET`, `IZYPAY_HMAC_KEY` y `NEXT_PUBLIC_BASE_URL` (ver `.env.example`).
2. Izypay Back Office: URL IPN `https://TU-DOMINIO/api/payments/izypay/ipn` y un pago de prueba.
3. Panel → Configuración: email, dirección, redes y textos legales (hoy solo tiene WhatsApp; la tienda usa valores de respaldo del código).
4. Confirmar en `pg_policies` que `products` tenga una sola política de lectura (la de archivado).
5. Opcional: eliminar `home_banners` y `home_promotions` cuando se confirme que no contienen datos útiles.

---

## 6. Riesgos residuales

* Consultas nuevas con service role deben filtrar `is_deleted` a mano.
* El cron diario del plan Hobby limita la precisión de las publicaciones programadas.
* El rate limiting usa memoria si no se configura Upstash (no se comparte entre instancias).
* El flujo de pago real no se probó de punta a punta porque requiere tarjeta: pendiente en el entorno de pruebas de Izypay.
