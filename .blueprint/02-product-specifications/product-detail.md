# Product Detail (Ficha de Producto y Reseñas)

## Objetivo
Exponer de forma detallada y atractiva las especificaciones, fotografías y descripciones de una joya, ofreciendo mecanismos interactivos de compra, enlaces de soporte directo y un sistema de valoraciones de clientes para infundir confianza y acelerar la decisión de compra.

---

## Problema que resuelve
Evita la incertidumbre del cliente sobre la calidad, dimensiones o aspecto real de la joya, facilitando imágenes nítidas de alta resolución, opiniones verificadas de otros compradores y un canal de comunicación directo para resolver dudas de forma personalizada.

---

## Usuarios
* **Cliente / Visitante**: Navega por la galería, ajusta cantidades, añade piezas a su bolsa o favoritos, solicita soporte y escribe valoraciones.
* **Administradora**: Moderará comentarios y valoraciones recibidas para aprobar su publicación en el storefront.

---

## Casos de uso
* **Visualizar Detalle de Joya**: Acceder a la ficha del producto mediante su URL amigable (slug).
* **Navegar por Galería**: Intercambiar la visualización de la fotografía principal seleccionando las miniaturas del carrusel.
* **Ajustar Unidades**: Configurar las unidades de compra con un selector numérico (`+` / `-`).
* **Añadir a la Bolsa / Favoritos**: Insertar la joya en el carrito o la lista de deseos.
* **Consultar Reputación**: Revisar las estrellas y comentarios verificados de otros compradores.
* **Escribir Reseña**: Rellenar el formulario de valoración (de 1 a 5 estrellas) con comentarios y fotos (protegido por inicio de sesión).
* **Contactar Soporte por WhatsApp**: Enviar un mensaje con un texto preconfigurado con el nombre e importe de la pieza.

---

## Flujo funcional ideal
1. El Cliente accede a la ficha del producto (ej. `/producto/collar-resplandor`).
2. Se renderiza la página y carga la foto principal en gran formato al lado de una lista de miniaturas complementarias.
3. El Cliente posa el cursor sobre la foto principal ➔ la imagen amplía sus detalles de forma suave para apreciar la textura de la joya.
4. El Cliente incrementa la cantidad a 2 unidades:
   * El precio total se actualiza en pantalla.
   * El sistema verifica que la cantidad seleccionada sea inferior o igual al stock disponible.
5. El Cliente hace scroll hacia abajo para leer las reseñas de otros usuarios:
   * Al ocultarse el botón de compra principal de la pantalla, una barra adhesiva flotante (*Sticky CTA*) aparece en el borde inferior con la foto, precio y botón de compra rápida.
6. El Cliente clica en "Añadir a la bolsa": el carrito se desliza y actualiza la cantidad a 2 de forma automática.
7. Al final de la página, el Cliente clica en "Escribir reseña":
   * Si no ha iniciado sesión ➔ se le muestra un modal elegante para autenticarse, regresando al formulario tras validarse.
   * Rellena las estrellas, escribe su opinión, sube fotos reales de su joya y clica "Enviar".
   * El sistema muestra un aviso confirmando que la reseña ha sido enviada a moderación del administrador.

---

## Funcionalidades
* **Galería Interactiva**: Visor de imágenes de gran resolución con transiciones y gestos táctiles compatibles.
* **Selector de Cantidades Inteligente**: Control que limita la selección al stock disponible real de la pieza.
* **Barra de Compra Adhesiva (Sticky CTA)**: Barra inferior flotante responsiva para móviles que acompaña el scroll del usuario.
* **Enlace Dinámico de WhatsApp**: Enlace que genera un mensaje personalizado estructurado para contactar al taller.
* **Carrusel de Relacionados**: Sugerencias de hasta 4 joyas complementarias de la misma categoría.
* **Sistema de Reseñas Moderadas**: Formulario de envío y listado de opiniones con insignias de "Compra Verificada".

---

## Reglas del negocio
* **Insignia Compra Verificada**: El sistema debe marcar de forma automática con la etiqueta de "Compra Verificada" las reseñas escritas por clientes que posean al menos un pedido entregado conteniendo dicho producto en la base de datos de órdenes.
* **Moderación de Opiniones**: Las valoraciones nuevas enviadas por los clientes deben registrarse en estado pendiente y solo se mostrarán en la ficha pública tras la aprobación de la administradora en el panel de control.
* **Alerta de Stock Crítico**: Si el inventario disponible es igual o inferior al umbral mínimo, se debe imprimir un aviso destacado indicando "¡Solo quedan X unidades en stock!" en color dorado para incentivar la compra.

---

## Restricciones
* El botón de "Añadir al carrito" debe desactivarse y mostrar el texto "Agotado" si las existencias del producto son estrictamente cero.
* El selector de cantidad no debe permitir valores negativos ni exceder el stock disponible real del producto.

---

## Permisos
* La lectura de la ficha del producto y sus valoraciones aprobadas es pública.
* El envío de opiniones y valoraciones está restringido a usuarios que hayan iniciado sesión en la plataforma.

---

## Estados posibles
* **Disponible**: Permite añadir al carrito y ajustar cantidades.
* **Bajo Stock**: Muestra alertas de existencias escasas.
* **Agotado**: Bloquea botones de compra y muestra cartel de falta de existencias.

---

## Validaciones
* El formulario de reseñas debe requerir de forma obligatoria la selección de una valoración por estrellas (mínimo 1, máximo 5) y un texto de comentario con al menos 10 caracteres antes de permitir el envío.

---

## Criterios de aceptación
* El intercambio de fotografías principales al pulsar miniaturas debe realizarse de forma fluida y sin parpadeos de carga de imagen.
* La barra de compra adhesiva (*Sticky CTA*) en dispositivos móviles debe aparecer en pantalla exactamente en el instante en que el botón de compra principal sale de la visualización superior del viewport.
* Las estrellas de valoración promedio de la joya deben recalcularse y actualizarse de forma automática al aprobarse una nueva reseña en el administrador.

---

## Experiencia esperada
La ficha del producto debe transmitir calidad táctil y elegancia. La visualización de las fotos debe ser nítida y permitir zoom fluido. La barra flotante inferior en móviles debe ser de perfil delgado y discreto para no obstaculizar la navegación del dedo sobre la pantalla.

---

## Indicadores de éxito
* Tasa de conversión de visitas a "Añadir a la bolsa" en fichas de producto: **Superior al 12%**.
* Cantidad de reseñas registradas con insignia de "Compra Verificada" por mes: **Incremento del 20%**.
* Clics en el enlace directo de asesoría por WhatsApp en fichas: **Superior al 5%** de las visitas.

---

## Dependencias funcionales
* **Módulos Requeridos**: Carrito y Checkout (para inserción de compras), Autenticación de Cuentas (para validar inicio de sesión en reseñas), base de datos de Órdenes (para auditar insignias de compras verificadas).

---

## Riesgos
* visualizaciones rotas o descuadres de diseño si se cargan imágenes secundarias con proporciones o dimensiones desiguales en la galería.

---

## Futuras evoluciones
* Integrar un visualizador de realidad aumentada (AR) en dispositivos móviles para proyectar virtualmente cómo se luce la joya en la mano o rostro de la clienta utilizando la cámara de su celular.
* Incorporar la reproducción de pequeños bucles de video de demostración en las miniaturas de la galería.
