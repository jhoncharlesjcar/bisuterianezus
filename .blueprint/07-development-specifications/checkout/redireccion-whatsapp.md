# Feature: Redirección a WhatsApp

---

## Objetivo
Implementar la redirección automática e interactiva del cliente hacia la aplicación de WhatsApp del taller de Nezus al confirmar el pedido, pre-poblando un mensaje codificado con el detalle e identificador único de la transacción.

---

## Contexto
Permite un canal de comunicación directo y personalizado entre el cliente y el atelier de Nezus para coordinar transferencias bancarias de pago y datos de envío de joyas.

---

## Referencias
* Product Specification: [cart-checkout.md](file:///c:/Users/Usuario/Desktop/nezus-website-main/.specs/02-product-specifications/cart-checkout.md)
* Technical Design: [checkout.md](file:///c:/Users/Usuario/Desktop/nezus-website-main/.specs/05-technical-design/features/checkout.md)

---

## Alcance
* **Permitido**: Crear una función helper que construya la URL `https://wa.me/` con parámetros codificados del ticket, y forzar la redirección del navegador al cargar la pantalla de confirmación exitosa.
* **Fuera de Alcance**: Automatizar envíos de mensajes directos por API corporativa de WhatsApp Business que incurran en costes fijos de suscripción.

---

## Dependencias
* Creación de Pedido y ticket de base de datos exitosos (`F15`).

---

## Archivos involucrados
* `[MODIFICADO]` `features/checkout/order-success-screen.tsx` (Componente de éxito de compra con botón de WhatsApp)
* `[NUEVO]` `lib/utils/whatsapp-builder.ts` (Función puramente formateadora de texto y URL)

---

## Flujo esperado
1. Al completarse la inserción de la orden en el servidor ➔ se redirige al cliente a `/checkout/success?id=ORDER_ID`.
2. La página de éxito lee el ID y solicita la información simplificada de la orden.
3. El helper `whatsapp-builder.ts` compila el mensaje:
   > *"Hola Nezus Bisutería, acabo de realizar un pedido. Ticket: NZ-20260709-0021. Detalle: 1x Aretes Octágono (S/ 120). Total a pagar: S/ 120. Adjunto mis datos..."*
4. El Cliente clica "Enviar Pedido por WhatsApp" (o se le redirige automáticamente tras 3 segundos) ➔ se abre WhatsApp con el texto listo para enviar.

---

## Casos exitosos
* Codificación del mensaje de WhatsApp correcta con saltos de línea legibles y caracteres especiales peruanos.

---

## Casos de error
* El navegador bloquea ventanas emergentes ➔ el botón manual "Enviar Mensaje" permanece disponible de forma visible y llamativa en el centro de la pantalla.

---

## Estados
* **Loading**: Mientras se recuperan los datos simplificados de la orden en el cliente.
* **Success**: Enlace de WhatsApp generado e interactivo.

---

## Validaciones
* El texto no debe contener información bancaria o contraseñas del usuario.
* El número telefónico del atelier de Nezus debe estar configurado de forma centralizada en variables de entorno.

---

## Reglas de negocio
* El flujo de redirección debe ser rápido. El botón de redirección de WhatsApp debe destacar en la interfaz con colores beige de la marca y un icono claro de chat.

---

## Requisitos UX
* Pantalla de éxito minimalista y elegante, con amplios espacios, detalles tipográficos del atelier y transiciones de entrada suaves.

---

## Requisitos técnicos
* Codificación UTF-8 robusta de los parámetros mediante `encodeURIComponent`.

---

## Seguridad
* No exponer datos sensibles del perfil del usuario (como tokens de sesión) en la URL de WhatsApp pública.

---

## Performance
* Cero consumo de librerías externas de mensajería; uso de enlaces planos nativos HTML.

---

## Criterios de aceptación
* [ ] El botón abre WhatsApp Web en desktop y redirige a la app oficial de WhatsApp en teléfonos inteligentes móviles.
* [ ] El mensaje pre-poblado contiene el número de orden y total correctos.

---

## Casos de prueba
* *TC-RW-01*: Validar que las joyas con nombres extensos o acentos (ej: "Collar Ilusión") se codifiquen correctamente en la URL de destino.

---

## Riesgos
* Modificaciones de número de WhatsApp del taller de Nezus. Mitigado extrayendo el número a variables de entorno del servidor.

---

## Rollback
* Revertir cambios en `features/checkout/order-success-screen.tsx`.

---

## Documentación que debe actualizarse
* `.specs/02-product-specifications/cart-checkout.md`

---

## Estado
Ready
