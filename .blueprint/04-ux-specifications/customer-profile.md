# Perfil del Cliente — Especificación de Experiencia de Usuario (UX)

## 1. Objetivo UX
El panel de perfil del cliente de Nezus debe transmitir **privacidad, orden minimalista y control posventa**. El cliente debe sentir que dispone de un espacio exclusivo y sofisticado donde sus datos están resguardados, sus favoritos están expuestos con elegancia y el seguimiento de sus pedidos se visualiza de forma transparente e inmediata.

---

## 2. Perfil del Usuario
* **Cliente Registrado**:
  * Comprador recurrente que valora guardar sus joyas preferidas.
  * Desea consultar de forma veloz si su pedido ya fue enviado.
  * Requiere actualizar sus direcciones para futuras compras rápidas.

---

## 3. Escenarios de Uso
* Un cliente registrado accede a su perfil `/perfil`, cambia su número de celular en el formulario de datos, revisa la grilla de joyas guardadas en su lista de favoritos para añadir una de ellas a la bolsa y consulta el hito de entrega de su última compra.

---

## 4. Flujo Completo Paso a Paso

### 4.1 Exploración y Navegación del Panel
1. El Cliente inicia sesión en la tienda y navega a `/perfil`.
2. Es recibido con un encabezado sofisticado que muestra su nombre (ej. *"Hola, Mariana"*).
3. Se presenta una barra de navegación interna horizontal en tonos crema con tres pestañas: "Mis Datos", "Mis Pedidos" y "Favoritos".
4. Por defecto, se carga la pestaña "Mis Datos":
   * El Cliente visualiza el formulario con sus datos de contacto y dirección predeterminada.
5. El Cliente clica en la pestaña "Mis Pedidos":
   * La pestaña cambia instantáneamente en 0ms sin recargas de página.
   * Se lista su historial de compras en tarjetas de diseño minimalista.
6. El Cliente hace clic en "Favoritos":
   * Se despliega la cuadrícula con las fotos de las joyas guardadas por el usuario.

### 4.2 Actualización de Datos de Envío
1. En la pestaña "Mis Datos", el Cliente modifica el campo celular o la dirección física de entrega.
2. Clica en "Guardar Datos".
3. El sistema valida los datos y registra la actualización de forma segura.
4. Se muestra un aviso toast dorado en la parte superior derecha indicando la actualización exitosa.

### 4.3 Gestión de Joyas en Favoritos
1. En la pestaña "Favoritos", el Cliente posa el cursor sobre la foto de unos aretes guardados.
2. Clica en el icono del corazón relleno de color rojo ➔ la tarjeta del producto realiza un desvanecimiento suave de opacidad y desaparece de la cuadrícula en 300ms de forma fluida.
3. Las tarjetas de producto vecinas se reacomodan de forma progresiva sin saltos visuales incómodos.

---

## 5. Jerarquía Visual
La pantalla organiza la atención del usuario en tres niveles jerárquicos:

* **Nivel 1: Barra de Pestañas (Tabs) de Navegación**: Elemento central que permite alternar los paneles de control.
* **Nivel 2: Contenido del Panel Activo**: El listado de pedidos, formulario de datos o grilla de favoritos correspondientes.
* **Nivel 3: Indicadores de Estado y Acciones Secundarias**: Estado del pedido ("En preparación", "Enviado"), enlaces de rastreo y botones para cerrar sesión.

---

## 6. Distribución de Pantalla
* **Cabecera**: Logotipo y mensaje personalizado de bienvenida de gran formato tipográfico (ej. Outfit Light).
* **Navegador Interno**: Barra de pestañas horizontal centrada.
* **Área de Contenido**: Lienzo de 800px de ancho centrado sobre el cual se montan de forma dinámica los formularios, tablas o cuadrículas de favoritos según la pestaña seleccionada.
* **Acciones Inferiores**: Enlace discreto de "Cerrar Sesión" en la parte baja de la pantalla.

---

## 7. Navegación
* **Entrada**: Clic en el icono de perfil de usuario en el `Header` de la cabecera.
* **Retorno**: Clic en el enlace superior de retorno o en el logotipo de la marca para volver al catálogo o página de inicio.
* **Protección de Ruta**: Intentar acceder a `/perfil` sin sesión activa ➔ redirige de inmediato al formulario de inicio de sesión de forma transparente.

---

## 8. Microinteracciones
* **Cambio de Pestañas**: Al pulsar una pestaña ➔ la línea indicadora dorada inferior se desliza de izquierda a derecha (slide transition) hasta ubicarse debajo del título seleccionado de forma fluida.
* **Remover Favorito**: Pulsar el corazón relleno ➔ realiza una micro-rotación de escala y desvanece la tarjeta de la joya de forma progresiva.
* **Historial de Pedidos**: Al posar el cursor sobre una tarjeta de pedido ➔ el fondo beige adquiere un sombreado y brillo sutil para denotar interactividad táctil.

