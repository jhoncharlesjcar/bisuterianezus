# Wishlist

## Estado
Implementado / Base de Datos (El sistema de favoritos sincronizado de forma persistente con la base de datos de Supabase y el hook reactivo de consulta `useWishlist` están completamente funcionales).

---

## Objetivo
Permitir a los usuarios registrados guardar una lista personalizada de sus joyas favoritas para facilitar su posterior revisión o compra, persistiendo esta selección de forma remota a través de múltiples sesiones y dispositivos.

---

## Descripción General
El módulo Wishlist funciona bajo un esquema relacional remoto. Los clientes añaden joyas a sus favoritos haciendo clic en el icono del corazón en las tarjetas de producto o en la ficha de detalle. Los datos se persisten en la tabla `wishlists` en Supabase. Si el cliente no ha iniciado sesión, el sistema bloquea la acción y le invita a ingresar a su cuenta. El estado se distribuye reactivamente en toda la interfaz para pintar los iconos de corazón de color rojo si la joya ya está guardada.

---

## Usuarios
* **Cliente**: Guarda y elimina joyas de su lista de deseos; explora su lista en el panel de perfil.
* **Sistema (WishlistProvider)**: Valida la sesión activa, ejecuta llamadas asíncronas de inserción y borrado contra Supabase, y mantiene actualizado el contador del menú.

---

## Casos de Uso
* **Agregar a Favoritos**: Vincular una joya a la lista de deseos del usuario en la base de datos.
* **Eliminar de Favoritos**: Romper el vínculo y borrar el registro de favoritos en la base de datos.
* **Verificar Presencia**: Evaluar reactivamente si una joya ya forma parte de los favoritos del cliente para alterar el color del icono en la UI.
* **Listar Favoritos**: Recuperar en el panel de cliente todos los productos guardados por el usuario actual.

---

## Flujo Funcional
1. El Cliente hace clic en el icono de corazón de un producto.
2. El componente verifica si el objeto `user` de la sesión está activo:
   * **Inactivo**: Bloquea el flujo y dispara un aviso toast: "Inicia sesión para guardar favoritos".
   * **Activo**: Continúa al paso 3.
3. Se invoca la función de validación `isInWishlist(product.id)`:
   * **No está**: Ejecuta `addToWishlist(product)`. Envía un insert de fila `(user_id, product_id)` a la tabla `wishlists` y agrega el item en la lista local de React.
   * **Ya está**: Ejecuta `removeFromWishlist(product.id)`. Envía un delete de la fila coincidente y remueve el item de la lista local de React.
4. El cambio en la base de datos se completa ➔ se actualiza la interfaz, cambiando el color del corazón en la tarjeta a rojo (añadido) o transparente (removido).

---

