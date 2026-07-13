# Campaign System

## Estado
Implementado / Parcial (La validación de cupones de descuento mediante Route Handlers y el registro de uso están completamente operativos en base de datos y checkout; las banners promocionales dinámicos con temporizador y plantillas visuales están parcialmente integrados).

---

## Objetivo
Potenciar el incremento de ventas y rotación de stock en fechas comerciales clave (Black Friday, Navidad, Día de la Madre) proveyendo mecanismos flexibles de descuento porcentual o fijo, alertas visuales destacadas y contadores regresivos de urgencia.

---

## Descripción General
El módulo Campaign System unifica las herramientas promocionales de Nezus. Se apoya en tres pilares: cupones de descuento validados en tiempo real mediante el endpoint `/api/coupons/validate`, colecciones comerciales dinámicas que redirigen al catálogo (ej. "Edición Limitada") y banners especiales configurados desde el CMS (como `OctagonCollection` y popups informativos de suscripción). En conjunto, automatizan las deducciones financieras sobre el subtotal de compra antes del checkout.

---

## Usuarios
* **Cliente**: Visualiza banners promocionales, copia cupones activos e introduce códigos en el checkout para obtener deducciones.
* **Administrador**: Crea cupones, define fechas de vigencia, establece importes mínimos de compra, límites de uso y activa banners publicitarios.
* **Sistema (Validate API)**: Valida la elegibilidad de los cupones en base a fecha, stock de uso, límites por usuario y subtotal mínimo.

---

## Casos de Uso
* **Crear Cupón Promocional**: Registrar un nuevo código de descuento (fijo o porcentual) con sus respectivas reglas en base de datos.
* **Validar Código de Descuento (API)**: Comprobar la vigencia de un cupón al escribirlo en el checkout.
* **Aplicar Deducción**: Restar el descuento calculado (aplicando topes máximos si es porcentual) sobre el total a pagar del pedido.
* **Mostrar Banner Especial (`OctagonCollection`)**: Visualizar una cuadrícula de banners promocionales con geometrías y links directos a campañas.
* **Agendar Promoción**: Configurar fechas de inicio y expiración automáticas para cupones y banners.

---

## Flujo Funcional
1. El Administrador registra en base de datos el cupón `"NEZUS10"` (tipo porcentual, 10% de descuento, compra mínima de S/ 100, descuento máximo de S/ 50).
2. El Cliente añade joyas a la bolsa por un subtotal de S/ 200 y navega a `/checkout`.
3. El Cliente escribe `"NEZUS10"` en el input de cupón y pulsa "Aplicar".
4. Se ejecuta una petición `GET` a `/api/coupons/validate?code=NEZUS10&subtotal=200`.
5. La API de servidor recibe la consulta:
   * Valida la existencia del código en la tabla `coupons` en mayúsculas (`eq("code", code.toUpperCase())`).
   * Valida si el cupón está marcado como activo (`coupon.active = true`).
   * Evalúa la fecha del servidor contra los rangos `starts_at` y `expires_at`.
   * Verifica que el total de uso actual sea inferior al límite global (`usage_count < usage_limit`).
   * Si el usuario está autenticado, consulta en `coupon_usage` que no haya excedido su límite personal (`user_usage_limit`).
   * Valida si el subtotal de S/ 200 cumple con el requisito mínimo (min_purchase = S/ 100).
6. Si cumple todos los criterios, la API calcula el descuento (S/ 200 * 10% = S/ 20, menor que el descuento máximo de S/ 50) y responde `{ valid: true, discount_amount: 20 }`.
7. El Checkout refleja la deducción en el panel resumen y actualiza el total final a S/ 180.
8. Al completar la compra y procesar el pedido en `/api/orders`, se inserta una fila de consumo en `coupon_usage` e incrementa en 1 el contador `usage_count` en la tabla `coupons` de forma atómica.

---

