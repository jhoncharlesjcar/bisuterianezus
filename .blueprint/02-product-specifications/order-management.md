# Order Management (Pedidos y WhatsApp)

## Objetivo
Centralizar el registro de compras, automatizar el control de inventario y facilitar la confirmación de pago directa por WhatsApp, proveyendo al cliente un canal de trazabilidad de su envío y al negocio una herramienta de administración simple para despachar pedidos.

---

## Problema que resuelve
Resuelve la falta de confirmación y el desorden en compras manuales de Yape o transferencia. Elimina la necesidad de coordinar direcciones por chats desordenados, y automatiza las actualizaciones de stock físico para evitar vender piezas inexistentes.

---

## Usuarios
* **Cliente**: Revisa los datos de su compra, descarga el recibo, envía el comprobante por WhatsApp y monitorea los hitos de entrega.
* **Administradora**: Verifica las transferencias recibidas, cambia estados de pedido (Pendiente, Pagado, Enviado) y actualiza guías del transportista.
* **Sistema (Controlador de Pedidos)**: Genera códigos únicos, procesa el stock y asocia bitácoras de seguimiento de forma automática.

---

## Casos de uso
* **Visualizar Recibo de Compra**: Cargar la pantalla de confirmación con los datos y artículos comprados.
* **Confirmar Pago por WhatsApp**: Pulsar el enlace directo para enviar el ticket y comprobante de pago al chat de ventas.
* **Consultar Estado de Envío**: Revisar los hitos cronológicos actualizados del paquete.
* **Actualizar Estado de Pedido**: Modificar la condición de la compra (ej. de "Por Pagar" a "En preparación").
* **Registrar Código de Seguimiento**: Asociar el número de guía provisto por Olva Courier o Shalom para entregas nacionales.

---

## Flujo funcional ideal
1. Al confirmarse el pedido en el checkout, el Cliente accede a `/pedido-confirmado?order=NZ-20260709-4321`.
2. Se muestra un mensaje de éxito con diseño de lujo. El Cliente visualiza:
   * Los datos exactos de su dirección y número de orden.
   * La lista de joyas con fotos miniaturas.
   * Las instrucciones paso a paso detallando a qué número de Yape o cuenta bancaria realizar el depósito.
3. El Cliente pulsa el botón verde "Enviar comprobante por WhatsApp":
   * Se abre el chat de WhatsApp Business de Nezus con un mensaje pre-rellenado: *"Hola Nezus, he realizado el pedido NZ-20260709-4321 por un total de S/ 180. Adjunto mi comprobante de pago."*
4. El Cliente envía el mensaje y adjunta la captura del Yape o transferencia bancaria.
5. La Administradora recibe el chat, verifica el ingreso del dinero en su banca móvil y abre el panel administrativo de pedidos:
   * Localiza la orden `NZ-20260709-4321` y clica en "Marcar como Pagado".
   * El sistema actualiza el estado y genera de forma automática un hito en la bitácora de seguimiento: *"Pago verificado. Tu pedido está en preparación en el taller"*.
6. Una vez empaquetado, la Administradora cambia el estado a "Enviado" e introduce el código de tracking `"OLVA-984321"`:
   * El sistema genera un nuevo hito: *"Tu pedido ha sido enviado. Courier: Olva Courier. Guía: OLVA-984321"*.
7. El Cliente consulta su enlace de perfil y observa los hitos actualizados en tiempo real.

---

## Funcionalidades
* **Pantalla de Confirmación Premium**: Vista consolidada de éxito con detalles financieros e instrucciones de pago.
* **Generador de Mensajes WhatsApp**: Conversor de recibos de compra en textos formateados compatibles con chat.
* **Bitácora de Seguimiento Cronológica**: Registro histórico visible para el cliente que documenta el progreso del paquete.
* **Panel de Control de Pedidos (Admin)**: Módulo de administración para listar, buscar, filtrar y alterar estados de compras.
* **Generador de Códigos Únicos**: Algoritmo funcional que asegura códigos únicos sin colisiones.

