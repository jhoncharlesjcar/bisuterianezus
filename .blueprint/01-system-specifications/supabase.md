# Supabase

## Estado
Implementado / Operativo (La integración de base de datos Postgres, autenticación JWT, almacenamiento Storage y políticas RLS está completamente funcional a través del SDK cliente-servidor).

---

## Objetivo
Proveer la infraestructura completa del lado del servidor (Base de Datos, Autenticación, RLS, Storage) de forma Serverless, eliminando la necesidad de desarrollar y mantener APIs complejas y garantizando la consistencia relacional y seguridad de la información.

---

## Descripción General
Nezus se apoya en Supabase como su motor backend principal. Combina el motor de base de datos relacional PostgreSQL (para almacenar el catálogo, pedidos, valoraciones y CMS), con el módulo de Autenticación de Supabase (para sesiones de clientes y administradores) y el sistema de Storage (para el almacenamiento de imágenes de productos). Utiliza el SDK oficial `@supabase/ssr` para configurar clientes adecuados según el entorno de ejecución (Client Component, Server Action, Route Handler o Middleware), sincronizando las sesiones dinámicamente.

---

## Usuarios
* **Cliente**: Consulta la base de datos de catálogo de forma directa y autentica su sesión JWT.
* **Administrador**: Lee y escribe configuraciones visuales del CMS e inventarios protegidos por roles.
* **Sistema (Next.js Node / Middleware)**: Realiza llamadas privilegiadas, valida firmas JWT en el servidor y procesa revalidaciones de caché.

---

## Casos de Uso
* **Inicializar Clientes Supabase**: Crear instancias del SDK adaptadas al entorno de ejecución de Next.js (Browser, Server Component, Middleware, Action).
* **Controlar Row Level Security (RLS)**: Validar a nivel de base de datos los accesos de lectura y escritura para cada tabla según el JWT del cliente.
* **Procesar Acceso de Administrador**: Conectar con la tabla `admin_roles` para otorgar privilegios en sub-rutas protegidas.
* **Bypass de RLS para Checkout**: Inicializar un cliente administrativo seguro en el servidor para crear órdenes de compra de invitados de forma transparente.

---

