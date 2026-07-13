# Database

## Estado
Implementado / Operativo (La base de datos relacional PostgreSQL provista por Supabase está completamente funcional con todas sus tablas, índices, llaves foráneas y triggers de automatización operativos).

---

## Objetivo
Garantizar el almacenamiento persistente, estructurado y consistente de toda la información transaccional y visual de Nezus, aplicando reglas lógicas directamente en la base de datos (triggers) y controlando la seguridad de los accesos a nivel de fila (RLS).

---

## Descripción General
El motor de base de datos es el núcleo de persistencia del sistema. Funciona bajo el motor relacional PostgreSQL alojado en Supabase Cloud. Además de almacenar tablas estructuradas (catálogo, compras, usuarios y CMS), incorpora funciones disparadoras (SQL Triggers) que resuelven de forma autónoma el control de inventario y el registro de bitácoras de envío al alterarse los registros, garantizando la consistencia de los datos independientemente de los fallos de red del cliente.

---

## Usuarios
* **Administrador**: Realiza modificaciones sobre los inventarios y configuraciones a través del CMS.
* **Cliente**: Lee catálogos y escribe favoritos y pedidos.
* **Sistema (Supabase SDK / Postgres Engine)**: Valida restricciones, ejecuta triggers de automatización y filtra los accesos utilizando las políticas RLS.

---

## Casos de Uso
* **Persistir Transacciones**: Escribir de forma segura órdenes de compra, cupones canjeados e inventarios de joyas.
* **Automatizar Inventario**: Reducir de manera automática la existencia de stock físico al confirmarse compras.
* **Seguimiento de Despachos**: Registrar hitos de envío de forma autónoma al cambiar el estado del pedido.
* **Aislar Datos de Clientes**: Impedir mediante políticas RLS que usuarios consulten registros personales ajenos.

---

## Flujo Funcional
1. Se recibe una consulta de lectura o escritura en el motor de base de datos (despachada por el cliente de Supabase).
2. El procesador de PostgreSQL evalúa la sesión del usuario (`auth.uid()`) y verifica las políticas de Row Level Security (RLS) de la tabla correspondiente:
   * Si no cumple la regla de acceso ➔ se bloquea y retorna un error de autorización.
   * Si cumple la regla ➔ se procede a la ejecución de la consulta.
3. Al ejecutar la consulta, si se trata de una inserción en la tabla `order_items` (compras de productos) ➔ se dispara automáticamente la función trigger `decrement_stock_on_order()`:
   * Descuenta la cantidad comprada de la columna `stock_quantity` en `products`.
   * Inserta una fila en la tabla de auditoría `inventory_logs` con el tipo `'sale'`.
4. Si se actualiza el campo `status` de un pedido en la tabla `orders` ➔ el trigger `order_status_tracking` detecta el cambio:
   * Ejecuta `create_order_tracking_on_status_change()`.
   * Inserta un nuevo hito de envío en `order_tracking` con textos formateados correspondientes al nuevo estado (ej. "En preparación", "Enviado").
5. La base de datos guarda los cambios en disco y retorna el resultado exitoso.

---

