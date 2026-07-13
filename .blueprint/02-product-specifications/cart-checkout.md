# Cart & Checkout (Bolsa de Compras y Pago)

## Objetivo
Facilitar el almacenamiento temporal de las joyas seleccionadas por el cliente, calcular subtotales, impuestos y portes de envío de forma automática, y ofrecer un formulario de checkout unificado de un solo paso que minimice el abandono del embudo de compras.

---

## Problema que resuelve
Evita la fricción común en compras en línea causada por procesos largos de registro obligatorio, formularios de pago confusos con múltiples pantallas e importes sorpresa de costes de envío aplicados al final de la transacción.

---

## Usuarios
* **Cliente**: Agrega piezas al carrito, modifica cantidades, valida costes de envío gratis, aplica cupones y procesa el pago de su orden.
* **Sistema (Checkout/Cart)**: Controla las sumas de importes, valida cupones, evalúa límites geográficos y redirige a la confirmación de la orden.

---

## Casos de uso
* **Modificar Artículos en Bolsa**: Ajustar unidades o eliminar joyas directamente desde el cajón deslizante.
* **Validar Envío Gratis**: Visualizar mediante una barra interactiva cuánto falta para obtener portes gratis.
* **Autocompletar Datos (useAuth)**: Pre-llenar nombre, celular y dirección predeterminada si se cuenta con sesión activa.
* **Aplicar Cupón de Descuento**: Introducir códigos promocionales para obtener reducciones de importe en el subtotal.
* **Seleccionar Método de Pago**: Escoger entre Yape/Plin, Transferencia Bancaria Directa o Contra Entrega (Lima).
* **Confirmar Compra**: Despachar el pedido para su registro final e iniciar el contacto de pago por WhatsApp.

---

## Flujo funcional ideal
1. El Cliente despliega la bolsa de compras desde la cabecera:
   * Revisa los productos seleccionados, ajusta unidades y observa la barra dorada que indica: "¡Te faltan S/ 30 para tener Envío Gratis!".
2. Al pulsar "Finalizar compra", navega a `/checkout`.
3. El formulario se presenta en una sola pantalla: columna izquierda para rellenar datos y método de pago; columna derecha para resumen de importes y lista de joyas.
4. Si el Cliente tiene sesión iniciada, sus datos personales y dirección se cargan automáticamente en los campos.
5. El Cliente introduce el código `"NEZUS10"` y clica en "Aplicar":
   * El sistema valida el cupón y descuenta el importe del subtotal.
   * La barra de costes de envío se recalcula y se actualiza el total en pantalla.
6. El Cliente selecciona "Yape/Plin" como método de pago y clica en "Realizar Pedido".
7. El sistema marca el botón como inactivo y bloquea la interacción mientras registra la transacción.
8. Completado el registro, la bolsa de compras local del navegador se vacía de forma automática y se redirige al cliente a la página de confirmación, mostrándole las instrucciones de pago.

---

## Funcionalidades
* **Cajón de Bolsa Deslizante (CartSheet)**: Panel lateral flotante con barra de progreso de portes gratis y desglose.
* **Formulario de Checkout de Un Solo Paso (One-Step Checkout)**: Formulario consolidado en una sola vista.
* **Autocompletado de Perfiles**: Integración con cuentas de clientes registrados para pre-rellenar direcciones.
* **Selector Geográfico Estructurado**: Dropdowns en cascada (Departamento ➔ Provincia ➔ Distrito) para capturar direcciones sin errores.
* **Validador de Cupones Integrado**: Validador dinámico de códigos promocionales con alertas de error.
* **Pasarela de Métodos de Pago**: Selectores interactivos para Yape/Plin, Transferencia y Contra Entrega.

---

## Reglas del negocio
* **Umbral de Portes Gratuitos**: Las compras que sumen S/ 150.00 o más obtienen envío gratis. En caso contrario, se sumará una tasa fija de S/ 10.00.
* **Restricción Contra Entrega**: La opción de pago "Contra Entrega" solo debe mostrarse activa y disponible si el cliente selecciona un distrito perteneciente a la provincia de Lima Metropolitana en el selector geográfico.
* **Recálculo ante Cierre de Ventana**: Si las existencias del inventario varían durante la cumplimentación del formulario, el sistema debe avisar de forma clara al cliente antes de procesar el pago para evitar cobros de productos no disponibles.

---

## Restricciones
* El botón de confirmación de pedido debe permanecer bloqueado e inactivo si el carrito de compras está vacío.
* Está estrictamente prohibido permitir el avance al pago si existen campos obligatorios del formulario vacíos o con validaciones de error.

---

## Permisos
* El carrito y el checkout están disponibles de forma pública para usuarios registrados e invitados (compra de invitado).

---

## Estados posibles del Carrito
* **Vacío**: Muestra ilustración de bolsa vacía con CTA para ir a la tienda.
* **Con Artículos**: Muestra lista de joyas, barra de progreso y botón de checkout.
* **Procesando Compra**: Muestra animaciones de carga y bloquea controles del formulario.

---

## Validaciones de Formulario
* **Celular**: Debe validarse como un número telefónico de 9 dígitos peruanos que comience con la cifra 9.
* **Dirección**: Requiere un mínimo de 10 caracteres alfanuméricos para evitar direcciones incompletas.

---

## Criterios de aceptación
* El subtotal, coste de envío y total neto deben recalcularse y reflejarse en pantalla en menos de **50ms** al modificar cantidades o aplicar cupones de descuento válidos.
* Si el total de compra final es mayor o igual a S/ 150, la línea de coste de envío debe mostrar el texto "Gratis" en color dorado.
* El botón "Realizar Pedido" debe transformarse en un indicador de carga al procesarse la compra para evitar peticiones duplicadas accidentales.

---

## Experiencia esperada
La bolsa de compras debe abrirse con una animación fluida de deslizamiento lateral. El checkout debe sentirse extremadamente ordenado y libre de distracciones. Los campos deben guiar al usuario mediante colores suaves de validación (verde para correcto, beige/rojo suave para advertencias).

---

## Indicadores de éxito
* Tasa de conversión de carritos iniciados a pedidos completados: **Superior al 70%**.
* Tiempo medio para completar el formulario de Checkout: **Menos de 60 segundos**.
* Cantidad de pedidos procesados bajo el método de compra rápida (invitado): **Aumento del 25%**.

---

## Dependencias funcionales
* **Módulos Requeridos**: Catálogo de Productos (para existencias y precios), Campañas y Promociones (para validar y aplicar cupones), Autenticación de Cuentas (para autocompletar perfiles).

---

## Riesgos
* Modificaciones inesperadas de las tarifas de transportistas nacionales que requieran alterar de forma manual el umbral y tasa fija de envío en el código.

---

## Futuras evoluciones
* Integrar pasarelas de pago de un solo clic con tarjetas de crédito/débito locales directamente en el checkout, manteniendo el flujo tradicional de WhatsApp como una alternativa secundaria de pago manual.
* Añadir un selector interactivo que muestre el mapa de puntos de retiro físicos autorizados como alternativa a la entrega a domicilio.
