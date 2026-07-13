# Feature: Checkout & Orders Transactional Flow

## Objetivo técnico
Implementar un flujo de transacciones de un solo paso robusto y seguro que valide de forma atómica en el servidor los precios, stocks e impuestos aplicados, registre el pedido en base de datos e inicie el contacto directo de WhatsApp de forma integrada.

---

## Arquitectura propuesta
Se propone un patrón **Transaccional Servidor-Bypass**:
* **Formulario del Navegador (Cliente)**: Captura direcciones peruanas (Departamento/Provincia/Distrito) y valida formatos sintácticos.
* **Procesador de Pedidos de API (Servidor)**: Handler aislado de red que recibe los identificadores de joyas y realiza una consulta privilegiada interna omitiendo políticas RLS para calcular subtotales y existencias de stock reales en base de datos. Si se aprueba, realiza la inserción de la orden y decrementa existencias de forma atómica mediante triggers lógicos de PostgreSQL.

---

## Responsabilidades
* **One-Step Form Controller (Client)**: Validar campos obligatorios, sincronizar datos con el perfil de usuario y administrar métodos de pago.
* **Transaction Route Handler (Server)**: Validar inventarios, aplicar descuentos promocionales validados y consolidar la transacción.
* **Database Triggers Agent**: Descontar de forma atómica el stock en la tabla de productos y generar la bitácora de seguimiento.

---

## Flujo técnico
1. El Cliente clica "Realizar Pedido" ➔ el formulario se bloquea y se despacha un payload HTTP `POST` a `/api/orders`.
2. El Servidor intercepta la petición:
   * Valida existencias físicas de las joyas elegidas.
   * Calcula el total neto (subtotal de precios de base de datos + costes de envío - descuento de cupón).
3. Si el cálculo difiere del total enviado por el navegador ➔ se cancela y responde con error de integridad.
4. Si coincide ➔ se inserta la fila principal en `orders` y los ítems en `order_items` de forma secuencial.
5. El trigger `decrement_stock_on_order` en PostgreSQL reduce el campo `stock_quantity` de los productos de forma autónoma.
6. El trigger `order_status_tracking` añade la primera línea a la bitácora: *"Pedido registrado en espera de pago."*
7. Se responde al cliente con el código de ticket `NZ-YYYYMMDD-XXXX` y se le redirige a la pantalla de confirmación.

---

## Dependencias
* **Dominios Requeridos**: Módulo de Carrito (para lectura de joyas), Autenticación de Cuentas (para autocompletado de perfiles), Campañas (para auditoría de cupones).

---

## Riesgos técnicos
* Inconsistencias de inventario si una inserción falla a mitad del bucle. Se mitiga mediante validaciones de stock previas en el servidor y re-evaluaciones transaccionales en PostgreSQL.

---

## Estrategia de escalabilidad
El flujo transaccional y el cálculo de costes de envío se aíslan en funciones helper puras en el backend, permitiendo incorporar pasarelas de pago automatizadas (Tarjetas de Crédito, pasarelas web locales) en el futuro sin modificar la arquitectura relacional básica de pedidos de Nezus.

---

## Estrategia de rendimiento
Las peticiones transaccionales se procesarán de forma atómica en el servidor Node.js/Edge localizando la base de datos de Supabase con mínima latencia de red, garantizando respuestas en milisegundos.

---

## Estrategia de seguridad
* **Bypass Seguro**: Las inserciones transaccionales evaden RLS utilizando la clave secreta de administración confinada estrictamente al servidor, impidiendo que usuarios muten stock de forma directa en el cliente.
* **Validación de Token de Consulta**: La lectura posterior de los hitos del pedido `/api/orders/[id]` exige la validación del JWT de cliente o un token hash cifrado de invitado generado dinámicamente en el checkout.

---

## Estrategia de recuperación ante errores
Si ocurre un error de stock o red en la inserción ➔ el Servidor detiene la transacción, responde con un código de error claro y el formulario de checkout se desbloquea en el cliente exponiendo el motivo de forma amigable (ej. *"Aretes Octágono se han agotado en este instante"*), preservando la bolsa intacta.

---

## Estrategia de mantenimiento
El libro contable de existencias (`inventory_logs`) permite reconstruir el historial físico de stock ante inconsistencias, registrando logs detallados de cada venta y devolución.

---

## Consideraciones futuras
* Conectar de forma directa el despachador de pedidos con servicios logísticos automatizados de Olva Courier para la generación inmediata de guías de envío.