## Componentes
Este módulo no dispone de interfaces de cliente; opera a nivel de scripts estructurados de base de datos:
* **`supabase/schema.sql`** ([supabase/schema.sql](file:///c:/Users/Usuario/Desktop/nezus-website-main/supabase/schema.sql)): Define las tablas de catálogo, pedidos, cupones, perfiles de clientes, valoraciones, favoritos, logs de inventario y triggers automatizados.
* **`supabase/studio_schema.sql`** ([supabase/studio_schema.sql](file:///c:/Users/Usuario/Desktop/nezus-website-main/supabase/studio_schema.sql)): Define las tablas del CMS visual (studio_config, studio_drafts, studio_versions, studio_themes, studio_media).
* **`supabase/studio_scheduled_publishes.sql`** ([supabase/studio_scheduled_publishes.sql](file:///c:/Users/Usuario/Desktop/nezus-website-main/supabase/studio_scheduled_publishes.sql)): Define las tablas de automatización de publicaciones programadas del CMS.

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
[Petición de Escritura/Lectura HTTP a Supabase REST]
                        ↓
[Motor PostgreSQL evalúa autenticación RLS]
                        ↓
[Ejecuta Transacción SQL en la tabla]
                        ↓ (Detona SQL Triggers automáticos)
[Postgres ejecuta decrement_stock_on_order() / order_status_tracking()]
                        ↓
[Guarda datos en disco relacional y responde con éxito]
```

---

## Base de Datos (Estructura de Tablas)
El esquema relacional cuenta con las siguientes tablas:
* **Catálogo**: `products`, `categories`.
* **Compras**: `orders`, `order_items`, `order_tracking`.
* **Interacción**: `reviews`, `review_votes`, `wishlists`, `coupons`, `coupon_usage`.
* **Identidad**: `profiles`, `admin_roles`.
* **CMS**: `studio_config`, `studio_drafts`, `studio_versions`, `studio_themes`, `studio_media`, `studio_scheduled_publishes`.
* **Auditoría**: `inventory_logs`.

---

## Endpoints
No aplica (acceso directo a nivel relacional de base de datos).

---

## Dependencias
* **Módulos de los que depende**: Motor relacional de PostgreSQL provisto por Supabase Cloud.
* **Módulos que dependen de él**: Todos los módulos lógicos y API de la aplicación (`Products`, `Cart`, `Checkout`, `Orders`, `Wishlist`, `Authentication`, `Experience Studio`).

---

## UX
No aplica.

---

## Accesibilidad
No aplica.

---

## SEO
No aplica.

---

## Rendimiento
* **Optimización**: Incorpora índices únicos de coincidencia rápida sobre campos clave (`slug` en productos y categorías, `code` en cupones). Las llaves foráneas cuentan con índices relacionales para acelerar las operaciones de unión (JOIN).
* **Cuello de Botella**: La verificación síncrona en el layout raíz de Next.js sobrecarga el TTFB en las cargas no cacheadas.

---

## Seguridad (Auditoría de Políticas RLS)
* **Políticas Correctas**:
  * `profiles`: Lectura y escritura restringidas al usuario propietario (`auth.uid() = id`).
  * `wishlists`: Lectura y escritura limitada al creador (`auth.uid() = user_id`).
  * `studio_config` / `studio_drafts` / `studio_versions`: Mutaciones bloqueadas únicamente a usuarios administradores.
* **Políticas Vulnerables**:
  * `studio_scheduled_publishes`: Permite lectura y escritura a cualquier usuario autenticado (`TO authenticated`), lo que representa un riesgo de seguridad crítico.

---

## Limitaciones actuales
* La base de datos carece de la definición y script de migración SQL para la tabla `studio_pages` consultada en los Server Actions de Next.js.

---

## Riesgos
* Caídas de base de datos debido a saturaciones en las conexiones simultáneas bajo tráfico concurrente pesado.

---

## Oportunidades de mejora
* Agregar la definición y script SQL para la tabla `studio_pages`.
* Corregir las políticas RLS en la tabla de publicaciones programadas para mitigar la brecha de seguridad.

---

## Archivos relacionados
* `supabase/schema.sql`
* `supabase/studio_schema.sql`
* `supabase/studio_scheduled_publishes.sql`

---

## Dependencias técnicas
* PostgreSQL 15+ (motor de base de datos)

---

## Resumen Ejecutivo
La base de datos relacional de Nezus provee una estructura de datos estable y consistente respaldada por índices rápidos y automatizaciones automatizadas (triggers) de stock y seguimiento. Cuenta con políticas RLS robustas para la privacidad de perfiles y favoritos, aunque requiere corregir vulnerabilidades de autorización en la tabla de publicaciones programadas e incorporar esquemas de migración ausentes para garantizar escalabilidad a nivel Enterprise.
