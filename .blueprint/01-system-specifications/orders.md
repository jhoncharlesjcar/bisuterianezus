# Orders

## Estado
Implementado / Operativo (El endpoint de creación de órdenes `/api/orders`, el controlador de consulta `/api/orders/[id]`, los triggers de stock en base de datos y el flujo de confirmación de pedido por WhatsApp están plenamente funcionales).

---

## Objetivo
Garantizar la persistencia y trazabilidad de las intenciones de compra de los clientes, automatizar el control de existencias en el inventario al concretar ventas, registrar los hitos de despacho y formatear recibos de pago legibles para el procesamiento manual por WhatsApp.

---

## Descripción General
El módulo Orders orquesta el backend transaccional de ventas. Captura los payloads de compra desde el checkout, valida la existencia de existencias, genera un código de ticket único formateado e inserta los datos de envío, cupones de descuento e ítems comprados en la base de datos utilizando privilegios de administrador. Al completarse el registro, provee un panel de confirmación del pedido y genera enlaces dinámicos para notificar al equipo de ventas de Nezus por WhatsApp, asociando además logs de seguimiento para monitorear el despacho físico del paquete.

---

## Usuarios
* **Cliente**: Genera la compra, revisa el recibo final de su orden, contacta a ventas por WhatsApp para pagar y consulta el estado de envío.
* **Administrador**: Revisa el listado de pedidos pendientes, verifica transferencias bancarias y actualiza los estados de envío.
* **Sistema (Route Handler / DB Triggers)**: Genera códigos únicos, procesa inserciones en cascada, reduce el stock físico de joyas y registra logs de auditoría de inventario.

---

## Casos de Uso
* **Procesar Orden (API)**: Validar importes e insertar registros en las tablas de órdenes de la base de datos.
* **Generar Ticket Único**: Crear números de pedido que cumplan con la nomenclatura corporativa.
* **Decrementar Inventario**: Reducir de manera automática el stock de los productos comprados al momento de registrar el pedido.
* **Loguear Seguimiento**: Registrar hitos históricos en la bitácora de envío cuando cambia el estado de la compra.
* **Consultar Detalle de Orden (API)**: Cargar la información e hitos de despacho de un pedido mediante su ID o número de orden.

---

## Flujo Funcional
1. El Checkout despacha un payload `POST` con los datos de compra a `/api/orders`.
2. La API del servidor valida los campos del destinatario y la presencia de ítems en el carrito.
3. Se genera un código de ticket único concatenando el prefijo de marca, la fecha actual y un sufijo aleatorio de 4 dígitos (ej. `NZ-20260709-3245`).
4. Se inicializa el cliente Supabase Admin (`createAdminClient`) con la clave segura `service_role` de servidor, evadiendo las políticas RLS restrictivas para usuarios invitados.
5. Se inserta el registro principal del pedido en la tabla `orders` (capturando subtotales, portes, dirección y estado inicial `pending`).
6. Si se aplicó un cupón promocional ➔ se registra la fila de consumo de descuento en `coupon_usage` e incrementa su contador.
7. Se recorren los ítems de compra insertándolos uno a uno en la tabla `order_items` con referencias de precio estáticas del catálogo actual.
8. Al insertarse cada fila en `order_items`, el motor PostgreSQL dispara el trigger `decrement_stock_on_order()`:
   * Resta la cantidad comprada al stock actual del producto en `products`.
   * Inserta un registro de auditoría en la tabla `inventory_logs` con el tipo `'sale'`.
9. La API responde con éxito devolviendo `{ success: true, orderNumber }` ➔ el Checkout redirige al cliente a `/pedido-confirmado?order=NZ-...`.
10. `PedidoConfirmadoPage` borra los ítems locales de la bolsa de compras en el navegador y recupera los datos del pedido en base de datos.
11. Se renderiza la lista de artículos y un botón prominente de pago por WhatsApp: al pulsarlo, se abre una ventana a WhatsApp web pre-cargando un mensaje estructurado con el desglose de productos y el número de orden generado para que el comprador envíe su comprobante de pago.

---

