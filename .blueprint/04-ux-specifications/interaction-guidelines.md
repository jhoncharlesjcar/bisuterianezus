# Directrices de Interacción Nezus (Interaction Guidelines)

Este documento detalla las especificaciones de comportamiento interactivo, retroalimentación y estados de cada elemento de interfaz en la plataforma Nezus. Funciona como la guía de interacción de referencia para todo desarrollo de interfaz.

---

## 1. Comportamiento de Botones

* **Estados Visuales**:
  * **Reposo (Default)**: Fondo plano de color (negro crema o dorado) o transparente con borde de 1px. Texto centrado en mayúsculas con espaciado entre letras (letter-spacing) elegante.
  * **Hover**: El fondo realiza un desvanecimiento suave de color en `300ms` y el cursor cambia a puntero de mano.
  * **Presionado (Active)**: El botón disminuye su escala de forma sutil a un `0.98` (2% de compresión) en `100ms`, simulando una pulsación física táctil satisfactoria.
  * **Cargando**: El texto del botón se oculta de forma temporal y se monta en el centro un indicador circular delgado animado que gira lentamente. El botón se bloquea para evitar clics duplicados.
  * **Deshabilitado (Disabled)**: El botón se atenúa en color gris suave con opacidad del `40%`, bloqueando cualquier micro-movimiento o evento de clic.

---

## 2. Comportamiento de Formularios

* **Campos de Texto (Inputs)**:
  * **Reposo**: Línea inferior delgada de color gris claro o contorno suave.
  * **Foco (Focus)**: La línea de borde se tiñe de color dorado en una transición de opacidad progresiva de `300ms`. Si posee etiqueta (label), esta se desliza hacia arriba reduciendo su escala.
  * **Validación Correcta**: El borde adquiere un tono verde oliva muy sutil, confirmando que el dato cumple las condiciones requeridas.
  * **Validación Errónea**: El borde se tiñe de color rojo/beige suave y expone debajo una advertencia clara indicando cómo resolver la incidencia.
* **Selectores Dropdowns**:
  * Abrirse debe desplegar una lista de opciones flotante con un desenfoque de cristal translúcido (backdrop-blur) sofisticado y un deslizamiento de arriba hacia abajo pausado.

---

## 3. Comportamiento de Modales y Overlays

* **Apertura**:
  * El fondo de la página se difumina con un desenfoque de cristal translúcido y oscurecimiento progresivo (`backdrop-filter: blur(8px) brightness(0.6)`).
  * La ventana del modal se desliza verticalmente desde abajo hacia el centro con una desaceleración refinada.
* **Cierre**:
  * Pulsar fuera del modal, clicar la cruz de aspa ("X") o presionar la tecla `Escape` del teclado cierra el modal realizando el flujo inverso de opacidad y desplazamiento vertical de forma fluida.
  * Se restablece de forma automática la capacidad de scroll en la página de fondo.

---

## 4. Comportamiento de Menús y Navegación

* **MegaMenu Desplegable (Cabecera)**:
  * Al posar el cursor sobre un enlace principal ➔ se despliega el sub-menú de pantalla completa de arriba hacia abajo con una transición fluida de máscara en `400ms`.
  * Desplazar el cursor fuera del menú lo repliega de forma silenciosa con un desvanecimiento suave.
* **Drawer Lateral Móvil**:
  * Se desliza horizontalmente de derecha a izquierda cubriendo la pantalla.
  * Los enlaces de navegación del interior del cajón móvil aparecen uno tras otro con un retraso en cascada sutil (stagger effect) de `50ms` por línea, sugiriendo ritmo.

---

## 5. Comportamiento de Filtros y Deslizadores (Sliders)

* **Slider de Rango de Precios**:
  * Las manecillas redondas de control de precios deben aumentar su escala sutilmente al posar el cursor y responder al arrastre táctil con total suavidad.
  * Los importes de precios mínimo y máximo impresos en pantalla deben seguir el arrastre de la manecilla de forma interactiva en tiempo real.
* **Filtros de Clasificación (Tags/Tags)**:
  * Clicar en una clasificación (ej. aretes) cambia su fondo a negro o dorado de forma instantánea, atenuando los botones de filtros inactivos vecinos para resaltar la selección activa.

---

## 6. Comportamiento del Scroll

* **Scroll de Acompañamiento**:
  * El desplazamiento por la página debe ser suave y evitar saltos mecánicos.
  * Los elementos de catálogo y fotos de Lookbooks deben revelarse de forma secuencial ordenada conforme entran en el viewport del usuario.
* **Bloqueo de Scroll**:
  * El scroll vertical de la ventana del navegador debe bloquearse de forma forzada cuando un panel lateral flotante (ej. carrito deslizante) o un buscador superpuesto a pantalla completa esté visible.

---

## 7. Comportamiento de Drag & Drop (Arrastrar y Soltar)

* **Inicio de Arrastre**:
  * Al mantener pulsado el tirador de arrastre (drag handle) de una sección ➔ la tarjeta del componente aumenta su opacidad, añade un sombreado y una micro-inclinación de escala para denotar "flotación".
* **Desplazamiento**:
  * Mover el mouse desplaza la tarjeta siguiendo de forma exacta la posición del cursor. Las secciones vecinas en la lista se apartan verticalmente de forma animada abriendo un hueco visual.
* **Soltado (Drop)**:
  * Al soltar el clic ➔ el componente se asienta en su nueva posición con un desvanecimiento rápido de sombreado, y el lienzo central se refresca inyectando el componente en su nueva posición.

---

## 8. Comportamiento de Cargas y Skeletons

* **Skeletons de Precarga**:
  * Para evitar reajustes de tamaño en pantalla (CLS), se utilizan contenedores de color beige crema con un destello de brillo dorado lineal lento que barre la tarjeta de izquierda a derecha.
* **Progreso de Transacción**:
  * Operaciones pesadas (ej. registrar pedidos en checkout) bloquean toda la pantalla con una barra de progreso de trazo delgado dorado en el borde superior.

---

## 9. Comportamiento de Confirmaciones y Avisos

* **Avisos Flotantes (Toasts)**:
  * Emergen de la esquina superior derecha o borde inferior central deslizándose con suavidad.
  * Permanecen visibles exactamente durante **3 segundos** y se desvanecen solos de forma progresiva. Si el usuario posa el cursor sobre el toast, el temporizador de cierre se pausa.
* **Confirmación Destructiva (Modales de Alerta)**:
  * Requiere de forma obligatoria la interacción explícita del usuario para cerrarse, bloqueando cualquier acción externa en la página de fondo hasta tomar la decisión.
