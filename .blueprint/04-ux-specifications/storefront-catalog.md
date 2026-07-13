# Storefront, Catálogo y Detalle — Especificación de Experiencia de Usuario (UX)

## 1. Objetivo UX
El catálogo y storefront de Nezus Bisutería deben generar una experiencia de **prestigio, exclusividad y deleite sensorial**. El cliente debe sentir la finura de las piezas a través de una presentación visual impecable, con transiciones que evoquen tranquilidad visual y flujos de búsqueda rápidos que guíen su mirada sin sobrecargas visuales.

---

## 2. Perfil del Usuario
* **Cliente / Compradora de Joyas**:
  * Navega principalmente desde dispositivos móviles.
  * Valora el minimalismo, la fotografía de alta calidad y la velocidad de compra.
  * Desea interactuar con las joyas de forma fluida para apreciar detalles.

---

## 3. Escenarios de Uso
* Un visitante de Instagram accede al storefront principal de Nezus y desea ver qué collares de temporada están disponibles.
* Un cliente busca una joya específica para regalo escribiendo "aretes de oro" en el buscador.
* Un comprador explora la tienda, filtra por un presupuesto máximo de S/ 250, guarda piezas en su lista de deseos y navega al detalle de producto para examinar opiniones y fotografías antes de comprar.

---

## 4. Flujo Completo Paso a Paso

### 4.1 Exploración en Tienda y Filtrado
1. El Cliente navega a `/tienda`.
2. Se le presenta el banner de categoría y una barra lateral de herramientas con un Slider de precios.
3. El Cliente desliza la cota máxima del precio a S/ 200:
   * La grilla de productos se desvanece de opacidad suavemente y se actualiza mostrando las joyas correspondientes en menos de 300ms de forma fluida.
4. El Cliente clica en la categoría "Pulseras" en la barra lateral.
5. El catálogo filtra las pulseras de valor inferior a S/ 200 y actualiza el título del banner principal.
6. El Cliente hace clic sobre la foto del producto "Pulsera Resplandor".

### 4.2 Ficha de Detalle e Interacción Sensorial
1. Se carga la ficha de detalle en `/producto/pulsera-resplandor`.
2. El Cliente visualiza la fotografía de la joya en gran formato a la izquierda y los textos de compra a la derecha.
3. Clicando sobre las fotos miniatura inferiores, la imagen principal cambia con un efecto de fundido cruzado suave.
4. El Cliente posa el cursor sobre la foto principal ➔ la imagen amplía sus detalles para poder apreciar la textura del metal y brillo del cristal sin abrir ventanas flotantes adicionales.
5. El Cliente hace scroll hacia abajo para leer opiniones:
   * En el instante en que el botón "Añadir a la bolsa" original sale de la pantalla superior, una barra adhesiva de compra compacta (*Sticky CTA*) se desliza sutilmente en el borde inferior del celular, garantizando que el CTA siempre esté disponible.
6. Clicando en "Añadir a la bolsa", el cajón del carrito se abre y actualiza la cantidad a comprar de forma inmediata.

---

## 5. Jerarquía Visual
La atención visual en el catálogo y ficha se organiza en los siguientes niveles jerárquicos:

### 5.1 En el Catálogo (`/tienda`)
* **Nivel 1: Las Fotografías de Productos**: Portadas nítidas en grillas limpias de alto contraste.
* **Nivel 2: Precios e Indicadores de Oferta**: Texto de precios claro y etiquetas de oferta complementarias.
* **Nivel 3: Barra de Filtros y Búsqueda**: Controles del lateral.

### 5.2 En el Detalle de Producto
* **Nivel 1: El Visor de Galería Principal**: Ocupa el espacio central de atención.
* **Nivel 2: Nombre de la Joya y Botón de Compra Directa (CTA)**: Resaltados para conducir la conversión.
* **Nivel 3: Especificaciones de Material y Opiniones de Clientes**: Ubicados en la zona inferior de lectura.

---

## 6. Distribución de Pantalla

* **Storefront / Catálogo**:
  * **Barra Lateral de Filtros (Sidebar)**: Ancho de 280px en desktop (colapsada en móvil dentro de un panel deslizante). Contiene buscador, tags de categorías/colecciones y Slider de precios.
  * **Grilla de Resultados**: Área principal. Cuadrícula de 2 columnas en teléfonos y 3 o 4 columnas en escritorios.
* **Ficha de Detalle**:
  * **Columna Izquierda (Galería)**: Ocupa el 60% de ancho en desktop. Contenedor de visor principal y tira horizontal de miniaturas.
  * **Columna Derecha (Acciones)**: Ocupa el 40% de ancho en desktop. Agrupa nombres, precios, alertas de bajo stock, selector de cantidad, botones CTA y WhatsApp, y especificaciones.

---

## 7. Navegación
* **Ruta de Entrada**: Clic en menús superiores o tarjetas de categorías de la Home.
* **Miga de Pan (Breadcrumb)**: Ubicada arriba del título del producto (ej. *Inicio / Tienda / Collares / Collar Resplandor*), permitiendo al cliente regresar a clasificaciones físicas en un clic.
* **Retorno**: Clic en "Volver a la tienda" o retroceso del navegador, el cual mantiene los filtros activos previamente intactos.

---

## 8. Microinteracciones

