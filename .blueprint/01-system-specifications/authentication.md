# Authentication

## Estado
Implementado / Base de Datos (El sistema de registro y login basado en Supabase Auth, la envoltura reactiva de contexto `AuthProvider`, la sincronización de perfiles de clientes y el middleware de protección de rutas están completamente operativos).

---

## Objetivo
Garantizar la identidad y seguridad de las cuentas de clientes y administradores, proteger las rutas restringidas del sistema (paneles de administración y perfil privado) y dotar de firmas JWT válidas a las transacciones de base de datos.

---

## Descripción General
El módulo Authentication gestiona las identidades del sitio. Opera utilizando la infraestructura serverless de Supabase Auth, que administra el almacenamiento seguro de credenciales, cifrado de contraseñas y expiración de tokens JWT en el navegador mediante cookies. Los clientes se registran e inician sesión utilizando su correo electrónico y contraseña. Al autenticarse, un disparador (trigger) a nivel de base de datos crea una fila correspondiente con sus datos personales en la tabla `profiles` para el flujo de checkout.

---

## Usuarios
* **Cliente**: Se registra en la web, inicia sesión y mantiene sus accesos protegidos.
* **Administrador**: Inicia sesión para acceder a los privilegios del back-office e Experience Studio.
* **Sistema (Middleware / AuthProvider)**: Intercepta peticiones del navegador, valida la firma de tokens JWT, restringe o concede el acceso a sub-rutas de Next.js y actualiza el estado de las variables de sesión.

---

## Casos de Uso
* **Registrar Cliente**: Crear una cuenta introduciendo nombre completo, email y contraseña.
* **Iniciar Sesión**: Autenticarse contra Supabase Auth para recibir un token JWT de sesión.
* **Cerrar Sesión (Logout)**: Limpiar los tokens de sesión locales y redirigir al usuario al inicio.
* **Refrescar Sesión**: Validar y extender la vigencia del token de forma transparente en segundo plano.
* **Proteger Rutas**: Interceptar accesos a `/admin/*` y `/perfil/*` validando la sesión antes de renderizar la página.

---

## Flujo Funcional
1. El Cliente navega a `/login` e introduce sus credenciales (correo y contraseña).
2. Al pulsar "Ingresar", se invoca la función `signIn(email, password)` expuesta por `useAuth()`.
3. El cliente de Supabase en el navegador ejecuta la llamada a la API de autenticación:
   ```typescript
   await supabase.auth.signInWithPassword({ email, password })
   ```
4. El servidor de Supabase valida el correo y la contraseña cifrada. Si es correcta, genera un token de sesión JWT y lo inyecta en las cookies del navegador.
5. El escucha global de estado de sesión de la aplicación (`supabase.auth.onAuthStateChange`) detecta la transición.
6. Si la sesión es válida ➔ se lanza una consulta a la tabla `profiles` filtrando por el ID de usuario activo (`eq("id", session.user.id)`).
7. Se actualizan las variables de estado de React `user`, `session` y `profile` en el `AuthProvider`.
8. El `Header` detecta el cambio, pinta los accesos privados del perfil y se redirige al cliente a `/perfil` o al panel de administración si posee privilegios.

---

