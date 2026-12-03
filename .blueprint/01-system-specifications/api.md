# API

## Estado
Implementado / Operativo (Los controladores API de Next.js Route Handlers para creación de órdenes, búsqueda, validación de cupones y revalidación de caché estática están completamente funcionales en el backend).

---

## Objetivo
Proveer interfaces de comunicación HTTP seguras para operaciones críticas que requieren verificación del lado del servidor (tales como transacciones monetarias, validación de reglas de descuento, accesos privilegiados y purgas de caché), evitando exponer claves secretas de base de datos en el cliente.

---

## Descripción General
El módulo API agrupa las rutas de backend construidas bajo la arquitectura de Next.js App Router dentro de `/app/api/`. Estos controladores reciben peticiones `GET` y `POST` en formato JSON, ejecutan validaciones sintácticas y lógicas, interactúan con Supabase utilizando clientes públicos o de administración según corresponda y responden con payloads tipados e indicadores de estado HTTP (status codes).

---

## Usuarios
* **Cliente**: Detona llamadas API automáticas al interactuar con el buscador, validar cupones de descuento o realizar compras en el checkout.
* **Administrador**: Detona llamadas de revalidación de caché al publicar cambios de diseño en Experience Studio.
* **Sistema (API Route Handlers)**: Valida credenciales, comprueba stocks, calcula subtotales financieros y purga memorias de Next.js.

---

## Casos de Uso
* **Registrar Orden (`POST /api/orders`)**: Validar existencias, registrar el pedido en la base de datos de Supabase y retornar el código de ticket final del pedido.
* **Consultar Pedido (`GET /api/orders/[id]`)**: Recuperar detalles de un pedido verificado e hitos del transportista.
* **Validar Cupón (`GET /api/coupons/validate`)**: Evaluar la vigencia de cupones promocionales sobre el subtotal de compra del carrito.
* **Buscar Catálogo (`GET /api/search`)**: Procesar búsquedas de productos aplicando paginaciones, ordenaciones y filtros multicriterio.
* **Iniciar Pago (`POST /api/payments/izypay/session`)**: Generar el formToken de Izypay para un pedido propio o de invitado con token firmado.
* **Confirmar Pago (`POST /api/payments/izypay/verify` e `/ipn`)**: Validar la firma de Izypay y marcar el pedido como pagado (retorno del navegador y notificación servidor a servidor).
* **Lista VIP (`POST /api/waitlist`)**: Registrar el correo de un cliente interesado en un producto "Próximamente".
* **Revalidar Caché (`POST /api/revalidate`)**: Forzar a Next.js a reconstruir las páginas estáticas del storefront para mostrar cambios de diseño de forma inmediata.

---

## Flujo Funcional
1. Un cliente ejecuta una acción interactiva (ej. clica en "Realizar Pedido" en el checkout).
2. Se despacha una petición HTTP `POST` a `/api/orders` con un payload conteniendo los datos de envío y el listado de joyas.
3. El Route Handler de Next.js intercepta la petición:
   * Valida la estructura de campos obligatorios en el cuerpo del request.
   * Inicializa el cliente Supabase Admin para evadir las políticas RLS restrictivas del cliente.
4. Se procesa la transacción insertando la orden principal y recorriendo los ítems de compra.
5. Al completarse las operaciones, se responde con un JSON de éxito conteniendo el número de ticket generado (`status 200`).
6. Si ocurre algún fallo lógico o caída de red ➔ se responde con un JSON detallando la advertencia (`status 400` o `status 500`).
7. El navegador del cliente recibe la respuesta e hidrata la UI correspondiente.

---

