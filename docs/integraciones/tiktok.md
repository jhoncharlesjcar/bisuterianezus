# TikTok → Nezus Reels

Conecta la cuenta de TikTok de la tienda para que el Studio liste sus videos ordenados por vistas,
likes o fecha, y elegir con un clic cuáles aparecen en **Nezus Reels** (con sus joyas vinculadas).

Usa la API oficial de TikTok (Login Kit + Display API). No copia datos de la web de TikTok.

## Cómo funciona

1. Un administrador pulsa **Conectar cuenta de TikTok** en Studio → Video Commerce → *Desde TikTok*.
2. TikTok pide iniciar sesión con la cuenta de la tienda y aceptar dos permisos: ver el perfil
   (`user.info.basic`) y ver sus videos públicos (`video.list`).
3. La tienda guarda los tokens en `tiktok_connection` (solo los lee el servidor; nunca el navegador)
   y descarga los videos a `tiktok_videos`.
4. Cada día (`/api/cron/tiktok-sync`, 05:00 hora de Lima) se actualizan videos nuevos, vistas, likes
   y las portadas de los videos que ya están en Nezus Reels (los enlaces de portada de TikTok caducan).
5. En el Studio, **Usar** lleva el video al formulario: eliges las joyas, el estado y guardas.

TikTok no informa qué videos están **fijados** en el perfil. "Destacados" = los de más vistas o
likes, o los que elijas. Los videos fijados suelen estar entre los más vistos.

## Configuración (una vez)

### 1. Crear la app en TikTok for Developers

1. Entra a <https://developers.tiktok.com> con una cuenta (puede ser la de la tienda) y crea una
   app de tipo **Web** en *Manage apps → Connect an app*.
2. Completa los datos básicos: nombre (p. ej. "Nezus Web"), ícono, categoría, descripción y las URLs
   de **Términos** (`https://<tu-dominio>/terminos`) y **Política de privacidad**
   (`https://<tu-dominio>/politica-privacidad`).
3. En **Products** agrega **Login Kit** y **Display API**.
4. En Login Kit registra el **Redirect URI** exacto:
   `https://<tu-dominio>/api/admin/tiktok/callback`
   (TikTok exige HTTPS: no sirve `localhost`). El Studio muestra el valor exacto si aún no hay claves.
5. En **Scopes** activa `user.info.basic` y `video.list`.
6. Copia el **Client key** y el **Client secret**.

### 2. Variables de entorno (Vercel → Settings → Environment Variables)

```
TIKTOK_CLIENT_KEY=...
TIKTOK_CLIENT_SECRET=...
NEXT_PUBLIC_BASE_URL=https://<tu-dominio>   # ya existe; debe coincidir con el Redirect URI
CRON_SECRET=...                             # ya existe; lo usa la sincronización diaria
```

Vuelve a desplegar para que tomen efecto.

### 3. Base de datos

Ejecuta `supabase/migrations/20261207_tiktok_sync.sql` en Supabase → SQL Editor.

### 4. Probar antes de la revisión de TikTok (modo Sandbox)

Mientras la app no esté aprobada, TikTok solo deja conectar cuentas agregadas como
**Target users** del Sandbox. Agrega ahí la cuenta de la tienda, conéctala desde el Studio y
revisa que aparezcan los videos.

### 5. Enviar a revisión

Para el uso normal, envía la app a revisión en el portal. TikTok pide explicar el uso de cada
permiso y suele pedir un video corto de la pantalla mostrando el flujo:
Studio → Conectar → autorizar en TikTok → lista de videos → Usar → el video en la tienda.
La revisión suele tardar algunos días.

## Mantenimiento

- **Token**: TikTok da un acceso de 24 h que la tienda renueva sola, y una renovación válida por
  un año. Si caduca o se revocan los permisos, el Studio pide **volver a conectar**.
- **Sincronizar ahora**: botón ↻ en el Studio.
- **Desconectar**: revoca el acceso en TikTok y borra la lista local. Los videos que ya estaban en
  Nezus Reels se quedan.
- **Seguridad**: el Client secret y los tokens solo existen en el servidor; las tablas de TikTok
  tienen RLS sin políticas (solo service role). El inicio de sesión usa un `state` aleatorio
  contra CSRF y solo un administrador puede conectar.