## Componentes
* **`LoginPage`** ([app/login/page.tsx](file:///c:/Users/Usuario/Desktop/nezus-website-main/app/login/page.tsx)): Interfaz de acceso con inputs de correo y contraseña con avisos de error.
* **`RegistroPage`** ([app/registro/page.tsx](file:///c:/Users/Usuario/Desktop/nezus-website-main/app/registro/page.tsx)): Formulario de registro que captura Nombre Completo, Celular, Correo y Contraseña.
* **`Middleware`** ([middleware.ts](file:///c:/Users/Usuario/Desktop/nezus-website-main/middleware.ts)): Interceptor a nivel de red que valida la validez del token de sesión contra Supabase en cada transición de página protegida.

---

## Hooks
* **`useAuth`** ([lib/auth-context.tsx](file:///c:/Users/Usuario/Desktop/nezus-website-main/lib/auth-context.tsx)): Hook integrador de los métodos de sesión (`signIn`, `signUp`, `signOut`, `updateProfile`) y variables del perfil activo.

---

## Providers
* **`AuthProvider`** ([lib/auth-context.tsx](file:///c:/Users/Usuario/Desktop/nezus-website-main/lib/auth-context.tsx)): Proveedor de contexto global de autenticación cargado en la raíz del árbol de Next.js.

---

## Contextos
* **`AuthContext`**: Contexto React que comparte estados y variables de sesión (`user`, `profile`, `loading`).

---

## Flujo de Datos
```
[Cliente envía credenciales en /login]
                  ↓
[signInWithPassword() valida sesión contra Supabase]
                  ↓ (Supabase retorna token de sesión JWT)
[onAuthStateChange detecta inicio de sesión en AuthProvider]
                  ↓
[Select a tabla profiles WHERE id = user.id]
                  ↓
[Actualiza variables reactivas user y profile] ➔ [Redirige a /perfil]
```

---

## Base de Datos
* **`auth.users`**: Esquema nativo de Supabase Auth para almacenamiento de correos y hashes de contraseñas.
* **`profiles`**: Tabla pública enlazada a través de un trigger SQL (`create_profile_on_signup`) en Postgres que copia la información del nuevo usuario al registrarse.
* **`admin_roles`**: Tabla relacional que define si la sesión de usuario pertenece a un administrador global.

---

## Endpoints
* **`POST /api/auth/logout`**:
  * **Acción**: Elimina los tokens de sesión locales y cookies almacenadas en el navegador, limpiando la sesión.

---

## Dependencias
* **Módulos de los que depende**: `lib/supabase/client`, `middleware.ts`.
* **Módulos que dependen de él**: `AdminProvider` (valida permisos de administrador), `WishlistProvider` (favoritos), `/checkout` (autocompletado).

---

## UX
* **Formularios**: Transiciones fluidas en los botones interactivos de envío y placeholders explícitos.
* **Gestión de Errores**: Banner de alerta de color rojo que traduce e imprime de forma clara los errores típicos (ej. "Contraseña incorrecta", "Usuario no encontrado").

---

## Accesibilidad
* **Estado actual**: Bueno. Los inputs utilizan tipos nativos del navegador (`type="email"`, `type="password"`) permitiendo autocompletado y navegación estructurada por teclado.

---

## SEO
* **Impacto**: Las rutas de autenticación (`/login`, `/registro`) están excluidas en el archivo `robots.txt` para evitar indexaciones de formularios vacíos en motores de búsqueda.

---

## Rendimiento
* **Optimización**: El listener de sesión utiliza escuchas de suscripción en tiempo real eficientes provistos por Supabase, evitando realizar consultas repetidas de validación en el cliente.

---

## Seguridad
* **Middleware**: El archivo `middleware.ts` intercepta la carga de la página en el servidor de Next.js, bloqueando la descarga de JS protegido si el cliente no posee cookies de sesión válidas, evitando falsificaciones en el navegador.
* **Hashing**: La base de datos almacena contraseñas cifradas bajo el algoritmo Blowfish (bcrypt) nativo de la capa de seguridad de Supabase.

---

## Limitaciones actuales
* No posee soporte para inicios de sesión sociales de un solo clic (OAuth de Google, Facebook, Apple).
* No cuenta con recuperación visual de contraseñas olvidadas por correo electrónico.

---

## Riesgos
* Desincronizaciones puntuales si el navegador bloquea las cookies de Supabase debido a configuraciones de bloqueo de cookies de terceros muy restrictivas del cliente.

---

## Oportunidades de mejora
* Integrar inicio de sesión mediante OAuth (Google y Facebook) para simplificar el flujo de registro.
* Activar el flujo de restablecimiento de contraseña mediante emails de recuperación automatizados.

---

## Archivos relacionados
* `lib/auth-context.tsx`
* `middleware.ts`
* `app/login/page.tsx`
* `app/registro/page.tsx`

---

## Dependencias técnicas
* `@supabase/ssr` (SDK de sesión cliente-servidor)
* `lucide-react` (iconografía de ojo y llave)

---

## Resumen Ejecutivo
El sistema de autenticación de Nezus ofrece una capa de seguridad sólida basada en Supabase Auth, middleware de servidor y sincronización automatizada de perfiles a nivel de base de datos. Garantiza la confidencialidad de la información y la restricción idónea del back-office. Implementar accesos por OAuth (Google/Facebook) y el flujo de recuperación de contraseñas representan las oportunidades de evolución clave para el e-commerce.
