# Feature: Procesar Pedido (API & Database Transaction)

---

## Objetivo
Implementar el endpoint del servidor `/api/orders` que procesa la transacción de creación de pedidos de forma atómica, validando existencias, calculando importes netos relacionales en base de datos Supabase, y decrementando stock mediante triggers en PostgreSQL.

---

## Contexto
Garantiza que toda compra registrada sea legítima, financieramente consistente y no genere inconsistencias físicas de existencias ante fallas de red.

---

## Referencias
* Product Specification: [order-management.md](file:///c:/Users/Usuario/Desktop/nezus-website-main/.specs/02-product-specifications/order-management.md)
* Technical Design: [checkout.md](file:///c:/Users/Usuario/Desktop/nezus-website-main/.specs/05-technical-design/features/checkout.md)
* Implementation Plan: [00-master-roadmap.md](file:///c:/Users/Usuario/Desktop/nezus-website-main/.specs/06-implementation-plan/00-master-roadmap.md)

---

## Alcance
* **Permitido**: Crear transacciones de base de datos aisladas para insertar la orden (`orders`), asociar los ítems (`order_items`), aplicar cupones de descuento y reducir stock físicamente en `products`.
* **Fuera de Alcance**: Ejecutar conciliaciones bancarias automáticas en este hito (la confirmación es manual por el taller de Nezus posterior al envío del WhatsApp).

---

## Dependencias
* RLS de base de datos (`F1`), Triggers de stock en PostgreSQL (`F2`)

---

## Archivos involucrados
* `[NUEVO]` `app/api/orders/route.ts` (API endpoint de creación de pedidos)
* `[NUEVO]` `supabase/migrations/20260709_decrement_stock.sql` (Migración SQL de triggers)

---

## Flujo esperado
1. El API recibe la petición `POST /api/orders` con datos de cliente y array de IDs de joyas.
2. Inicia bloque de transacción SQL en PostgreSQL.
3. El servidor consulta los precios e inventarios reales omitiendo inputs de cliente.
4. Si hay existencias ➔ inserta fila en `orders` y `order_items`.
5. El trigger `decrement_stock_on_order` descuenta stock y escribe en `inventory_logs`.
6. Si todo tiene éxito ➔ confirma (commit) la transacción y responde con el ticket `NZ-YYYYMMDD-XXXX`.
7. Si falla a mitad ➔ anula (rollback) los cambios y responde con error detallado.

---

## Casos exitosos
* Creación de pedido con stock rebajado y log contable guardado de forma consistente.

---

## Casos de error
* Arete único de stock = 1 comprado concurrentemente por dos usuarios ➔ el segundo usuario recibe un error de "Stock insuficiente" y la base de datos se mantiene intacta.

---

## Estados
* **Offline**: El formulario del cliente bloquea el envío si detecta pérdida de conexión a internet.

---

## Validaciones
* El stock de cada joya solicitada en base de datos debe ser mayor o igual a la cantidad de la orden.
* El total calculado en servidor debe coincidir con el total esperado.

---

## Reglas de negocio
* Seguridad financiera: el total de la orden se recalcula de forma obligatoria con precios relacionales del servidor. No se admiten precios provistos por el navegador.

---

## Requisitos técnicos
* Bloques transaccionales con Supabase JS Client utilizando funciones RPC o transacciones directas controladas del lado del servidor.

---

## Seguridad
* Bypass de políticas RLS para lectura y cálculo relacional privileged de stock mediante uso restrictivo del token administrativo del servidor (Service Role Key).

---

## Performance
* Latencia del API de órdenes menor a 300ms localizando la nube de datos Supabase de forma óptima.

---

## Criterios de aceptación
* [ ] Cero riesgo de registros huérfanos en la base de datos.
* [ ] Se genera el identificador secuencial de orden con formato correcto.

---

## Casos de prueba
* *TC-PP-01*: Validar que forzar un error artificial de red tras insertar la cabecera del pedido no deje registros grabados (Rollback confirmado).

---

## Riesgos
* Bloqueo mutuo de base de datos (Deadlocks) bajo concurrencia masiva. Mitigado usando transacciones cortas y eficientes de base de datos.

---

## Rollback
* Scripts de migración SQL reversa para desinstalar disparadores y revertir tablas de pedidos.

---

## Documentación que debe actualizarse
* `.specs/05-technical-design/database-guidelines.md`

---

## Estado
Ready
