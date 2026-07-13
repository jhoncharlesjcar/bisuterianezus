# Feature: One-Step Checkout Form

---

## Objetivo
Implementar la interfaz de formulario de checkout consolidado de un solo paso que recopila datos de facturación, dirección peruana (Departamento, Provincia, Distrito) y método de pago en una única pantalla de alta conversión.

---

## Contexto
Reduce de forma drástica la fricción del cliente comprador, unificando los pasos tradicionales de compra en un panel directo de alta usabilidad.

---

## Referencias
* Product Specification: [cart-checkout.md](file:///c:/Users/Usuario/Desktop/nezus-website-main/.specs/02-product-specifications/cart-checkout.md)
* Technical Design: [checkout.md](file:///c:/Users/Usuario/Desktop/nezus-website-main/.specs/05-technical-design/features/checkout.md)
* Implementation Plan: [00-master-roadmap.md](file:///c:/Users/Usuario/Desktop/nezus-website-main/.specs/06-implementation-plan/00-master-roadmap.md)

---

## Alcance
* **Permitido**: Formulario unificado de datos, selectores desplegables de direcciones del Perú y caja de cupón promocional integrada.
* **Fuera de Alcance**: Integración directa con pasarelas de pago de crédito complejas en este hito (se valida contra transferencia bancaria e inyección de WhatsApp).

---

## Dependencias
* RLS de base de datos (`F1`), Componente UI Storefront (`F13`)

---

## Archivos involucrados
* `[NUEVO]` `features/checkout/checkout-form.tsx` (Componente de formulario de un solo paso)
* `[NUEVO]` `app/checkout/page.tsx` (Ruta de checkout público)

---

## Flujo esperado
1. El Cliente clica "Finalizar Compra" desde el carrito lateral.
2. Es redirigido a `/checkout`.
3. Rellena nombre, email, teléfono, dirección y departamento/provincia/distrito.
4. Opcionalmente introduce un cupón. El total se actualiza en vivo.
5. Clica "Confirmar Compra" ➔ Se bloquea la pantalla y se despacha la petición al servidor.

---

## Casos exitosos
* Completado de datos válido y redirección a página de confirmación.

---

## Casos de error
* Formulario incompleto ➔ los inputs vacíos se marcan en rojo suave con advertencia.

---

## Estados
* **Loading**: Inputs bloqueados, botón inactivo con spinner de carga.
* **Disabled**: Botón bloqueado si el carrito está vacío.

---

## Validaciones
* Email válido con regex estándar.
* Teléfono obligatorio de 9 dígitos.
* Dirección, Distrito, Provincia y Departamento obligatorios.

---

## Reglas de negocio
* Checkout optimizado: flujo rápido y limpio de distracciones. Mobile-first prioritario.

---

## Requisitos UX
* Formulario estructurado en dos columnas en desktop (izquierda: formulario, derecha: resumen de carrito) y una sola columna vertical en celulares.

---

## Requisitos técnicos
* Captura de estado mediante librerías de formularios livianas (React Hook Form + Zod opcionales, o inputs controlados reactivos).

---

## Seguridad
* Deshabilitar autocompletado en campos sensibles si el usuario comparte el dispositivo.

---

## Performance
* Cero descargas de bundles analíticos o interactividades del CMS en el checkout de clientes.

---

## Criterios de aceptación
* [ ] Los desplegables de Ubigeo de direcciones peruanas cargan de forma rápida y sin retardar el hilo.
* [ ] Se realiza validación sintáctica completa antes de habilitar el envío al API.

---

## Casos de prueba
* *TC-OSC-01*: Validar que al escribir un correo sin `@` se bloquee el envío e informe del error en pantalla.

---

## Riesgos
* Abandono de carritos si el formulario es pesado o lento. Mitigado limitando campos obligatorios al mínimo operativo.

---

## Rollback
* Revertir cambios en la ruta `/checkout/page.tsx`.

---

## Documentación que debe actualizarse
* `.specs/02-product-specifications/cart-checkout.md`

---

## Estado
Ready