* **Micro-zoom en Tarjetas**: Al posar el cursor sobre una joya del catálogo ➔ la imagen realiza un zoom de escala del `1.02` (2%) muy lento de `1800ms`, simulando un acercamiento manual refinado.
* **Favoritos (Corazón)**: Clicar en el corazón de favorito ➔ el icono se rellena de rojo con una micro-escala interactiva de rebote sutil, y se muestra un aviso toast en la parte superior.
* **arrastre de Slider**: Desplazar el precio numérico se refleja en tiempo real en los números de control de forma interactiva.
* **Intersection del Sticky CTA**: Al desaparecer el botón de compra original en móviles ➔ la barra inferior se desliza verticalmente de abajo hacia arriba de forma fluida.

---

## 9. Estados de la Interfaz

* **Cargando (Loading)**: Skeletons minimalistas en color beige que copian las proporciones exactas de las tarjetas o galería del producto.
* **Catálogo Vacío**: Diseño ilustrado limpio que muestra: *"No encontramos joyas coincidentes con tus criterios. Limpia los filtros para explorar el catálogo completo"*, acompañado de un botón de limpiar filtros prominente.
* **Joya Agotada**: Botón de añadir al carrito desactivado con texto "Agotado". Se deshabilitan selectores de cantidad.
* **Stock Crítico**: Aviso destacado con fondo color beige suave y texto dorado que indica: *"¡Últimas unidades disponibles en el taller!"*.

---

## 10. Feedback Visual
La bolsa de compras se abre de forma automática al añadir cualquier joya, y el contador numérico (badge) del Header incrementa su número con una animación de escala discreta. Las selecciones de filtros y ordenación cambian el fondo de los botones a color negro de forma instantánea para indicar selección activa.

---

## 11. Mensajes Orientados al Usuario
Se descartan copys agresivos. Los textos de alerta deben ser informativos y elegantes.

* **Ejemplo de Stock Bajo**:
  * *Correcto*: "Nos quedan pocas unidades de esta pieza en nuestro taller."
* **Ejemplo de Selección de Cantidad Excesiva**:
  * *Correcto*: "Solo tenemos X unidades disponibles en stock para esta joya."

---

## 12. Confirmaciones
* Omitidas al agregar elementos a favoritos o al carrito (se confirma reactivamente mediante toasts flotantes efímeros y apertura automática del cajón de compras).
* Requeridas únicamente si el usuario está a punto de vaciar por completo su bolsa de compras de forma masiva en el carrito.

---

## 13. Prevención de Errores
El selector de cantidad bloquea la posibilidad de pulsar el botón "+" si el número de unidades deseadas iguala al stock físico real del producto, previniendo compras de joyas agotadas.

---

## 14. Accesibilidad
* **Contraste**: Los textos de precios y descripciones cumplen con relaciones de contraste WCAG óptimas sobre fondos blanco o negro crema de la web.
* **Navegación Teclado**: Los botones de incremento de cantidad y carruseles responden al foco y se pueden activar presionando las teclas `Enter` o `Space`.
* **Objetivos Táctiles**: Enlace de WhatsApp y botones de compra móvil tienen dimensiones de **48x48 píxeles** para evitar errores al pulsar en pantallas táctiles con el pulgar.

---

## 15. Responsive (Diseño Adaptativo)
* **Desktop**: Panel dividido de doble columna con filtros laterales fijos. Galería y descripción expuestas de forma paralela en la pantalla.
* **Mobile**:
  * Grilla de catálogo en 2 columnas muy compactas con márgenes de `px-1` para optimizar el espacio horizontal del celular.
  * Botón flotante "Filtrar e ir a buscar" posicionado fijamente en el borde inferior. Al pulsarlo, despliega el panel de filtros en un modal deslizante a pantalla completa.

---

## 16. Performance Percibida
* **Optimistic Heart**: Al clicar en el corazón de favorito, el icono se tiñe de color rojo de forma inmediata en el cliente antes de que la base de datos de Supabase confirme la inserción, dando sensación de velocidad instantánea.
* **Skeletons de Carga**: Reemplazan las fotos grises por bloques beige dorado degradados para suavizar la carga de la grilla de productos.

---

## 17. Motion Experience (Movimiento Editorial)
* **Vertical Reveals**: La grilla de productos y fotos de campaña emergen desde abajo hacia arriba mediante un barrido vertical suave (`y: "50px"` a `y: "0px"` con desvanecimiento de opacidad) que imita la visualización ordenada de una revista impresa de moda.
* **Scroll Smooth**: El scroll del catálogo está optimizado para deslizarse de forma fluida, animando suavemente las cartas de producto al entrar en escena.

---

## 18. UX Anti-Patterns Prohibidos
* **Prohibido**: Reproducir videos promocionales con sonido de forma automática.
* **Prohibido**: Utilizar contadores de urgencia falsos o avisos estresantes (ej. *"¡Comprado por 10 personas en los últimos 5 minutos!"*).
* **Prohibido**: Mostrar banners flotantes que tapen las fotos de las joyas del catálogo.

---

## 19. Criterios UX de Aceptación
* El cliente debe poder filtrar el catálogo por precios arrastrando las manecillas del Slider con el dedo de forma fluida en dispositivos móviles.
* La barra flotante Sticky CTA móvil debe deslizarse y aparecer en escena de forma automática exactamente cuando el botón de compra superior sale del viewport.
* Posar el cursor sobre una joya del catálogo debe disparar el micro-zoom sutil sin provocar desplazamientos de texto ni afectar la alineación de las tarjetas vecinas.

---

## 20. Indicadores de Éxito UX
* Tiempo medio para abrir la tienda, aplicar un filtro de precio y añadir una joya al carrito: **Menos de 25 segundos**.
* Porcentaje de satisfacción de clientes al navegar por la tienda en celulares: **Muy Alto** (interfaz limpia e instantánea).
* Ratios de abandono de fichas de producto sin interactuar con la galería: **Inferior al 15%**.
