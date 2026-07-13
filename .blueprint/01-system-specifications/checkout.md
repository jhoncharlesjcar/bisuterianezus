# Checkout

## Estado
Implementado / Operativo (El formulario de captura de datos de envío y pago en `/checkout`, el cálculo interactivo de portes de transporte y la API de procesamiento de órdenes están completamente funcionales).

---

## Objetivo
Capturar la información obligatoria de envío del cliente (nombre, celular, dirección, departamento/ciudad) y su método de pago elegido, presentar un resumen financiero consolidado con cálculo de impuestos y portes de transporte, y despachar el pedido para su registro definitivo.

---

## Descripción General
El módulo Checkout recopila la información para la conversión de venta. Consiste en una página dividida en dos columnas: la izquierda presenta un formulario de tres secciones (Información de Envío, Método de Pago y Notas Especiales), mientras que la derecha expone un resumen persistente de los artículos agregados a la bolsa, desglose de subtotales, coste de envío y total acumulado. Si el usuario cuenta con una sesión activa, el sistema autocompleta el nombre y número telefónico a partir de su perfil guardado.

---

## Usuarios
* **Cliente**: Completa sus datos personales, selecciona el método de pago (Yape/Plin, Transferencia o Contra Entrega) y realiza la compra.
* **Sistema (CheckoutPage)**: Valida la presencia de ítems en el carrito, autocompleta perfiles, aplica reglas de envío gratuito y dirige al usuario a la confirmación de pedido.

---

## Casos de Uso
* **Ingresar Información de Envío**: Rellenar campos de Nombre, Celular, Ciudad/Departamento y Dirección Completa.
* **Seleccionar Método de Pago**: Escoger entre Yape/Plin, Transferencia Bancaria o Contra Entrega (exclusivo para Lima).
* **Ingresar Notas del Pedido**: Añadir comentarios u horarios específicos de entrega en un campo de texto opcional.
* **Revisar Artículos del Pedido**: Explorar miniaturas, nombres y cantidades de los productos que se van a comprar.
* **Visualizar Cálculos Financieros**: Validar subtotal, importe de envío y total de compra en Soles (PEN).

---

## Flujo Funcional
1. El Cliente clica en "Finalizar compra" desde el cajón lateral.
2. `CheckoutPage` verifica si la lista de ítems del carrito está vacía:
   * **Vacía**: Redirige al cliente inmediatamente a `/tienda`.
   * **Con ítems**: Continúa al paso 3.
3. Si existe una sesión de usuario (`profile` activo), se disparan variables de estado para pre-rellenar los campos de nombre y número de celular de forma automática.
4. El Cliente rellena los campos restantes (Dirección y Ciudad) y selecciona el método de pago.
5. El sistema evalúa el total de compra para asignar los portes de envío:
   * **Total >= S/ 150**: Coste de envío = S/ 0 (Envío gratis).
   * **Total < S/ 150**: Coste de envío = S/ 10.
6. El Cliente clica en "Realizar Pedido" ➔ se dispara el evento `handleSubmit()`.
7. El componente marca el botón como inactivo y muestra un spinner de carga (`loading: true`).
8. Se realiza una petición fetch tipo `POST` al endpoint `/api/orders` enviando en formato JSON el listado de productos, subtotales, portes, dirección de entrega y método de pago.
9. Si la API responde con éxito ➔ se recibe el número de orden (`orderNumber`) y redirige al cliente a `/pedido-confirmado?order=[orderNumber]`.
10. Si la API responde con error ➔ se captura el mensaje y se muestra en un banner de error color rojo sobre el botón de envío.

---