## Componentes
Este módulo no tiene componentes visuales de página propios; opera embebido como un elemento interactivo (botón de corazón) en:
* **`ProductCard`** ([features/products/product-card.tsx](file:///c:/Users/Usuario/Desktop/nezus-website-main/features/products/product-card.tsx)): Botón flotante superior derecho de las fotos del catálogo.
* **`ProductDetails`** ([features/products/product-details.tsx](file:///c:/Users/Usuario/Desktop/nezus-website-main/features/products/product-details.tsx)): Botón de favorito integrado junto al botón principal de añadir al carrito.
* **`PerfilPage`** ([app/perfil/page.tsx](file:///c:/Users/Usuario/Desktop/nezus-website-main/app/perfil/page.tsx)): Sección dedicada del panel del cliente para mostrar el grid de sus piezas favoritas.

---

## Hooks
* **`useWishlist`** ([lib/wishlist-context.tsx](file:///c:/Users/Usuario/Desktop/nezus-website-main/lib/wishlist-context.tsx)): Hook para la manipulación y lectura de favoritos en el cliente.

---

## Providers
* **`WishlistProvider`** ([lib/wishlist-context.tsx](file:///c:/Users/Usuario/Desktop/nezus-website-main/lib/wishlist-context.tsx)): Encapsula los estados de consulta y mutación de favoritos, conectándose con el ciclo de vida de autenticación.

---

## Contextos
* **`WishlistContext`**: Provee acceso a funciones y variables de favoritos (`items`, `loading`, `itemCount`, etc.).

---

## Flujo de Datos
```
[Cliente clica en Corazón de Joya]
                ↓ (useAuth valida sesión de usuario)
[Usuario Autenticado]
                ↓ (useWishlist evalúa isInWishlist)
[Llamada API a Supabase: INSERT o DELETE en 'wishlists']
                ↓
[Base de datos responde éxito]
                ↓
[Actualiza state React 'items' en WishlistProvider]
                ↓
[Icono de corazón cambia de estado visual en la UI]
```

---

## Base de Datos
* **`wishlists`** ([supabase/schema.sql](file:///c:/Users/Usuario/Desktop/nezus-website-main/supabase/schema.sql#L248)): Tabla relacional:
  * `id`: UUID (Llave primaria).
  * `user_id`: UUID (Referencia a `auth.users(id)`).
  * `product_id`: UUID (Referencia a `products(id)`).
  * `created_at`: TIMESTAMP.
  * **Restricción de valor único**: `UNIQUE(user_id, product_id)` para impedir registros duplicados de favoritos de un mismo usuario sobre una misma joya.

---

## Endpoints
Este módulo no dispone de API handlers dedicados en Next.js. Las transacciones se realizan directamente mediante llamadas de base de datos desde el navegador utilizando el SDK de Supabase.

---

## Dependencias
* **Módulos de los que depende**: `lib/supabase/client`, `lib/auth-context` (para comprobar identidad).
* **Módulos que dependen de él**: `ProductCard` y `ProductDetails` (para habilitar o deshabilitar favoritos).

---

## UX
* **Visuales**: El icono del corazón cambia a relleno rojo con bordes del mismo color cuando la pieza está guardada. Se despliega una transición de escala discreta al hacer clic.
* **Notificaciones**: Avisos tipo toast flotantes en el centro superior de la pantalla confirmando la inserción o remoción de favoritos de forma textual.

---

## Accesibilidad
* **Estado actual**: Aceptable. Los botones de favorito cuentan con la etiqueta de descripción `aria-label="Añadir a favoritos"` y responden al foco de navegación por teclado (`focus-visible`).

---

## SEO
No aplica.

---

## Rendimiento
* **Optimización**: Al cargar la lista de favoritos en `WishlistProvider`, se ejecuta una consulta con unión relacional directa (`.select("*, product:products(*)")`). Esto evita problemas de consulta N+1 al traer los detalles de las joyas de favoritos en un único bloque de red.

---

## Seguridad
* **Políticas RLS**: Habilitadas de forma estricta. La política de base de datos `Users can manage own wishlist` verifica que el ID del creador coincida con el ID autenticado (`auth.uid() = user_id`), impidiendo que un usuario altere o lea la lista de favoritos de otro cliente.

---

## Limitaciones actuales
* No soporta favoritos para usuarios invitados (no registrados).
* No cuenta con carpetas o categorizaciones internas dentro de los favoritos (ej. "Favoritos de Oro", "Favoritos de Plata").

---

## Riesgos
* Modificaciones de IDs o bajas de productos en catálogo pueden dejar referencias rotas si no se aplica correctamente el borrado en cascada en la base de datos (`ON DELETE CASCADE` configurado correctamente en el esquema).

---

## Oportunidades de mejora
* Permitir a usuarios invitados añadir favoritos temporales guardados en `localStorage` antes de invitarles a registrarse.

---

## Archivos relacionados
* `lib/wishlist-context.tsx`
* `supabase/schema.sql`
* `features/products/product-card.tsx`

---

## Dependencias técnicas
* `@supabase/ssr`

---

## Resumen Ejecutivo
El módulo Wishlist de Nezus implementa una arquitectura relacional sólida con políticas RLS de seguridad e índices de valor únicos configurados correctamente. Gracias a la llamada JOIN unificada del proveedor, el rendimiento de carga evita ineficiencias de red. La introducción de soporte de favoritos locales para invitados representa la principal oportunidad para reducir el abandono de usuarios no registrados en el storefront.
