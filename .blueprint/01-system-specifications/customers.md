# Customers

## Estado
Implementado / Base de Datos (El perfil del cliente en base de datos, el panel de control `/perfil` para gestionar direcciones y la sincronización con el historial de pedidos y favoritos están completamente funcionales).

---

## Objetivo
Proveer un espacio privado e identitario para los compradores de Nezus, centralizando el historial de compras anteriores, estados de despachos vigentes, lista de deseos de favoritos y datos pre-configurados de envío para simplificar las compras recurrentes en el checkout.

---

## Descripción General
El módulo Customers administra la experiencia privada del cliente en la ruta `/perfil`. Ofrece tres vistas organizadas: el perfil general con datos de contacto (nombre, celular y dirección predeterminada), la sección de pedidos históricos que extrae los tickets facturados con sus logs de seguimiento del transportista y la galería de favoritos guardados. Si el cliente tiene asignado un rol de administración en la tabla `admin_roles` (o `profiles.role`), el sistema despliega accesos rápidos hacia las herramientas de Experience Studio y paneles de pedidos.

---

## Usuarios
* **Cliente**: Modifica sus datos de dirección, revisa compras pasadas y gestiona favoritos.
* **Administrador**: Consulta perfiles de usuarios registrados, asocia roles de administración y verifica logs de pedidos históricos.
* **Sistema (Auth State Change)**: Vincula sesiones activas con identidades en la tabla `profiles` para aplicar políticas RLS.

---

## Casos de Uso
* **Visualizar Panel del Cliente**: Acceder a la ruta `/perfil` y ver estadísticas resumidas (pedidos totales, favoritos guardados).
* **Actualizar Información de Contacto**: Modificar nombre completo, número de celular de contacto y dirección predeterminada de facturación.
* **Ver Pedidos Históricos**: Listar compras pasadas ordenadas por fecha con indicación del total cobrado y el estado de la compra.
* **Monitorear Despachos Activos**: Acceder a la bitácora de seguimiento de un pedido activo para conocer en qué parte del trayecto se encuentra el paquete.
* **Administrar Favoritos**: Consultar y remover productos directamente desde el grid de favoritos en el perfil.

---

## Flujo Funcional
1. El Cliente inicia sesión en `/login` y navega a `/perfil`.
2. El middleware de Next.js verifica la sesión; si no es válida ➔ redirige inmediatamente al login.
3. Se monta el componente del panel de cliente, y el hook `useAuth` suministra el objeto de sesión activo.
4. El sistema ejecuta una llamada JOIN de base de datos para recuperar:
   * Los registros en `orders` donde `user_id` coincida con la sesión.
   * Los registros en `wishlists` unificados con los detalles de productos.
5. El Cliente edita su número de celular o dirección y clica en "Guardar Datos".
6. Se invoca la función `updateProfile()` provista en el contexto Auth, la cual realiza un update sobre la tabla `profiles` en Supabase.
7. La base de datos valida los permisos mediante políticas RLS y actualiza la fila.
8. La interfaz actualiza el estado y muestra un banner toast confirmando la actualización de los datos del perfil.

---