## Flujo Funcional
1. Al recibir una petición, Next.js determina el entorno de ejecución:
   * **Navegador (Client Component)**: Invoca `createClient()` de [lib/supabase/client.ts](file:///c:/Users/Usuario/Desktop/nezus-website-main/lib/supabase/client.ts), el cual utiliza un Singleton memoizado para no duplicar conexiones de sockets de red.
   * **Servidor (Server Component/Action)**: Invoca `createClient()` de [lib/supabase/server.ts](file:///c:/Users/Usuario/Desktop/nezus-website-main/lib/supabase/server.ts), el cual lee y escribe la sesión utilizando las cookies de red del request.
   * **Servidor Privado (Route Handler)**: Invoca `createPublicClient()` de servidor para lecturas públicas o `createAdminClient()` de [lib/supabase/admin.ts](file:///c:/Users/Usuario/Desktop/nezus-website-main/lib/supabase/admin.ts) usando la clave de servicio (`SUPABASE_SERVICE_ROLE_KEY`) para evadir el RLS en checkout.
2. El cliente Supabase despacha la consulta SQL en formato RPC o REST de Postgres.
3. Supabase evalúa los permisos de RLS comparando la sesión HTTP cookies adjunta contra las políticas SQL de la tabla.
4. Postgres ejecuta la consulta y devuelve los registros en formato JSON.
5. El cliente de Next.js procesa la respuesta e hidrata la interfaz del storefront.

---

## Componentes
Este módulo no dispone de interfaces visuales; opera a nivel de librerías de infraestructura en:
* **`lib/supabase/client.ts`** ([lib/supabase/client.ts](file:///c:/Users/Usuario/Desktop/nezus-website-main/lib/supabase/client.ts)): Instanciador del SDK para ejecución del lado del cliente.
* **`lib/supabase/server.ts`** ([lib/supabase/server.ts](file:///c:/Users/Usuario/Desktop/nezus-website-main/lib/supabase/server.ts)): Instanciador del SDK para ejecución del lado de Server Components y Server Actions de Next.js, sincronizando cookies.
* **`lib/supabase/admin.ts`** ([lib/supabase/admin.ts](file:///c:/Users/Usuario/Desktop/nezus-website-main/lib/supabase/admin.ts)): Inicializador del cliente administrativo de bypass de seguridad (Admin Client).
* **`middleware.ts`** ([middleware.ts](file:///c:/Users/Usuario/Desktop/nezus-website-main/middleware.ts)): Actualiza la sesión de Supabase de forma activa sobre las cookies del navegador.

---

## Hooks
Este módulo no posee hooks específicos.

---

## Providers
No aplica.

---

## Contextos
No aplica.

---

## Flujo de Datos
```
[Next.js detecta Entorno (Client vs Server)]
                      ↓
[Inicializa cliente SDK Supabase correspondiente]
                      ↓
[Consulta REST de base de datos despachada a Supabase Cloud]
                      ↓ (Postgres RLS evalúa cookies/JWT de sesión)
[Base de datos responde con JSON de registros sanitizado]
                      ↓
[Next.js hidrata y renderiza componentes de la UI]
```

---

## Base de Datos
* **Esquema Relacional**: Toda la base de datos de Nezus se gestiona bajo el motor PostgreSQL provisto por Supabase.
* **Políticas RLS**: Las tablas declaran políticas restrictivas basadas en la función de sesión `auth.uid()` para aislar los datos privados de favoritos y perfiles.

---

## Endpoints
Este módulo no posee Route Handlers específicos. Es la infraestructura sobre la cual se apoyan los endpoints de API del e-commerce.

---

## Dependencias
* **Módulos de los que depende**: Variables de entorno (`NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`).
* **Módulos que dependen de él**: Todos los módulos de base de datos e interactividad (`Products`, `Cart`, `Checkout`, `Wishlist`, `Authentication`, `Experience Studio`).

---

## UX
No aplica (capa de infraestructura invisible para el usuario).

---

## Accesibilidad
No aplica.

---

## SEO
No aplica.

---

## Rendimiento
* **Optimización**: La inicialización en el navegador utiliza memoización en React (`useMemo`) para garantizar la persistencia de una sola instancia de conexión a Supabase, evitando la sobrecarga de Handshakes TLS en recargas rápidas.
* **Cuello de Botella**: La verificación síncrona en el layout raíz de Next.js sobrecarga el TTFB en las cargas no cacheadas.

---

## Seguridad
* **Key Scopes**: Las claves públicas de cliente (`NEXT_PUBLIC_SUPABASE_ANON_KEY`) solo conceden permisos de lectura pública relacionales. La clave de administración (`SUPABASE_SERVICE_ROLE_KEY`) está estrictamente confinada al entorno de ejecución de servidor (`/app/api/*`), previniendo su fuga al cliente.
* **Vulnerabilidad RLS**: La tabla `studio_scheduled_publishes` tiene políticas RLS mal configuradas que permiten lecturas y escrituras públicas a cualquier cuenta autenticada.

---

## Limitaciones actuales
* La sincronización de cookies en el servidor de Next.js agrega complejidad en la inicialización de cookies de sesión en el middleware de red.
* Carece de integraciones con colas de mensajería asíncronas para el despacho de tareas secundarias (ej. limpieza de drafts).

---

## Riesgos
* Modificaciones manuales o caídas de conectividad con la red de Supabase Cloud dejarán al storefront completo fuera de servicio debido a la dependencia directa de la base de datos para renderizar metadatos e inyectar estilos de temas.

---

## Oportunidades de mejora
* Corregir las políticas RLS en la tabla `studio_scheduled_publishes` para limitar las mutaciones únicamente a administradores verificados.
* Implementar un mecanismo de respaldo (offline fallback) en el storefront que permita cargar una configuración visual por defecto almacenada en memoria si falla la conexión con Supabase.

---

## Archivos relacionados
* `lib/supabase/client.ts`
* `lib/supabase/server.ts`
* `lib/supabase/admin.ts`
* `middleware.ts`

---

## Dependencias técnicas
* `@supabase/ssr` (SDK de integración cliente-servidor)
* `@supabase/supabase-js` (SDK principal de base de datos)

---

## Resumen Ejecutivo
El motor de infraestructura de Supabase en Nezus provee una base de datos relacional y capa de autenticación escalable y segura, con políticas RLS de protección de datos personales. Su inicialización memoizada en cliente evita fugas de red. No obstante, resolver las vulnerabilidades de RLS en las tablas de CMS programados e implementar estrategias de resiliencia ante pérdidas de conexión con la nube son mejoras obligatorias para robustecer la plataforma a nivel Enterprise.
