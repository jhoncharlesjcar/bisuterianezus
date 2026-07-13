# Pruebas Funcionales (01-functional-testing.md)

Este documento detalla los escenarios de prueba funcional que validan los flujos de negocio fundamentales en **Nezus Bisutería**.

---

## 1. Escenario de Checkout y Transacción de Stock
* **Prueba (TC-FN-01)**: Validar compra atómica de joyas exclusivas con stock limitado.
* **Flujo**:
  1. El cliente agrega una pieza única con `stock_quantity = 1` al carrito.
  2. Rellena los datos de envío en el checkout.
  3. Ejecuta la solicitud de pago.
* **Criterios de Aceptación**:
  * La base de datos debe descontar el stock a `0` e inyectar el log de inventario.
  * Intentos simultáneos de otros usuarios para comprar el mismo producto deben devolverse con un error HTTP 409 ("Stock insuficiente") sin generar registros huérfanos en la tabla `orders`.

---

## 2. Escenario de Visual Builder (Experience Studio)
* **Prueba (TC-FN-02)**: Validar el historial inmutable (Deshacer/Rehacer) y persistencia de temas.
* **Flujo**:
  1. La administradora edita el color de acento ocre oro de la tienda.
  2. Presiona Ctrl+Z.
* **Criterios de Aceptación**:
  * El estado debe restaurar el valor de color inicial.
  * El límite máximo de la pila de historial en memoria debe ser de 20 estados.