## Componentes
Este módulo combina controladores de backend y vistas de storefront:
* **`/app/api/orders/route.ts`** ([app/api/orders/route.ts](file:///c:/Users/Usuario/Desktop/nezus-website-main/app/api/orders/route.ts)): Handler API de registro de órdenes y cupones.
* **`/app/api/orders/[id]/route.ts`** ([app/api/orders/[id]/route.ts](file:///c:/Users/Usuario/Desktop/nezus-website-main/app/api/orders/[id]/route.ts)): Handler API de consulta y validación de seguridad de pedidos.
* **`ConfirmacionContent`** ([app/pedido-confirmado/page.tsx](file:///c:/Users/Usuario/Desktop/nezus-website-main/app/pedido-confirmado/page.tsx)): Interfaz de confirmación y generación de mensajes para WhatsApp.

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
[POST /api/orders con Payload de Checkout]
                    ↓ (Valida campos en servidor)
[Genera número de ticket NZ-YYYYMMDD-XXXX]
                    ↓ (Inicia createAdminClient)
[Supabase: INSERT en orders ➔ INSERT en order_items]
                    ↓ (Postgres SQL triggers)
[Actualiza products.stock_quantity] ➔ [Escribe fila en inventory_logs]
                    ↓
[Retorna orderNumber] ➔ [Redirige a /pedido-confirmado]
                    ↓ (Cliente clica en Botón WhatsApp)
[Abre WhatsApp con mensaje formateado de recibo de compra]
```

---

## Base de Datos
* **`orders`**: Almacena datos generales, importes, estado del pago, dirección y cupón.
* **`order_items`**: Almacena las joyas, cantidades y precios capturados en la orden.
* **`order_tracking`**: Bitácora de seguimiento de despachos vinculada por `order_id`.
* **Triggers de base de datos**:
  * `decrement_stock`: Dispara `decrement_stock_on_order()` en inserciones sobre `order_items`.
  * `order_status_tracking`: Dispara `create_order_tracking_on_status_change()` al alterar el campo `status` en la tabla `orders` para registrar hitos históricos.

---

## Endpoints
* **`POST /api/orders`**: Crea pedidos y registra uso de cupones.
* **`GET /api/orders/[id]`**: Obtiene el estado detallado y la bitácora de seguimiento de un pedido. Implementa validación de seguridad: las cuentas registradas requieren JWT de sesión coincidente (o permisos de administración); las órdenes creadas como invitados requieren un parámetro query de validación (`token`) encriptado generado en la creación del pedido.

---

## Dependencias
* **Módulos de los que depende**: `lib/supabase/server` (admin client), `lib/utils` (formateadores).
* **Módulos que dependen de él**: `/checkout` (llama a la creación), `/perfil` (lista las compras históricas del cliente).

---

## UX
* **Pedido Confirmado**: Pantalla de éxito con un check animado dorado, listado limpio de ítems con miniaturas y precios individuales, información detallada de la dirección de entrega e instrucciones claras paso a paso para completar el pago. El botón de WhatsApp resalta en verde para llamar la atención del usuario.

---

## Accesibilidad
* **Estado actual**: Aceptable. La tabla de recibo final utiliza etiquetas semánticas standard. Se requiere añadir descripciones alternativas dinámicas a las fotos miniatura de los productos adquiridos.

---

## SEO
* **Impacto**: La página de confirmación de pedido `/pedido-confirmado` está bloqueada en `robots.txt` para proteger datos de facturación e información confidencial de clientes contra motores de búsqueda.

---

## Rendimiento
* **Optimización**: Al utilizar la conexión directa a la base de datos de Supabase mediante Server API, las consultas se ejecutan en menos de 100ms. Sin embargo, realizar inserciones unitarias e independientes en bucle para `order_items` sin un bloque de transacción integrado puede causar retrasos mínimos de red.

---

## Seguridad
* **Bypass Seguro**: Utiliza `service_role` únicamente en el entorno aislado del servidor, protegiendo las políticas RLS del cliente de ser alteradas.
* **Autorización de Consulta**: El endpoint `GET /api/orders/[id]` bloquea consultas no autorizadas, impidiendo que usuarios curioseen identificadores de pedidos de otros clientes.

---

## Limitaciones actuales & Deuda Técnica
* **Inexistencia de Transacciones SQL**: La API inserta secuencialmente en `orders` y luego en `order_items`. Si un fallo de red o base de datos interrumpe la ejecución a la mitad, la orden se crea sin joyas asociadas, dejando un registro inservible e inconsistencias de stock en el inventario.

---

## Riesgos
* Registros de compras huérfanas en base de datos si ocurre un error inesperado de red durante el recorrido del bucle de ítems en el servidor.

---

## Oportunidades de mejora
* Migrar las escrituras secuenciales del Route Handler a una función RPC de base de datos segura en Postgres que agrupe las transacciones en bloques atómicos (`BEGIN ... COMMIT`).
* Integrar un generador de PDFs de facturas digitales descargables directamente desde el storefront.

---

## Archivos relacionados
* `app/api/orders/route.ts`
* `app/api/orders/[id]/route.ts`
* `app/pedido-confirmado/page.tsx`
* `supabase/schema.sql` (triggers de stock)

---

## Dependencias técnicas
* `@supabase/supabase-js` (SDK administrativo del servidor)

---

## Resumen Ejecutivo
El sistema de pedidos de Nezus proporciona un flujo de compra robusto e integrado con procesos logísticos y reducciones automatizadas de inventario en base de datos. La confirmación e interacción directa por WhatsApp minimiza costes y fricción de cobros, y cuenta con protecciones de acceso adecuadas. Sin embargo, la falta de transacciones SQL atómicas en la API de órdenes expone a la plataforma a registros inconsistentes en compras concurrentes, representando una mejora arquitectónica crítica para escalar el e-commerce.