## Componentes
Este módulo se compone de archivos controladores de backend (Route Handlers):
* **`/app/api/orders/route.ts`** ([app/api/orders/route.ts](file:///c:/Users/Usuario/Desktop/nezus-website-main/app/api/orders/route.ts)): Handler transaccional de órdenes de compra.
* **`/app/api/orders/[id]/route.ts`** ([app/api/orders/[id]/route.ts](file:///c:/Users/Usuario/Desktop/nezus-website-main/app/api/orders/[id]/route.ts)): Handler seguro de detalle de pedido.
* **`/app/api/search/route.ts`** ([app/api/search/route.ts](file:///c:/Users/Usuario/Desktop/nezus-website-main/app/api/search/route.ts)): API de búsqueda con soporte de filtros relacionales.
* **`/app/api/coupons/validate/route.ts`** ([app/api/coupons/validate/route.ts](file:///c:/Users/Usuario/Desktop/nezus-website-main/app/api/coupons/validate/route.ts)): Validador de cupones de descuento.
* **`/app/api/revalidate/route.ts`** ([app/api/revalidate/route.ts](file:///c:/Users/Usuario/Desktop/nezus-website-main/app/api/revalidate/route.ts)): API de invalidación de caché estática ISR de Next.js.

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
[Cliente despacha petición HTTP a /api/route]
                      ↓
[Route Handler de Next.js intercepta y valida payload]
                      ↓ (Inicializa cliente Supabase)
[Consulta relacional a Supabase o escritura con privilegios Admin]
                      ↓
[Retorna JSON estructurado con status code idóneo (200/400/500)]
                      ↓
[Navegador recibe respuesta y actualiza la UI]
```

---

## Base de Datos
* **`orders`** / **`order_items`**: Escritura atómica en checkout.
* **`products`**: Consulta de precios y stock.
* **`coupons`** / **`coupon_usage`**: Lectura y escritura de auditoría de cupones.

---

## Endpoints
* **`POST /api/orders`**: Entrada: JSON con datos de envío, notas e ítems. Salida: JSON de éxito.
* **`GET /api/orders/[id]`**: Entrada: UUID o número de pedido y, para invitados, `?token=` (HMAC firmado). Salida: Detalle del pedido e ítems.
* **`GET /api/orders/[id]/receipt`**: Entrada: UUID de pedido y `?token=` para invitados. Salida: Comprobante PDF.
* **`POST /api/payments/izypay/session`**: Entrada: `orderId` y `token`. Salida: `formToken`, clave pública y número de pedido.
* **`POST /api/payments/izypay/verify`**: Entrada: formulario `kr-answer`, `kr-hash`, `kr-hash-key` enviado por Izypay. Salida: redirección 303 a `/pedido-confirmado` (o a `/checkout?payment=failed`).
* **`POST /api/payments/izypay/ipn`**: Entrada: notificación IPN de Izypay (firmada con la contraseña REST). Salida: `200 OK` en texto plano.
* **`POST /api/waitlist`**: Entrada: `email`, `productId`, `productName`. Salida: `{ success: true }`. Rate limit 5/min por IP.
* **`GET /api/search`**: Entrada: Parámetros query de filtrado y ordenación. Salida: Listado de joyas y conteo de páginas.
* **`GET /api/coupons/validate`**: Entrada: Código y subtotal. Salida: Detalle de validez y descuento calculado.
* **`POST /api/revalidate`**: Entrada: payload del Database Webhook de Supabase con cabecera `x-supabase-signature` igual a `SUPABASE_WEBHOOK_SECRET`. Salida: Confirmación de revalidación.
* **`GET /api/cron/scheduled-publishes`**: Entrada: cabecera `Authorization: Bearer CRON_SECRET` (Vercel Cron). Salida: número de publicaciones programadas ejecutadas.
* **Panel (`/api/admin/*`)**: `stats`, `products`, `orders`, `coupons`, `reviews`, `users`, `audit`, `waitlist`, `config`, `categories`, `videos`, `generate-seo`, `upload-cloudinary`, `check`. Todos exigen `requireAdmin` (tabla `admin_roles`).

---

## Dependencias
* **Módulos de los que depende**: `lib/supabase/server` (conexión), variables de entorno de seguridad (`SUPABASE_SERVICE_ROLE_KEY`, `REVALIDATE_SECRET`).
* **Módulos que dependen de él**: `CheckoutPage`, `SearchOverlay`, `TiendaContent`, `StudioCanvas` (que consume el endpoint de revalidación).

---

## UX
* **Visuales**: Las peticiones de API actualizan de forma automática los estados de carga de la interfaz, montando spinners de bloqueo o banners de error informativos en base a las respuestas de red recibidas.

---

## Accesibilidad
No aplica (capa de datos invisible para lectores de pantalla).

---

## SEO
* **Impacto**: Los endpoints API de backend están excluidos del rastreo en `robots.txt` para proteger los sockets de red y evitar la indexación de páginas y datos vacíos de la API.

---

## Rendimiento
* **Optimización**: Al ejecutarse en el entorno de servidor (Node.js/Edge), las consultas de base de datos se realizan con mínima latencia de red contra Supabase. Las APIs de lectura implementan paginación para mitigar cargas pesadas.

---

## Seguridad
* **Protección de Credenciales**: La clave secreta de administración de Supabase (`SUPABASE_SERVICE_ROLE_KEY`) se confina al entorno de ejecución aislado del servidor, impidiendo su visibilidad en el navegador de los clientes.
* **Validación de Token de Órdenes**: El endpoint de consulta de pedidos `/api/orders/[id]` implementa validaciones estrictas: las consultas de pedidos de usuarios registrados requieren la sesión del dueño o de un administrador; las de invitados requieren el token HMAC-SHA256 generado en el checkout (`lib/order-token.ts`, secreto `ORDER_TOKEN_SECRET`). El número de orden (`NZ-YYYYMMDD-XXXX`) es predecible y nunca basta por sí solo.

---

## Limitaciones actuales
* **Falta de Transacciones SQL**: La API de pedidos inserta de forma secuencial sin un bloque transaccional, lo que puede causar inconsistencias si la conexión se interrumpe a la mitad.

---

## Riesgos
* Registros inconsistentes de compras en base de datos si ocurre un error inesperado durante el recorrido del bucle de ítems en el servidor.

---

## Oportunidades de mejora
* Agrupar las inserciones del endpoint de pedidos utilizando llamadas RPC transaccionales atómicas en Postgres.

---

## Archivos relacionados
* `app/api/orders/route.ts`
* `app/api/orders/[id]/route.ts`
* `app/api/search/route.ts`
* `app/api/coupons/validate/route.ts`
* `app/api/revalidate/route.ts`

---

## Dependencias técnicas
* `next/server` (primitivos HTTP de servidor)
* `@supabase/supabase-js` (SDK administrativo del servidor)

---

## Resumen Ejecutivo
La API de Nezus proporciona interfaces seguras y optimizadas para procesar las transacciones y búsquedas principales del e-commerce. La inyección de claves de administrador confinadas al servidor y el control de firmas JWT garantizan la confidencialidad de la información. No obstante, la ausencia de bloques transaccionales atómicos en el endpoint de creación de pedidos representa una brecha de fiabilidad que debe resolverse para escalar el backend del e-commerce.
