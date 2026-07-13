# Feature: Validación de Cupones (Double Check System)

---

## Objetivo
Implementar el motor de validación de cupones de descuento (Double Check System) que realiza estimaciones cosméticas en tiempo de escritura en el cliente y validaciones atómicas obligatorias contra la zona horaria UTC del servidor de base de datos PostgreSQL, recalculando los subtotales de forma independiente.

---

## Contexto
Permite dinamizar campañas comerciales de marketing stacionales ofreciendo códigos de descuento y salvaguardando al atelier de pérdidas por fraude de manipulación de importes en el navegador.

---

## Referencias
* Product Specification: [cart-checkout.md](file:///c:/Users/Usuario/Desktop/nezus-website-main/.specs/02-product-specifications/cart-checkout.md)
* Technical Design: [campaigns.md](file:///c:/Users/Usuario/Desktop/nezus-website-main/.specs/05-technical-design/features/campaigns.md)
* Implementation Plan: [00-master-roadmap.md](file:///c:/Users/Usuario/Desktop/nezus-website-main/.specs/06-implementation-plan/00-master-roadmap.md)

---

## Alcance
* **Permitido**: Endpoint de validación `/api/coupons/validate`, bitácoras contables de canjes en `coupon_usage` y validación de reglas básicas (totales mínimos, rangos de fecha, estado activo).
* **Fuera de Alcance**: Cupones de descuento anidados o acumulativos múltiples para una misma compra.

---

## Dependencias
* RLS de base de datos (`F1`), APIs transaccionales de stock (`F2`)

---

## Archivos involucrados
* `[NUEVO]` `app/api/coupons/validate/route.ts` (API de validación de cupones)
* `[MODIFICADO]` `features/checkout/coupon-input.tsx` (Componente visual de ingreso de cupones)

---

## Flujo esperado
1. El Cliente tipea `"NEZUS10"` en el checkout.
2. Tras 300ms de tipeo ➔ petición `GET /api/coupons/validate?code=NEZUS10&subtotal=150`.
3. El servidor verifica:
   * Cupón activo en base de datos.
   * Fecha actual UTC dentro del rango de vigencia.
   * Subtotal mayor o igual al mínimo.
4. Responde con el descuento a aplicar.
5. El cliente visualiza el descuento y actualiza el total en pantalla de forma interactiva.
6. Al procesar el pedido ➔ el backend recalcula obligatoriamente el total sin confiar en la estimación previa del cliente, inserta la orden y registra el canje en `coupon_usage`.

---

## Casos exitosos
* Aplicación de un descuento porcentual del 10% sobre una compra válida.

---

## Casos de error
* Cupón caducado ➔ se rechaza la validación expuesta al cliente en un toast beige discreto: *"El código ingresado ha caducado"*.
* Intento de fraude (precio modificado localmente) ➔ el backend cancela la orden final de compra.

---

## Estados
* **Loading**: Caja de texto deshabilitada y spinner fino beige activo durante la validación de red.
* **Success**: Descuento visible en verde oliva o beige e icono de check.
* **Error**: Mensaje explicativo en rojo suave debajo de la caja de texto.

---

## Validaciones
* El código no debe contener caracteres especiales o espacios (regex: `/^[A-Z0-9]+$/`).
* Limitar los intentos de validación (Rate Limiting) a un máximo de 5 intentos por minuto por dirección IP.

---

## Reglas de negocio
* El total de la compra nunca puede ser negativo o nulo tras aplicar un descuento.

---

## Requisitos UX
* Caja de texto de cupones integrada de forma elegante en la columna derecha de resumen de compra, respetando espaciados amplios.

---

## Requisitos técnicos
* Comparación estricta de marcas temporales de cupones usando el tipo de datos `timestamptz` (Timestamp con zona horaria UTC) de PostgreSQL.

---

## Seguridad
* Prevención de ataques de fuerza bruta (brute-forcing) para adivinar códigos mediante el Rate Limiter del API.
* El total cobrado se recalcula en backend de forma inalterable.

---

## Performance
* Coincidencia exacta del código optimizada en PostgreSQL mediante un índice único de tipo B-Tree sobre la columna `code`.

---

## Criterios de aceptación
* [ ] El backend recalcula el total exacto usando los precios reales de base de datos e invalida diferencias de centavos.
* [ ] Se registra el uso del cupón en la tabla `coupon_usage` asociando el ID de orden y el ID de usuario.

---

## Casos de prueba
* *TC-VC-01*: Validar que ingresar un cupón activo pero con subtotal menor al mínimo requerido retorne error de validación descriptivo.

---

## Riesgos
* Modificación de relojes locales del cliente para forzar la vigencia de cupones. Resuelto evaluando únicamente la hora del servidor de base de datos.

---

## Rollback
* Desactivar el API handler `/api/coupons/validate` o desactivar los cupones activos de base de datos.

---

## Documentación que debe actualizarse
* `.specs/05-technical-design/features/campaigns.md`

---

## Estado
Ready
