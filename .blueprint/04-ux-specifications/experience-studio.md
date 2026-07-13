# Experience Studio — Especificación de Experiencia de Usuario (UX)

## 1. Objetivo UX
El objetivo primordial del Experience Studio es transmitir una sensación de **control absoluto, seguridad creativa y fluidez inmediata**. La administradora no debe percibir "retrasos de servidor" ni tosquedades al diseñar; la manipulación del layout de Nezus Bisutería debe sentirse tan natural como mover objetos sobre una mesa de joyería fina. El entorno debe invitar a la experimentación sin el miedo a "romper la página pública".

---

## 2. Perfil del Usuario
* **Administradora (Propietaria del Negocio)**:
  * Nivel técnico bajo.
  * Valora el control visual intuitivo de la estética de su marca.
  * Dispone de tiempo fragmentado debido al empaque, despacho y creación de joyas, por lo que requiere flujos veloces de edición.

---

## 3. Escenario de Uso
La administradora utiliza esta pantalla cuando:
* Desea cambiar el orden de las colecciones de la página principal debido a un cambio de temporada.
* Necesita programar el banner de descuentos del Cyber Wow para que se active a la medianoche.
* Quiere cambiar el color de fondo de la web del tono beige clásico a un tono rosa dorado especial.
* Carga un nuevo video de campaña MP4 en el carrusel superior.

---

## 4. Flujo Completo Paso a Paso

### 4.1 Acceso e Inicialización
1. La Administradora inicia sesión, accede al panel de control y clica en la opción "Experience Studio" en el menú lateral.
2. La pantalla realiza un fundido visual de carga progresiva mostrando un esqueleto de líneas doradas (skeleton loader).
3. Una vez cargado, la pantalla se divide en tres áreas claras:
   * **Barra de Herramientas Superior (Toolbar)**: Botones de control (deshacer, guardar, publicar).
   * **Panel de Control Izquierdo (Sidebar)**: Lista ordenada de secciones y configuraciones de diseño.
   * **Lienzo Central (Canvas)**: Previsualización interactiva de la tienda en tiempo real.

### 4.2 Edición de Banners y Secciones
1. La Administradora hace clic sobre la sección "Banner de Campaña" en la lista del panel izquierdo o directamente sobre el lienzo central de previsualización.
2. El panel izquierdo desliza de forma fluida el inspector de propiedades de dicha sección. El lienzo central resalta el banner seleccionado con un contorno de línea delgada dorada de forma sutil.
3. La Administradora edita el campo de texto del título promocional.
4. Conforme escribe cada letra, el texto se actualiza de forma instantánea en el lienzo central sin parpadeos de carga de imagen ni refrescos de pantalla.
5. La Administradora arrastra un deslizador de padding para aumentar la separación vertical. El bloque del lienzo se desplaza de forma proporcional al arrastre de manera fluida.

### 4.3 Reordenamiento de Secciones
1. La Administradora desea mover el bloque de "Joyería Destacada" arriba del "Lookbook".
2. Posiciona el cursor en el tirador de arrastre (drag handle) en el panel izquierdo.
3. Arrastra la sección hacia arriba de forma vertical. La lista de capas se desplaza abriendo un hueco visual para el bloque.
4. Suelta el componente ➔ el lienzo central desplaza de forma fluida los bloques de contenido correspondientes, ordenándolos en la nueva posición en tiempo real.

### 4.4 Guardado e Invalidación en Caliente (Publicación)
1. Concluida la edición, la Administradora clica en el botón "Publicar Cambios" en el Toolbar superior.
2. El sistema despliega un mensaje tipo banner en el Toolbar que indica: *"Publicando diseño..."*, acompañado de un spinner de carga circular delgado dorado.
3. Finalizado el proceso, se muestra un cheque de color verde oliva y un toast en pantalla confirmando el éxito.
4. El storefront de clientes en producción expone el nuevo diseño de forma inmediata.

---

