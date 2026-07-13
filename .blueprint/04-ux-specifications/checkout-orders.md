# Checkout y Pedidos — Especificación de Experiencia de Usuario (UX)

## 1. Objetivo UX
El flujo de checkout y confirmación de pedidos de Nezus debe transmitir **seguridad, claridad absoluta y cero confusión**. El cliente debe poder completar sus datos de envío sin esfuerzo, comprender los costes finales de inmediato y experimentar un proceso de pago manual asistido que se sienta de confianza, personal y sofisticado.

---

## 2. Perfil del Usuario
* **Cliente Comprador**:
  * Busca finalizar la compra de forma rápida desde su celular.
  * Teme formularios excesivamente largos, recargos sorpresa de costes de envío e instrucciones de transferencia confusas.
  * Valora la comunicación directa por WhatsApp para confirmar su compra.

---

## 3. Escenarios de Uso
* Un comprador con un carrito de S/ 180 inicia el checkout, introduce sus datos de contacto y dirección, aplica un cupón de descuento, selecciona pago Yape/Plin, registra el pedido y clica el enlace directo de WhatsApp para mandar su captura de pantalla de transferencia de fondos.
* Un cliente realiza una compra y desea consultar de forma regular el estado de su envío desde su móvil.

---

## 4. Flujo Completo Paso a Paso

### 4.1 Completado de Datos y Checkout
1. El Cliente accede a `/checkout` desde el carrito.
2. La pantalla se divide en un diseño limpio de doble panel: formulario a la izquierda, resumen financiero a la derecha.
3. El Cliente rellena su Celular. Si cuenta con sesión activa, el sistema autocompleta el resto del formulario de forma silenciosa.
4. El Cliente despliega los selectores geográficos en cascada:
   * Selecciona Departamento ➔ la lista de Provincias se calibra y expone opciones coincidentes.
   * Selecciona Provincia ➔ la lista de Distritos se desbloquea.
   * Selecciona Distrito (ej. "Miraflores").
5. El sistema detecta que el subtotal es mayor a S/ 150 y calcula de forma automática la tarifa de envío como "Gratis", actualizando el total neto.
6. El Cliente selecciona "Yape/Plin" como método de pago. Se despliegan instrucciones compactas que indican: *"Pagarás mediante un Yapeo rápido al confirmar el pedido"* de forma visible.
7. Clic en "Realizar Pedido" ➔ el botón se transforma en un cargador circular y el resto del formulario se bloquea.

### 4.2 Pantalla de Confirmación y Cierre de Pago
1. Se redirige al cliente a `/pedido-confirmado?order=NZ-20260709-1234`.
2. Se expone un mensaje premium: *"¡Gracias por tu compra! Tu pedido ha sido registrado con éxito."*
3. Debajo, se organizan dos secciones claras de color beige de lujo:
   * **Sección Pedido**: Número de orden, dirección de entrega y lista de joyas.
   * **Sección Pago**: Pasos detallados para depositar: Códigos QR de Yape/Plin, Número de Celular de contacto de Nezus y números de cuenta bancaria del BCP/Interbank.
4. El botón principal verde de WhatsApp parpadea sutilmente con el texto: *"Enviar comprobante de pago por WhatsApp"*.
5. El Cliente pulsa el botón ➔ se abre WhatsApp con el mensaje estructurado pre-rellenado para facilitar el chat de ventas.

### 4.3 Monitoreo de Seguimiento de Envío
1. El Cliente accede a su pedido desde su perfil.
2. Visualiza una línea de tiempo vertical minimalista con círculos dorados:
   * **Círculo 1: Pedido Registrado**: Marcado en dorado (Completado).
   * **Círculo 2: Pago Verificado**: Si la administradora ya validó la transferencia ➔ círculo relleno de dorado con texto: *"Tu pago ha sido verificado. Estamos preparando tu joya en el taller"*.
   * **Círculo 3: Enviado**: Si el courier ya recibió el paquete ➔ círculo activo con el código de tracking (ej. Olva Courier: `OLVA-984321`) y enlace directo para rastrear la entrega en la web del transportista.