## Componentes
* **`OctagonCollection`** ([features/brand/octagon-collection.tsx](file:///c:/Users/Usuario/Desktop/nezus-website-main/features/brand/octagon-collection.tsx)): Bloque visual promocional en la página de inicio que destaca campañas con un diseño octogonal y llamadas a la acción directas.
* **`CheckoutPage (CouponForm)`**: Formulario de captura y validación de cupones de descuento integrado en el flujo de checkout.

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
[Cliente introduce cupón en Checkout y pulsa Aplicar]
                         ↓
[Petición GET /api/coupons/validate?code=X&subtotal=Y]
                         ↓ (Route Handler)
[Supabase: SELECT * FROM coupons WHERE code = X]
                         ↓ (Valida vigencia, stock y mínimo de compra)
[Calcula deducción (porcentaje o fijo) y retorna JSON]
                         ↓
[Actualiza subtotales e imprime el descuento en la UI]
```

---

## Base de Datos
* **`coupons`** ([supabase/schema.sql](file:///c:/Users/Usuario/Desktop/nezus-website-main/supabase/schema.sql#L198)): Almacena las reglas del cupón:
  * `id`: UUID (Llave primaria).
  * `code`: VARCHAR (Único, guardado en mayúsculas).
  * `type`: VARCHAR (Valores `'percentage'` o `'fixed'`).
  * `amount`: DECIMAL (Importe o tasa de descuento).
  * `min_purchase`: DECIMAL (Compra mínima requerida).
  * `max_discount`: DECIMAL (Tope de descuento máximo para porcentuales).
  * `usage_limit`: INTEGER (Límite de uso global).
  * `usage_count`: INTEGER (Contador de canjes completados).
  * `user_usage_limit`: INTEGER (Límite de usos permitidos por cliente).
  * `active`: BOOLEAN.
  * `starts_at` / `expires_at`: TIMESTAMP (Vigencia temporal).
* **`coupon_usage`**: Registro relacional de canjes por usuario (`user_id`, `coupon_id`).

---

## Endpoints
* **`GET /api/coupons/validate`** ([app/api/coupons/validate/route.ts](file:///c:/Users/Usuario/Desktop/nezus-website-main/app/api/coupons/validate/route.ts)):
  * **Entrada**: Parámetros query `code` (código del cupón) y `subtotal` (monto acumulado del carrito).
  * **Salida**: JSON `{ valid: true, coupon: Coupon, discount_amount: Number }` o `{ valid: false, error: String }`.
  * **Errores**: Retorna `status 400` si falta el código en la petición y `status 500` si falla la comunicación de red con Supabase.

---

## Dependencias
* **Módulos de los que depende**: `lib/supabase/server`, `lib/auth-context` (para límites de uso de usuario).
* **Módulos que dependen de él**: `/checkout` (para aplicar deducciones en totalizadores), `/api/orders` (para registrar el canje definitivo).

---

## UX
* **Checkout Integration**: Mensajes informativos en color rojo con iconos de advertencia en caso de cupones expirados o montos mínimos no alcanzados. Si es válido, se dibuja un ticket de color beige con un botón de remover el cupón.

---

## Accesibilidad
* **Estado actual**: Aceptable. Los campos y alertas de cupones se leen mediante etiquetas estándar en los formularios del Checkout.

---

## SEO
No aplica.

---

## Rendimiento
* **Optimización**: Las validaciones de cupones se calculan en el servidor en milisegundos y utilizan cachés de indexación única sobre el campo `code` en la base de datos, garantizando una respuesta inmediata para el usuario.

---

## Seguridad
* **Validación de Doble Vía**: El cupón se valida client-side en el formulario y se vuelve a evaluar de manera estricta e independiente en el servidor antes de guardar la orden en `/api/orders`, previniendo que clientes manipulen los importes manipulando llamadas HTTP locales.

---

## Limitaciones actuales
* No se pueden apilar múltiples cupones en una misma orden (limitado a un solo código de descuento por checkout).
* No cuenta con un creador visual directo de campañas estacionales en la interfaz del CMS (el administrador debe crear las entradas de cupones en base de datos de manera externa).

---

## Riesgos
* Colisiones de cupones de uso concurrente si dos clientes aplican el último uso disponible del cupón de forma paralela. Se mitiga mediante transiciones de incremento atómico en base de datos.

---

## Oportunidades de mejora
* Agregar soporte para campañas de descuento automáticas basadas en el contenido del carrito (ej. "Compre 3 y pague 2") sin requerir escribir un cupón manual.
* Integrar un visualizador e historial de cupones canjeados en el panel de control del administrador.

---

## Archivos relacionados
* `app/api/coupons/validate/route.ts`
* `features/brand/octagon-collection.tsx`
* `supabase/schema.sql` (esquema relacional de cupones)

---

## Dependencias técnicas
* `@supabase/supabase-js` (SDK cliente-servidor)

---

## Resumen Ejecutivo
El sistema de promociones y campañas de Nezus ofrece un motor robusto de cupones de descuento con validación avanzada de doble vía en el cliente y servidor, asegurando la integridad financiera de las transacciones. Sus bloques de diseño, como `OctagonCollection`, potencian la estética comercial. Diseñar campañas automáticas (descuentos por carrito) y habilitar la administración visual de cupones en el CMS son las principales oportunidades de desarrollo.