---

## Reglas del negocio
* **Formato de Código de Pedido**: Todos los números de orden deben generarse bajo el prefijo y estructura: `NZ-[AñoMesDía]-[4 dígitos aleatorios]` (ej. `NZ-20260709-1234`).
* **Logs de Inventario obligatorios**: Cada compra debe generar de forma obligatoria un registro en el libro contable de existencias (`inventory_logs`) asociando el ID del producto, cantidad descontada y tipo de movimiento `'sale'`.
* **Hitos de Envío automáticos**: Cada alteración en el estado de una orden debe añadir de forma obligatoria un registro en la bitácora de seguimiento detallando fecha, título y descripción descriptiva del cambio.

---

## Restricciones
* Un pedido en estado "Enviado" no puede revertirse a estados anteriores (ej. "Pendiente" o "Por Pagar") para mantener la coherencia en los registros de despacho.
* Está prohibida la alteración manual del número de ticket de pedido por parte del cliente.

---

## Permisos
* El Cliente solo puede consultar pedidos enlazados a su propia cuenta o validados mediante el token temporal seguro de invitado.
* El panel administrativo de pedidos y los cambios de estados de compras están limitados a usuarios con rol verificado de Administrador.

---

## Estados posibles del Pedido
* **Pendiente (Por Pagar)**: Pedido creado en espera de verificación del comprobante.
* **Procesando (En preparación)**: Pago verificado. Joyas empaquetadas en el taller de Nezus.
* **Enviado**: Paquete entregado al courier con código de tracking asociado.
* **Entregado**: Paquete recibido conforme por el cliente.
* **Cancelado**: Compra cancelada por falta de pago o de existencias.

---

## Validaciones
* El ingreso de códigos de seguimiento de couriers debe requerir la selección obligatoria del transportista (Olva Courier, Shalom, Express Lima) para formatear el enlace de rastreo de forma correcta.

---

## Criterios de aceptación
* El botón de WhatsApp de la página de confirmación debe generar un texto que detalle el subtotal y número de orden exacto del pedido creado.
* Cambiar el estado de un pedido en el administrador debe actualizar la bitácora del cliente de forma instantánea sin requerir recargas de página.
* Cancelar un pedido en el administrador debe reponer automáticamente la cantidad de joyas correspondientes en el stock de catálogo, logueando un movimiento de tipo `'restock'`.

---

## Experiencia esperada
El cliente debe experimentar claridad y confianza al concretar la compra. Las instrucciones de pago deben estar ordenadas, y el contacto por WhatsApp debe abrirse de forma limpia. El seguimiento de despachos debe graficarse de forma minimalista a través de una línea de tiempo cronológica con pequeños círculos dorados de progreso.

---

## Indicadores de éxito
* Tiempo medio transcurrido entre la creación de la orden y la confirmación del pago en WhatsApp: **Menos de 15 minutos**.
* Porcentaje de clientes que consultan su bitácora de seguimiento desde su perfil: **Superior al 60%**.
* Pérdidas financieras por errores en inventarios o stock vendido de forma incorrecta: **0%**.

---

## Dependencias funcionales
* **Módulos Requeridos**: Carrito y Checkout (para suministrar los datos de la orden), Catálogo de Joyas (para actualizar stocks e inventarios), Autenticación de Cuentas (para validar accesos a bitácoras).

---

## Riesgos
* Retrasos en el envío de mensajes de WhatsApp si el navegador del cliente bloquea la apertura de pestañas secundarias o ventanas emergentes (popups).

---

## Futuras evoluciones
* Integrar notificaciones automatizadas por mensajes de texto (SMS) o WhatsApp API para notificar al cliente del cambio de estado de su paquete de forma proactiva y directa en su celular.
* Conectar el panel de pedidos con la generación automatizada de etiquetas de envío de Olva Courier en formato PDF.
