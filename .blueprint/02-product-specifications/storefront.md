# Storefront (Página de Inicio y Banners)

## Objetivo
Servir como la carta de presentación visual e identitaria de Nezus Bisutería, exponiendo de forma atractiva la filosofía artesanal de la marca, las joyas más codiciadas y las promociones vigentes para guiar a los clientes hacia el catálogo de compras.

---

## Problema que resuelve
Evita la pérdida de visitas por desinterés o interfaces genéricas y confusas. Resuelve la falta de enganche visual de un comercio convencional, ofreciendo una experiencia editorial inmersiva con transiciones elegantes que emulan el prestigio de marcas globales de joyería fina.

---

## Usuarios
* **Cliente / Visitante**: Explora banners, visualiza videos de campaña, lee testimonios, se suscribe a boletines y hace clic en joyas destacadas.
* **Administradora**: Personaliza el orden de aparición de los banners, ajusta opacidades e inyecta títulos comerciales.

---

## Casos de uso
* **Explorar Campaña Principal**: Visualizar la autoreproducción del video o imagen del carrusel Hero y hacer clic en el botón de acción (CTA).
* **Navegar a Categorías**: Hacer clic en las tarjetas de la cuadrícula de categorías de la Home para ir al catálogo filtrado.
* **Comprar desde Destacados**: Visualizar joyas recomendadas e iniciar compras rápidas agregándolas directamente a la bolsa.
* **Consultar Testimonios**: Desplazar el carrusel de opiniones de clientes reales.
* **Registrarse en Newsletter**: Introducir el correo electrónico de contacto en el formulario inferior para recibir ofertas exclusivas.

---

## Flujo funcional ideal
1. El Cliente digita la URL principal en su navegador.
2. La página de inicio carga de forma instantánea sin parpadeos visuales ni reajustes de tamaño en sus bloques.
3. Se inicia la autoreproducción silenciosa del video en el banner superior Hero, aplicando el brillo de overlay y color tipográfico definidos en el CMS.
4. Conforme el Cliente se desplaza (scroll) hacia abajo:
   * Los títulos tipográficos (`AnimatedTitle`) emergen secuencialmente de abajo hacia arriba con un desvanecimiento suave a 60 FPS.
   * Los accesos directos de categorías y las fotos del lookbook se revelan simulando el descorrer de un velo vertical.
5. El Cliente se interesa por unos aretes expuestos en el carrusel de productos destacados: posa el cursor y la foto realiza un micro-zoom sutil de escala. Clica en "Añadir a la bolsa" y la joya se añade instantáneamente abriendo el cajón lateral del carrito.
6. En el pie de página, el cliente lee testimonios reales e introduce su correo electrónico en el casillero de boletín promocional, recibiendo una confirmación flotante elegante confirmando su suscripción.

---

## Funcionalidades
* **Carrusel Hero Adaptativo**: Soporta múltiples diapositivas con mezcla de videos de alta costura e imágenes estáticas optimizadas.
* **Mapeador Dinámico de Componentes (Slots)**: Estructura modular que permite reordenar y alterar alturas de componentes de forma instantánea.
* **Transición de Cabecera Inteligente**: El logotipo de la marca se reduce y la cabecera adquiere desenfoque de cristal al desplazarse hacia abajo.
* **Grilla de Categorías Directas**: Cuadrícula de accesos directos minimalistas con fotos de portada representativas de las joyas.
* **Carrusel de Joyas Destacadas**: Vitrina horizontal con deslizador táctil e interruptores de compra rápida directa.
* **Bloque de Testimonios Editoriales**: Sección dedicada a exponer reseñas reales de clientes locales.

---

## Reglas del negocio
* **Reserva de Espacio Tipográfico**: El texto del título del Hero no debe exceder las dos líneas de visualización en pantallas móviles para evitar colisiones con el botón de acción principal.
* **Comportamiento de Autoplay**: El carrusel de productos destacados debe pausar su autoreproducción automáticamente al posar el cursor del mouse encima de cualquiera de las tarjetas de producto.
* **Exclusión de Desplazamiento por Teclado**: Los elementos de video de fondo no deben capturar el foco del tabulador de teclado para asegurar una navegación continua por los enlaces activos.

---

## Restricciones
* El carrusel Hero principal debe limitarse a un máximo de 5 diapositivas activas concurrentes para garantizar velocidad de carga y no fatigar al usuario con excesos de información.
* Está estrictamente prohibido el uso de ventanas emergentes (popups) agresivas invasivas que interrumpan el flujo de exploración inicial del visitante.

---

## Permisos
* La visualización y navegación del Storefront es pública y libre a nivel mundial.

---

## Estados posibles
* **Modo Público (Storefront)**: Carga el HTML prerenderizado y optimizado con animaciones GSAPScrollTriggers completas.
* **Modo Previsualización (Studio Canvas)**: Desactiva los enlaces de navegación y optimiza el repintado dinámico de HSL tokens para edición interactiva de la administradora.

---

## Validaciones
* El formulario de suscripción a boletines debe validar sintácticamente que el texto introducido corresponda a una estructura de correo electrónico válida (`ejemplo@dominio.com`) antes de activar el botón de registro.

---

## Criterios de aceptación
* El Storefront principal debe conseguir una puntuación mínima de velocidad de carga de **90/100** en auditorías Lighthouse móviles de rendimiento.
* El desplazamiento visual de bloques (CLS) durante la carga interactiva de la página de inicio debe ser estrictamente **0.0**.
* Los videos del Hero deben iniciar su autoreproducción silenciosa en menos de **500ms** tras completarse la carga de la estructura HTML inicial.

---

## Experiencia esperada
La página de inicio debe sentirse como una revista de moda premium interactiva. Las animaciones deben deslizar y desvanecerse de forma imperceptible pero satisfactoria. La paleta de colores cromática de tema debe integrarse de forma armoniosa con la fotografía de las joyas.

---

## Indicadores de éxito
* Tasa de permanencia de nuevos visitantes en el Storefront: **Superior a 2 minutos**.
* Tasa de rebote (bounce rate) en la página principal: **Inferior al 35%**.
* CTR (Click-Through Rate) en los botones de acción principales (CTA) de diapositivas Hero: **Superior al 8%**.

---

## Dependencias funcionales
* **Módulos Requeridos**: Catálogo de Productos y Colecciones (para suministrar existencias e imágenes de joyas a los grids destacados), Experience Studio (para recuperar los tokens de variables de color de tema y ordenación de slots).

---

## Riesgos
* Pérdida de nitidez visual o retrasos de velocidad si la administradora introduce imágenes con pesos excesivos sin optimización en la CDN externa.

---

## Futuras evoluciones
* Integrar transmisiones de video en vivo (Live Shopping) controladas desde el back-office para interactuar con la comunidad.
* Agregar soporte para banners adaptativos dinámicos que varíen el mensaje promocional según la procedencia geográfica del visitante (ej. mostrar banners especiales exclusivos para entregas rápidas en distritos específicos de Lima).