---

## 5. Jerarquía Visual
La pantalla organiza la atención del usuario en tres niveles jerárquicos:

### 5.1 En el Checkout (`/checkout`)
* **Nivel 1: Resumen de Compra y Total Neto**: El cliente debe saber exactamente cuánto va a pagar antes de escribir.
* **Nivel 2: Métodos de Pago**: Selectores interactivos para facilitar la elección de pago.
* **Nivel 3: Campos de Formulario de Envío**: Inputs organizados.

### 5.2 En la Confirmación de Pedido
* **Nivel 1: El Botón Principal de WhatsApp**: Destacado e interactivo, conduce el paso final del flujo de compra.
* **Nivel 2: Instrucciones de Transferencia y Yape**: Códigos QR y números de cuenta.
* **Nivel 3: Desglose del Pedido Realizado**: Metadatos informativos complementarios.

---

## 6. Distribución de Pantalla

* **Checkout**:
  * **Columna Izquierda (Datos)**: Ocupa el 55% de ancho en desktop. Agrupa datos personales, selectores geográficos en cascada, dirección física y métodos de pago.
  * **Columna Derecha (Resumen)**: Ocupa el 45% de ancho en desktop con un fondo de tono beige de lujo. Expone la lista de joyas con miniaturas, campo para cupón de descuento, subtotal, coste de envío y total neto.
* **Confirmación de Pedido**:
  * **Diseño Centrado**: Lienzo único de 640px de ancho. Logotipo superior, mensaje de éxito, bloque de datos de la compra, instrucciones de transferencia y códigos QR de Yape/Plin centralizados, y botón de acción de WhatsApp destacado al final de la visualización.

---

## 7. Navegación
* **Rutas de Entrada**: Clic directo en "Finalizar compra" en el carrito lateral.
* **Retorno del Checkout**: Enlace superior "Volver al carrito" que redirige al cliente a la página del catálogo con su bolsa de compras intacta.
* **Salida de Confirmación**: Clic en "Continuar comprando" al final de la pantalla, que redirige al visitante a la Home de la tienda.

---

## 8. Microinteracciones

* **Validación de Campos en Tipeo**: Al rellenar campos obligatorios de forma válida ➔ el borde del input se ilumina sutilmente en color verde oliva. Si se comete un error ➔ el borde se tiñe de color beige/rojo suave y expone la advertencia en tiempo de tipeo.
* **Check de Métodos de Pago**: Seleccionar un método de pago (ej. Yape) realiza una transición suave de opacidad expandiendo la caja con las instrucciones específicas para dicho método de forma fluida.
* **Hover de WhatsApp**: Al posar el cursor sobre el botón principal de WhatsApp ➔ el botón realiza un incremento de tamaño sutil y un destello dorado progresivo sobre su fondo verde.

---

## 9. Estados de la Interfaz

* **Cargando Checkout**: Muestra esqueletos minimalistas imitando el formulario y la grilla de productos de la bolsa de compras.
* **Procesando Registro de Pedido**: El formulario se atenúa, se bloquean todos los campos y el botón se transforma en un spinner dorado animado, previniendo dobles envíos.
* **Pago Verificado (En seguimiento)**: Hito en la bitácora resaltado con un check en color dorado.
* **Envío en Tránsito**: Hito activo mostrando la guía de Olva/Shalom con un enlace que abre el rastreador externo en una pestaña secundaria del navegador de forma fluida.

---

## 10. Feedback Visual
Si el cliente introduce un código de cupón de descuento válido, el total de compra en la columna derecha se tacha con un fundido progresivo de opacidad y el nuevo total con el descuento se pinta en color dorado de forma instantánea para confirmar el ahorro.

---