## Componentes
* **`CheckoutPage`** ([app/checkout/page.tsx](file:///c:/Users/Usuario/Desktop/nezus-website-main/app/checkout/page.tsx)): Componente cliente que gestiona los formularios de captura de datos, resúmenes financieros de compra y llamadas de red.

---

## Hooks
* **`useCart`**: Acceso a la lista de productos y subtotales en el cliente.
* **`useAuth`**: Recupera perfiles de usuarios autenticados para autocompletado.
* **`useRouter`**: Controla redirecciones a la tienda o a la confirmación de pedido.

---

## Providers
No aplica.

---

## Contextos
No aplica.

---

## Flujo de Datos
```
[Cliente ingresa a /checkout]
              ↓ (Verifica items del carrito)
[Formulario inicializa - autocomplete con useAuth]
              ↓ (Cliente rellena datos y clica Comprar)
[Petición POST /api/orders con JSON payload]
              ↓
[Route Handler procesa orden, items y cupones en Supabase]
              ↓
[Retorna JSON: { success: true, orderNumber }]
              ↓
[Redirección cliente a /pedido-confirmado?order=orderNumber]
```

---

## Base de Datos
Este componente no interactúa de forma directa con la base de datos de Supabase; delega la escritura y persistencia relacional al controlador API en el servidor (`/api/orders`).

---

## Endpoints
* **`POST /api/orders`** ([app/api/orders/route.ts](file:///c:/Users/Usuario/Desktop/nezus-website-main/app/api/orders/route.ts)):
  * **Entrada**: JSON con datos del destinatario, artículos de compra, importes y método de pago.
  * **Salida**: JSON `{ success: true, orderId: UUID, orderNumber: String }`.
  * **Errores**: Retorna `status 400` si el carrito está vacío o faltan campos obligatorios, y `status 500` si ocurren fallos de inserción.

---

## Dependencias
* **Módulos de los que depende**: `lib/cart-context`, `lib/auth-context`, `components/ui/button`, `components/layout/header`.
* **Módulos que dependen de él**: `/pedido-confirmado` (que recibe el query param del número de orden generado).

---

## UX
* **Distribución**: Layout clásico y robusto de doble panel para evitar scroll excesivo.
* **Formularios**: Inputs con bordes limpios sin decoraciones adicionales y placeholders descriptivos.
* **Estados Visuales**: Icono animado de carga en el botón de confirmación. Avisos informativos sobre las condiciones de envío gratuito en el panel del resumen.

---

## Accesibilidad
* **Estado actual**: Aceptable. Los campos del formulario utilizan etiquetas `<label>` vinculadas a sus respectivos controles `<input>`, permitiendo a los lectores de pantalla leer los campos de forma correcta. Los botones e inputs disponen de bordes focus indicators de alto contraste.

---

## SEO
* **Impacto**: La página está marcada en `robots.txt` con la regla de exclusión `disallow: ['/checkout']` para evitar que bots rastreen e indexen formularios de conversión de usuario vacíos.

---

## Rendimiento
* **Optimización**: Recalcula subtotales instantáneamente de forma client-side a medida que se modifica la bolsa sin requerir llamadas de red intermedias.

---

## Seguridad
* **Protección del cliente**: Entrada de datos sanitizada antes de enviar.
* **Bypass de RLS en API**: La pasarela de orden delega la inserción a un cliente Supabase con el rol `service_role` seguro de servidor para permitir la compra rápida de invitados sin que estos requieran tokens JWT de lectura/escritura expuestos en el navegador.

---

## Limitaciones actuales
* El campo Ciudad/Departamento es un input de texto libre en lugar de un dropdown estructurado, lo que puede causar errores ortográficos de tipeo en las direcciones de envío.
* El carrito no valida si las existencias en inventario cambiaron en la base de datos durante el tiempo de llenado del formulario (solo se valida al clicar "Realizar Pedido").

---

## Riesgos
* Redirección instantánea a `/tienda` si el carrito se vacía repentinamente. Si el usuario pierde la conexión o su local session de forma temporal, se le expulsará del formulario de compra sin un diálogo de advertencia.

---

## Oportunidades de mejora
* Reemplazar el input libre de ciudad por un selector en cascada usando la base de datos de [`peru-locations.ts`](file:///c:/Users/Usuario/Desktop/nezus-website-main/lib/peru-locations.ts).
* Implementar validaciones de stock en tiempo real con alertas visuales antes de enviar el formulario.

---

## Archivos relacionados
* `app/checkout/page.tsx`
* `app/api/orders/route.ts`

---

## Dependencias técnicas
* `@supabase/supabase-js` (inicialización de RLS bypass en backend)
* `lucide-react` (iconografía de flechas y cheques)

---

## Resumen Ejecutivo
El checkout de Nezus ofrece un flujo de conversión simplificado de un solo paso, con autocompletado y cálculos de envío automáticos. Su conexión segura con la API de órdenes y el bypass de RLS garantizan transacciones tanto para registrados como para invitados. La introducción de selectores geográficos tipados representa la mayor oportunidad técnica para simplificar la logística y evitar fallos en la distribución de envíos.