---

## 9. Estados de la Interfaz
* **Cargando (Loading)**: Skeletons minimalistas en tonos crema degradados imitando las tarjetas de pedido y campos de formulario.
* **Sin Favoritos / Sin Pedidos**: Se expone una ilustración minimalista limpia con un texto descriptivo (ej. *"Aún no has guardado joyas en tus favoritos. Explora nuestra tienda para seleccionar tus piezas preferidas"*), acompañado de un botón dorado directo para "Ir a la tienda".
* **Sesión Expirada**: Diálogo elegante que informa al usuario que su sesión ha concluido y lo invita a volver a iniciar sesión para proteger su privacidad.

---

## 10. Feedback Visual
Al guardar datos, el botón cambia de forma temporal a un check dorado de éxito y regresa a su estado inicial en 2 segundos. Al hacer clic en un pedido para ver el seguimiento, la bitácora cronológica se despliega de arriba hacia abajo con un deslizamiento suave de opacidad.

---

## 11. Mensajes Orientados al Usuario
Los textos deben ser respetuosos y claros.

* **Confirmación de Perfil Guardado**: "Tus datos de contacto y dirección predeterminada han sido actualizados con éxito."
* **Historial de Pedidos Vacío**: "Aún no registras pedidos en nuestra tienda. ¡Tu primera joya te espera!"

---

## 12. Confirmaciones
* **Omitidas**: Al alternar pestañas o agregar favoritos al carrito (se confirma reactivamente mediante toasts).
* **Requeridas**:
  * Al intentar cerrar sesión de forma voluntaria.
  * Al intentar remover un favorito de la lista si se realiza desde la ficha de detalle (en el perfil se realiza de forma directa para agilizar la gestión).

---

## 13. Prevención de Errores
El selector geográfico de dirección del perfil utiliza los mismos dropdowns cerrados en cascada del checkout, previniendo que el cliente guarde nombres de distritos con errores de ortografía.

---

## 14. Accesibilidad
* **Navegación por Teclado**: Los elementos interactivos de las pestañas responden al foco y se pueden alternar utilizando las flechas del teclado (`Left` / `Right`) y confirmarse con `Space` o `Enter`.
* **Objetivos Táctiles**: Los botones de menú y tarjetas de producto tienen zonas de pulsación de mínimo **44x44 píxeles** de cómodo acceso móvil.

---

## 15. Responsive (Diseño Adaptativo)
* **Desktop**: Grilla de favoritos en 3 columnas y formulario de datos expuesto en ancho completo.
* **Mobile**:
  * Barra de pestañas horizontal con soporte de arrastre táctil lateral (swipe) si el ancho de pantalla de celular es muy estrecho.
  * Grilla de favoritos de 2 columnas compactas.
  * Las tarjetas de historial de pedidos colapsan sus detalles, mostrando solo el código de ticket, total y estado de entrega. Al pulsarlas, se expanden verticalmente de forma fluida.

---

## 16. Performance Percibida
* **Optimistic Remove**: Al remover un favorito, la tarjeta de la joya se borra visualmente de inmediato del grid local del cliente antes de confirmar la petición con el servidor, dando sensación de ligereza e inmediatez.

---

## 17. Motion Experience (Movimiento Editorial)
* **Slide Transitions**: El cambio entre los contenidos de las pestañas realiza un desvanecimiento suave combinado con un leve deslizamiento horizontal (`x: "15px"` a `x: "0px"` en `350ms`), emulando el pasar de las páginas en una revista física.

---

## 18. UX Anti-Patterns Prohibidos
* **Prohibido**: Exponer información financiera sensible como datos bancarios o comprobantes de forma pública.
* **Prohibido**: Utilizar animaciones lentas o pesadas para cambiar entre pestañas del panel.
* **Prohibido**: Ocultar el enlace de cierre de sesión.

---

## 19. Criterios UX de Aceptación
* Cambiar de pestañas en el perfil debe completarse de forma instantánea sin generar cargas de red completas ni refrescos de pantalla.
* Remover un artículo de la lista de favoritos debe hacer desaparecer la tarjeta de joya correspondiente en menos de **300ms** con una animación fluida de desvanecimiento de opacidad.
* La línea de tiempo de entrega del pedido debe graficar claramente el estado actual del paquete utilizando iconos y colores coherentes.

---

## 20. Indicadores de Éxito UX
* Tiempo medio requerido para actualizar la dirección de envío en el perfil: **Menos de 15 segundos**.
* Porcentaje de clientes que navegan con éxito por su historial de compras sin cometer errores: **Superior al 95%**.
* Cantidad de incidencias del panel de perfil reportadas al servicio técnico: **0**.