## 5. Jerarquía Visual
La pantalla organiza la atención del usuario en tres niveles jerárquicos:

```
[ Nivel 1: El Lienzo Central (Canvas) ]
  → Muestra el resultado visual real del diseño. Ocupa el 70% de la pantalla.
  
[ Nivel 2: El Panel de Control Izquierdo (Sidebar) ]
  → Reúne los campos interactivos de edición. Conduce la acción de la Administradora.
  
[ Nivel 3: Barra de Herramientas (Toolbar) ]
  → Acciones críticas de guardado e historial. Posicionada en la franja superior.
```

---

## 6. Distribución de Pantalla

* **Cabecera (Toolbar)**: Fija en la parte superior. Alberga el logotipo, estado del borrador ("Guardado" / "Modificado"), botones de deshacer/rehacer y botón de Publicar.
* **Panel Izquierdo (Sidebar)**: Ancho fijo de 360px. Organiza pestañas de navegación: Secciones, Tema (Colores/Fuentes) y SEO global.
* **Lienzo Central (Canvas)**: Contenedor con fondo gris neutro sobre el cual flota la ventana del iframe del storefront. Incluye una barra de control superior para simular anchos de escritorio, tableta y teléfono móvil, y un zoom porcentual.

---

## 7. Navegación
* **Entrada**: Clic directo en "Experience Studio" desde el panel del Administrador.
* **Retorno**: Clic en el botón "Salir del Studio" ubicado en el extremo izquierdo del Toolbar superior, el cual redirige a la administradora de vuelta al panel general de pedidos y catálogos.
* **Advertencia de Abandono**: Si la Administradora intenta salir de la página con cambios visuales sin guardar ➔ el sistema interrumpe la navegación y despliega un diálogo de confirmación de seguridad.

---

## 8. Microinteracciones

* **Hover en Capas de Secciones**: Al posar el cursor sobre una sección de la lista lateral ➔ se tiñe el fondo de color gris suave y el lienzo central parpadea un contorno dorado sobre la sección correspondiente para ubicarla en pantalla.
* **Deslizadores de Padding**: Arrastrar los deslizadores debe desplazar la sección del lienzo de forma proporcional en tiempo de arrastre (drag animation).
* **Confirmación de Acción**: El botón "Publicar" se transforma en un indicador de carga circular durante la petición, desactivando el resto de controles de edición para evitar duplicidad de envíos.
* **Foco de Inputs**: Al situar el cursor en un input de texto del panel ➔ el borde del input se tiñe de color dorado de forma progresiva.

---

## 9. Estados de la Interfaz

* **Loading**: Esqueleto visual en líneas doradas de carga fluida.
* **Empty (Lienzo vacío)**: Si la página no contiene bloques de diseño ➔ se muestra un recuadro de línea punteada dorada en el centro del lienzo que invita a: *"Arrastra una sección de la biblioteca aquí para comenzar"*.
* **Success**: Check verde oliva y toast dorado que desaparece solo a los 3 segundos.
* **Error**: Alerta de color rojo que marca de forma explícita el input causante del fallo (ej. formato de enlace no válido).
* **Sin Permisos (Acceso Bloqueado)**: Pantalla de bloqueo con diseño de lujo en color negro que expone: *"Acceso restringido. Esta área es exclusiva para la administración de Nezus"*.

---

## 10. Feedback Visual
La interfaz debe responder de inmediato a toda acción del usuario. Si un botón es pulsado, debe registrar la presión visual (micro-escala). Si se ejecuta un proceso asíncrono largo (ej. procesar y publicar la cola de lanzamientos), se debe mostrar una barra de progreso lineal de trazo delgado en la zona superior de la pantalla.

---

## 11. Mensajes Orientados al Usuario
Se descartan por completo códigos de error de bases de datos o fallos técnicos incomprensibles.

* **Ejemplo de error**:
  * *Incorrecto*: "Error 500: Database insertion failed on table studio_config key unique constraint".
  * *Correcto*: "No pudimos guardar los cambios debido a un inconveniente de red temporal. Por favor, vuelve a intentarlo en unos instantes."
