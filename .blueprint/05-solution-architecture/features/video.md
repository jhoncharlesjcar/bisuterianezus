# Feature: Video Commerce

## Objetivo técnico
Implementar un sistema de previsualización y reproducciones de bucles de video de alta costura adaptativo optimizado, garantizando la autoreproducción síncrona en silencio, controlando la carga diferida de bytes y mitigando las demoras de bloqueo de hilo de render en celulares.

---

## Arquitectura propuesta
Se propone una estructura de **Video Stream Adaptativo**:
* **Cloudinary CDN Adapter**: Servidor de distribución de video que procesa los archivos subidos, adaptando de forma dinámica el códec y tasa de compresión (`f_auto,q_auto`) según el tipo de navegador y la velocidad de red detectada.
* **Lazy Video Player**: Componente visual del lado del cliente que posterga la inserción del elemento `<video>` en el DOM hasta que el banner correspondiente se aproxime a la pantalla, reduciendo descargas de bytes iniciales.

---

## Responsabilidades
* **Video Player Controller**: Administrar el ciclo de autoreproducción silenciosa, gestionar el redimensionamiento proporcional para evitar desbordes visuales y controlar errores de carga de red de datos.
* **Cloudinary URL Builder**: Función utilitaria pura que estructura y formatea las URLs del video inyectando parámetros de optimización estéticos y de peso.

---

## Flujo técnico
1. El Servidor de Next.js renderiza estáticamente la Home e inyecta la URL del video optimizada.
2. El Lazy Video Player inicia en estado inactivo, dibujando una fotografía de portada (poster) de gran definición en tonos beige.
3. El controlador detecta que el banner está en pantalla ➔ inyecta el nodo de video en el DOM de forma silenciosa.
4. Se inicia la autoreproducción con propiedades obligatorias: `muted=true`, `autoplay=true`, `loop=true`, `playsinline=true`.
5. Si la reproducción tiene éxito ➔ la foto de portada se desvanece de opacidad suavemente revelando el video en bucle a 60 FPS de forma fluida.

---

## Dependencias
* **Dominios Requeridos**: Experience Studio (para recuperar los enlaces de videos cargados desde el CMS), Media Library (para persistir los registros de activos en base de datos).

---

## Riesgos técnicos
* El navegador del celular del cliente puede bloquear de forma agresiva la autoreproducción si el video no posee la etiqueta de silencio (`muted`) configurada correctamente, mostrando una pantalla en blanco. Se mitiga forzando la inyección de la propiedad de silencio en el servidor de forma inalterable.
* Saturación de descargas de datos móviles si se cargan múltiples videos pesados en la misma página. Se limita a un máximo de un video activo por página.

---

## Estrategia de escalabilidad
La arquitectura de URLs de video diferidas está diseñada de forma agnóstica al proveedor CDN, permitiendo migrar de Cloudinary a otros servicios de almacenamiento multimedia en el futuro simplemente modificando el helper del URL Builder de Nezus.

---

## Estrategia de rendimiento
* Los videos se comprimen y formatean de forma preferente en códecs modernos eficientes (`WebM` / `H.265`), reduciendo el consumo de ancho de banda a la tercera parte contra el formato MP4 clásico.
* El reproductor de video suspenderá la reproducción de forma automática cuando el banner salga del viewport, liberando ciclos de procesamiento CPU en móviles.

---

## Estrategia de seguridad
No aplica (capa estética de videos de campaña).

---

## Estrategia de recuperación ante errores
Si el video no se puede descargar o la conexión móvil se interrumpe ➔ el Lazy Video Player interrumpe la reproducción de forma silenciosa y mantiene visible de forma indefinida la fotografía de portada poster, asegurando que la administradora y clientes nunca visualicen cajas negras vacías de video roto.

---

## Estrategia de mantenimiento
Los activos de video cargados desde el CMS se guardan en la tabla `studio_media` a nivel relacional, permitiendo auditar el peso y procedencia de cada activo de forma centralizada en el back-office.

---

## Consideraciones futuras
* Integrar interactividad táctil directa (Shoppable Video) permitiendo clicar en puntos activos sobre el video para abrir el cajón lateral de compra rápida de la joya expuesta.
