# Feature: Campaigns & Coupons

## Objetivo técnico
Implementar un sistema de cupones de descuento y banners promocionales robusto que valide las condiciones comerciales (límites, fechas, compras mínimas) del lado del servidor de forma consistente y segura.

---

## Architecture propuesta
Se propone una estructura de **Validación Servidor-Cliente (Double Check)**:
* **Cliente**: Valida sintácticamente el código de cupón e invoca la API para obtener estimaciones de descuento en el subtotal en tiempo de tipeo.
* **Servidor**: El Route Handler `/api/coupons/validate` y la API transaccional de órdenes re-evalúan de forma obligatoria e independiente la totalidad de restricciones (fechas, uso personal, total acumulado, estado activo) de la base de datos Supabase, recalculando el descuento.

---

## Responsabilidades
* **Coupon Manager UI**: Formulario de introducción del código de cupón en checkout y despliegue del toast con el descuento.
* **Validator API Handler**: Endpoint de validación relacional de cupones en base de datos.
* **Audit Database Tables**: Tablas `coupons` (definiciones) y `coupon_usage` (registro inalterable de canjes).

---

## Flujo técnico
1. El Cliente escribe `"NEZUS10"` en el checkout ➔ se despacha una consulta `GET /api/coupons/validate?code=NEZUS10&subtotal=150`.
2. El Servidor valida el código consultando la base de datos:
   * Comprueba que `active = true`.
   * Comprueba que la fecha de servidor esté entre `starts_at` y `expires_at`.
   * Verifica que `subtotal` sea mayor o igual a `minimum_order_amount`.
3. Si el cupón es válido ➔ responde con el tipo de descuento (porcentual/fijo) y la reducción en soles.
4. El checkout del cliente aplica el descuento de forma interactiva en la columna derecha.
5. Al confirmarse el pedido en el checkout ➔ el Servidor inserta de forma atómica una fila en `coupon_usage` asociando el ID de la orden y del usuario autenticado para auditar el canje.

---

## Dependencias
* **Dominios Requeridos**: Módulo de Checkout y Pedidos (para la validación transaccional final), Base de datos relacional (tablas de cupones y canjes).

---

## Riesgos técnicos
* Inconsistencias de zona horaria si las fechas de inicio/expiración de cupones se comparan usando la hora local del dispositivo del cliente en lugar de la hora estándar del servidor de base de datos. Se mitiga comparando de forma exclusiva contra la marca temporal `timezone UTC` de PostgreSQL.

---

## Estrategia de escalabilidad
La tabla de cupones admite incorporar reglas de descuento dinámicas complejas (ej. promociones 2x1, envío gratuito integrado, descuentos específicos para distritos seleccionados) mediante la inyección de esquemas JSON estructurados en las columnas de la tabla.

---

## Estrategia de rendimiento
La validación de cupones se realiza en milisegundos mediante la indexación única de tipo B-Tree sobre la columna de código (`code`) en la base de datos, optimizando las consultas de coincidencia exacta.

---

## Estrategia de seguridad
* **Bypass de Precios**: El backend recalcula y valida el descuento de forma obligatoria durante el procesamiento del pedido final, impidiendo que clientes muten los importes de descuento simulando respuestas de éxito ficticias de la API en el navegador.
* **Límite de Canjes por IP**: Se limitan los intentos de adivinación de cupones (brute-forcing) mediante rate limits sobre el endpoint de validación.

---

## Estrategia de recuperación ante errores
Si falla la validación o cae la conexión de red ➔ el sistema anula el descuento del subtotal, informa visualmente al cliente el motivo en color beige suave y restaura el total de compra original para evitar pérdidas financieras por fallos técnicos.

---

## Estrategia de mantenimiento
El listado de canjes en `coupon_usage` permite auditar y verificar el historial de promociones de Nezus, asegurando reportes financieros consistentes de ventas.

---

## Consideraciones futuras
* Habilitar la creación automática de cupones de descuento personalizados de un solo uso para clientes registrados en fechas de cumpleaños.