* **Ejemplo de éxito**:
  * *Correcto*: "¡Diseño publicado! Los cambios ya están visibles para tus clientes en la tienda."

---

## 12. Confirmaciones
* **Requeridas**:
  * Al intentar eliminar un bloque de la lista de secciones.
  * Al cambiar el slug de una página publicada en vivo.
  * Al intentar salir del editor con cambios modificados sin guardar.
* **Omitidas**:
  * Al reordenar componentes, cambiar colores, paddings o editar títulos (los cambios se autoguardan de forma silenciosa en la pila de historial del borrador local).

---

## 13. Prevención de Errores
El sistema debe actuar como una salvaguarda de diseño:
* Desactivar el borrado de secciones críticas (`Header`, `Footer`).
* Si un input de enlace requiere una dirección y la Administradora introduce texto plano ➔ el sistema bloquea el guardado e indica: *"Debes introducir un enlace de página válido (ej. /tienda)"*.

---

## 14. Accesibilidad
* **Contraste**: La interfaz de control (sidebar y barra superior) utiliza textos de alto contraste en escala de grises y color dorado sobre fondo blanco o negro crema, garantizando legibilidad.
* **Objetivos Táctiles**: Todos los botones de control, tiradores de arrastre y viewports tienen un tamaño mínimo de **44x44 píxeles** para facilitar la pulsación precisa.

---

## 15. Responsive (Diseño Adaptativo)
* **Desktop**: Vista completa de tres paneles.
* **Tablet**: El panel izquierdo de propiedades se oculta de forma lateral en un cajón plegable, maximizando el espacio de visualización del lienzo.
* **Mobile**: El Experience Studio se bloquea en pantallas móviles con un mensaje informativo: *"Para diseñar tu tienda con comodidad, te recomendamos utilizar una tablet o computadora de escritorio"*.

---

## 16. Performance Percibida
* **Optimistic UI**: Al reordenar o activar secciones en el panel, el lienzo se desplaza e introduce el componente de forma inmediata en local antes de que el servidor retorne el éxito de guardado, reduciendo a cero el tiempo de espera percibido.
* **Skeletons de Carga**: Skeletons en tonos beige y crema dorado para suavizar la carga de paneles.

---

## 17. Motion Experience (Movimiento Editorial)
* **Reveals Fluidos**: Al abrirse la biblioteca de secciones, el panel lateral se desplaza de izquierda a derecha con una transición de aceleración pausada.
* **Énfasis de Selección**: Al seleccionar una sección, el marco dorado de selección parpadea su opacidad sutilmente una sola vez (`opacity: 0` a `opacity: 1` en `400ms`) para confirmar la selección activa.

---

## 18. UX Anti-Patterns Prohibidos
* **Prohibido**: Abrir modales encadenados (modales sobre modales).
* **Prohibido**: Mostrar avisos parpadeantes o alertas de urgencia que generen ansiedad visual.
* **Prohibido**: Ocultar el lienzo de previsualización mientras el usuario edita propiedades (el diseño debe permanecer visible todo el tiempo).

---

## 19. Criterios UX de Aceptación
* El usuario debe poder completar el reordenamiento de una sección usando un solo movimiento de arrastrar y soltar (drag & drop).
* El sistema debe advertir del riesgo de enlaces rotos si el slug de una página publicada es alterado en la configuración.
* Cargar un video promocional erróneo en formato incompatible debe bloquearse e informar visualmente en el mismo campo.

---

## 20. Indicadores de Éxito UX
* Tiempo medio de aprendizaje para que la administradora maneje el constructor: **Menos de 5 minutos** sin manual de usuario.
* Número de clics promedio requeridos para publicar un cambio visual simple: **3 clics**.
* Grado de satisfacción de usabilidad de la administradora: **Muy Alto** (diseño minimalista).