## Componentes
* **`PerfilContent`** ([app/perfil/page.tsx](file:///c:/Users/Usuario/Desktop/nezus-website-main/app/perfil/page.tsx)): Contenedor del panel. Distribuye las pestañas de navegación (Mis Datos, Pedidos, Favoritos) y gestiona estados de carga.
* **`DatosClienteForm`** ([app/perfil/page.tsx#L120]): Formulario de actualización de dirección, teléfono y nombre completo del comprador.
* **`MisPedidosList`** ([app/perfil/page.tsx#L180]): Tabla que imprime el historial de compras pasadas y enlaces de seguimiento de despachos.

---

## Hooks
* **`useAuth`**: Recupera e interactúa con el perfil de usuario activo y los métodos de actualización.
* **`useWishlist`**: Obtiene y muestra los favoritos del cliente.
* **`useToast`**: Dispara avisos flotantes de actualización de dirección exitosa.

---

## Providers
No aplica (encapsulado en `AuthProvider`).

---

## Contextos
* **`AuthContext`** ([lib/auth-context.tsx](file:///c:/Users/Usuario/Desktop/nezus-website-main/lib/auth-context.tsx)): Contexto principal que almacena el perfil activo (`profile`) y los métodos asociados de actualización de datos de cliente.

---

## Flujo de Datos
```
[Cliente navega a /perfil]
             ↓
[useAuth expone datos de sesión y recupera fila en profiles]
             ↓
[Consultas paralelas a orders y wishlists filtrando por user_id]
             ↓
[React renderiza el panel con pestañas e historial]
             ↓ (Cliente edita dirección y pulsa Guardar)
[updateProfile() ejecuta query UPDATE en Supabase]
             ↓ (PostgreSQL valida permisos RLS)
[Fila en profiles actualizada] ➔ [Toast de confirmación en UI]
```

---

## Base de Datos
* **`profiles`** ([supabase/schema.sql](file:///c:/Users/Usuario/Desktop/nezus-website-main/supabase/schema.sql#L31)): Tabla que extiende los metadatos de autenticación:
  * `id`: UUID (Llave primaria vinculada a `auth.users(id)`).
  * `email`: VARCHAR.
  * `full_name`: VARCHAR (Nombre completo).
  * `phone`: VARCHAR (Número de celular peroncal).
  * `avatar_url`: TEXT.
  * `address`: TEXT (Dirección de envío por defecto).
  * `city`: VARCHAR.
  * `role`: VARCHAR DEFAULT 'customer' (rol del usuario).
  * `updated_at`: TIMESTAMP.
* **`admin_roles`**: Tabla de roles de administración que se enlaza para validar permisos de acceso al back-office.

---

## Endpoints
Este módulo no dispone de Route Handlers dedicados. Las operaciones de actualización de perfil y consultas históricas se procesan directamente mediante peticiones JS SDK de Supabase ejecutadas del lado del cliente.

---

## Dependencias
* **Módulos de los que depende**: `lib/auth-context`, `lib/supabase/client`, `lib/wishlist-context`.
* **Módulos que dependen de él**: `/checkout` (para autocompletar la dirección y datos personales al comprar).

---

## UX
* **Pestañas de Navegación**: Interruptor horizontal minimalista que alterna las secciones con transiciones instantáneas.
* **Historial de Envío**: Visualización interactiva de pedidos en tarjetas con bordes delgados dorados e indicadores del estado de despacho (ej. "En preparación", "Enviado") con colores sutiles.

---

## Accesibilidad
* **Estado actual**: Aceptable. Los formularios del panel utilizan elementos semánticos estándar con validaciones tipadas nativas en el navegador.

---

## SEO
* **Impacto**: La ruta `/perfil` está excluida de forma explícita en el archivo `robots.txt` para evitar la indexación de datos privados de clientes y configuraciones de cuentas por bots de búsqueda.

---

## Rendimiento
* **Optimización**: Las consultas de pedidos e historial se cargan bajo demanda en el cliente tras validar la autenticación, reduciendo el consumo de red en visitas públicas casuales del storefront.

---

## Seguridad
* **Protección RLS**: Las políticas de seguridad en la tabla `profiles` impiden que un usuario lea o altere registros de perfil ajenos (`auth.uid() = id`), limitando el acceso de escritura únicamente al propio cliente o a administradores globales.

---

## Limitaciones actuales
* No cuenta con un gestor de múltiples direcciones de envío guardadas (limitado a una única dirección predeterminada).
* No cuenta con un historial de tarjetas o métodos de pago preferidos almacenados.

---

## Riesgos
* Modificaciones manuales o caídas del listener de autenticación (`onAuthStateChange`) pueden causar que el panel muestre una vista vacía o expulse al usuario de forma inesperada.

---

## Oportunidades de mejora
* Agregar soporte para almacenar múltiples direcciones de entrega estructuradas (ej. "Casa", "Oficina").
* Integrar un visualizador del nivel de lealtad o historial de cupones canjeados por el usuario.

---

## Archivos relacionados
* `app/perfil/page.tsx`
* `lib/auth-context.tsx`
* `supabase/schema.sql`

---

## Dependencias técnicas
* `@supabase/ssr`

---

## Resumen Ejecutivo
El panel de clientes de Nezus unifica de forma simple y funcional la administración de datos, favoritos e historial de compras anteriores en una única vista protegida por RLS. Su enlace nativo con el checkout acelera el proceso de compra de clientes recurrentes mediante autocompletado. Ampliar el sistema para soportar múltiples direcciones de envío y registrar el uso histórico de cupones representa el siguiente paso evolutivo para fortalecer el módulo a nivel corporativo.