## 11. Mensajes Orientados al Usuario
Los mensajes de instrucciones deben ser de tono cercano y amigable.

* **Instrucciones Yape/Plin**: "Para completar tu compra, por favor realiza un Yapeo o Plin por el total indicado al número 999-999-999 a nombre de Nezus Bisutería y envíanos la captura del comprobante por el botón de WhatsApp inferior."
* **Mensaje de Error de Cupón**: "Este código de cupón de descuento ha expirado o no cumple con el importe mínimo de compra requerido."

---

## 12. Confirmaciones
* **Requeridas**:
  * Si el cliente intenta abandonar la página `/checkout` con campos rellenados del formulario activos.
* **Omitidas**:
  * Al registrar el pedido final (el envío del formulario redirige de forma directa a la pantalla de éxito sin modales intermedios de confirmación de registro).

---

## 13. Prevención de Errores
* El sistema bloquea de forma forzada la opción de pago "Contra Entrega" si el cliente selecciona un departamento o provincia diferente a Lima Metropolitana en los selectores geográficos en cascada, evitando promesas de entrega no válidas para provincias.
* Los dropdowns geográficos son de selección obligatoria cerrada (no permiten texto libre), impidiendo distritos mal escritos que compliquen la logística.

---

## 14. Accesibilidad
* **Navegación Teclado**: Los campos del formulario y selectores geográficos responden a la pulsación de la tecla `Tab` de forma secuencial ordenada.
* **Lectores de Pantalla**: Los campos incorporan descripciones textuales claras asociadas para lectores de pantalla.
* **Objetivos Táctiles**: Los dropdowns geográficos y el botón de Yape tienen alturas cómodas de **48px** para interactuar en móviles sin errores de pulsación.

---

## 15. Responsive (Diseño Adaptativo)
* **Desktop**: Estructura de doble columna expuesta de forma paralela.
* **Mobile**:
  * Diseño en columna única vertical.
  * El resumen de compra y desglose financiero se colapsa en un acordeón desplegable en la parte superior para que el cliente no deba recorrer toda la lista de joyas para acceder a los campos del formulario.
  * Los selectores geográficos y campos de texto ocupan el 100% de ancho de la pantalla táctil.

---

## 16. Performance Percibida
* **Optimistic Total Calculation**: Al aplicar un cupón o variar cantidades, los subtotales e impuestos se recalculan de inmediato en local, mostrando el resultado de forma instantánea antes de la verificación del servidor, reduciendo el tiempo de espera percibido.

---

## 17. Motion Experience (Movimiento Editorial)
* **Smooth Dropdowns**: Las expansiones de los paneles de instrucciones de pago y acordeones de resumen se deslizan de arriba hacia abajo con una transición de aceleración pausada, evitando saltos visuales bruscos de Cumulative Layout Shift.

---

## 18. UX Anti-Patterns Prohibidos
* **Prohibido**: Exigir registro obligatorio con contraseña para poder finalizar la compra (debe permitirse la compra de invitado de forma transparente).
* **Prohibido**: Incluir publicidad cruzada de otros productos que distraigan al comprador en el formulario de pago.
* **Prohibido**: Ocultar el total neto de pago final en pantallas móviles.

---

## 19. Criterios UX de Aceptación
* El selector de método de pago "Contra Entrega" debe desactivarse y ocultarse si el departamento seleccionado no coincide con Lima Metropolitana.
* El envío de recibo por WhatsApp debe generar el mensaje con los datos del pedido correctos.
* Pulsar el botón verde de WhatsApp de la página de confirmación debe abrir la pestaña del chat sin bloquear el navegador.

---

## 20. Indicadores de Éxito UX
* Tiempo medio para completar el checkout por parte de un usuario invitado: **Menos de 60 segundos**.
* Ratios de abandono en checkout provocados por errores en el formulario: **Inferior al 5%**.
* Ratios de éxito en el envío del comprobante de WhatsApp tras confirmar el pedido: **Superior al 90%**.
