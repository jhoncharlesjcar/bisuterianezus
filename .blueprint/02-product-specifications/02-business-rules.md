# Reglas de Negocio — Especificación Funcional

Este documento recopila las reglas lógicas, condiciones de venta, políticas promocionales y restricciones de contenido que gobiernan la plataforma Nezus.

---

## 1. Productos y Catálogo Comercial

* **Visibilidad de Inventario**:
  * Un producto solo debe mostrarse en las grillas de catálogo público si tiene marcado el estado de disponibilidad activa.
  * Si el inventario disponible de un producto es cero (`stock = 0`), la ficha de detalle debe deshabilitar el botón de "Añadir al carrito" y sustituirlo por el indicador "Agotado".
* **Umbral de Alerta de Stock Bajo**:
  * Cuando las existencias de una joya alcancen o sean inferiores a su umbral de advertencia configurado (ej. 3 unidades), la ficha de detalle debe mostrar de forma prominente un aviso de "Pocas unidades disponibles" para incentivar la conversión.
* **Precios y Ofertas**:
  * Los precios de venta al público se expresan en Soles Peruanos (PEN).
  * Si el producto tiene asignado un precio de comparación superior al precio de venta (`compare_at_price > price`), el storefront debe pintar el precio anterior tachado en color gris y destacar el precio actual junto a un indicador visual de descuento.

---

## 2. Promociones y Cupones de Descuento

* **Compatibilidad de Descuentos**:
  * Solo se permite aplicar un único código de cupón de descuento por transacción en el checkout. No son acumulables.
* **Validación de Cupones**:
  * Un cupón solo es elegible si cumple con las siguientes condiciones concurrentes:
    1. Está marcado en estado activo.
    2. La fecha y hora actual está dentro de los límites de vigencia de inicio y expiración.
    3. El uso acumulado total de canjes de la tienda es inferior al límite global configurado.
    4. El subtotal de compra de la bolsa (excluyendo costes de envío) es igual o superior al importe de compra mínimo requerido por el cupón.
    5. Si el usuario tiene una sesión activa, el consumo personal no debe exceder el límite máximo de usos permitido por cliente.

---

## 3. Políticas de Envío y Despacho

* **Costes de Envío**:
  * El envío es gratuito a nivel nacional para todas las compras que sumen un subtotal igual o superior a **S/ 150.00**.
  * Para subtotales inferiores a S/ 150.00, se aplica una tasa de envío fija de **S/ 10.00**.
* **Zonas de Entrega**:
  * El método de entrega "Contra Entrega" está restringido exclusivamente a direcciones ubicadas dentro de la provincia de Lima Metropolitana.
  * Los pedidos dirigidos a provincias fuera de Lima Metropolitana deben cancelarse por adelantado mediante Transferencia Bancaria o Yape/Plin antes de proceder al despacho físico del paquete.

---

## 4. Campañas y Publicaciones Programadas

* **Publicación Diferida del CMS**:
  * La administradora puede agendar cambios de diseño visual (cambios de tema, orden de secciones, banners del Hero) seleccionando una fecha y hora futura.
  * El sistema debe mantener el borrador guardado y desplegarlo de forma automática en el storefront de forma síncrona en el segundo exacto configurado sin requerir clics manuales ni reconstrucciones.
* **Control de Rutas Dinámicas**:
  * Las páginas promocionales especiales creadas en el CMS no deben entrar en conflicto con las páginas estructurales preexistentes del sitio (Tienda, Nosotros, Carrito, Checkout, Perfil). El sistema debe bloquear la creación de páginas en el CMS cuyos nombres coincidan con la lista de palabras reservadas del sistema.

---

## 5. Videos de Campaña

* **Comportamiento del Reproductor de Fondo**:
  * Los videos promocionales inyectados como fondos del banner principal (Hero) deben reproducirse de forma continua, en bucle eterno y de manera estrictamente silenciada para cumplir con las políticas de navegación y evitar interferencias auditivas agresivas para el cliente.
  * El video debe cubrir por completo el lienzo de fondo del banner sin deformarse, reajustando sus dimensiones de forma proporcional según el tamaño de la pantalla (escritorio, tableta o móvil).

---

## 6. Reglas de Accesibilidad y Accesos de Administración

* **Aislamiento de Panel Administrativo**:
  * Solo los perfiles de usuario que posean el rol verificado de administrador pueden visualizar los accesos directos al panel y las herramientas de Experience Studio. Cualquier acceso no autorizado a rutas `/admin/*` debe ser bloqueado en origen y redirigir al usuario al formulario de acceso común.
* **Protección de Datos Personales**:
  * Un cliente registrado solo puede acceder y modificar sus propios datos personales, listas de favoritos e historial de compras. Está estrictamente prohibido que un usuario acceda a registros de compras de otros clientes.
