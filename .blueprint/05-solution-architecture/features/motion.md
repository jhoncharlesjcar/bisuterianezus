# Feature: Motion & Animations

## Objetivo técnico
Implementar una directiva de movimiento y transiciones de páginas refinadas basadas en animaciones optimizadas por GPU, garantizando tasas estables de refresco de 60 FPS en dispositivos móviles sin bloquear el hilo principal de render del navegador.

---

## Arquitectura propuesta
Se propone una estructura de **Animación por Aceleración de Hardware**:
* **Animation Controller**: Módulo de Javascript del lado del cliente que orquesta los gatillos de animación al entrar en escena (ScrollTriggers) y manipula exclusivamente propiedades CSS aceleradas por la tarjeta gráfica GPU (tales como `transform: translate3d/scale` y `opacity`).
* **Mask Sweep Directives**: Transiciones que manipulan clip-paths vectoriales de forma limpia, simulando el descorrer de velos editoriales sobre imágenes y títulos.

---

## Responsabilidades
* **ScrollTrigger Manager**: Registrar, inicializar y remover de forma segura los gatillos de desplazamiento vertical en el storefront, evitando fugas de memoria.
* **AnimatedTitle Component**: Fragmentador de textos que divide títulos y anima de forma secuencial ordenada cada letra (`span`) de abajo hacia arriba de forma elegante.
* **Page Transition Hook**: Controlador que intercepta los clics de enlaces y retarda levemente el desmontaje de la página actual para ejecutar la animación de salida y fundido antes de cargar la nueva ruta.

---

## Flujo técnico
1. El Cliente accede a la Home ➔ el componente `AnimatedTitle` recibe el título comercial.
2. El fragmentador divide el texto en caracteres envueltos en contenedores invisibles con propiedad `overflow-hidden`.
3. El ScrollTrigger Manager detecta que la sección del título ingresa en el viewport ➔ activa el timeline de animación.
4. Las letras se desplazan verticalmente (`translateY(100%)` a `translateY(0%)`) en una cascada de retraso sutil (stagger 20ms) con una desaceleración pausada.
5. Al hacer scroll hacia abajo ➔ las fotos de catálogo aplican la directiva de máscara clip-path de forma sutil y progresiva conforme ingresan en pantalla.

---

## Dependencias
* **Dominios Requeridos**: Módulo de Catálogo y Storefront (para inyectar los comportamientos interactivos en las grillas y fichas de joyas), Estilos Globales (para coordinar variables CSS HSL de fondo).

---

## Riesgos técnicos
* Degradación severa del rendimiento móvil si se animan propiedades de maquetación tradicionales que fuercen reajustes de diseño repetitivos en el navegador (tales como `width`, `height`, `margin` o `top/left`). Se prohíbe de forma forzada la animación de estas propiedades; solo se admite el uso de `transform` y `opacity`.

---

## Estrategia de escalabilidad
El gestor de animaciones se encapsula en hooks y componentes reutilizables abstractos (`AnimatedTitle`, `ScrollReveal`), permitiendo inyectar animaciones estéticas de lujo a nuevas secciones añadidas desde el Experience Studio sin re-escribir lógica de animación.

---

## Estrategia de rendimiento
* Las animaciones se ejecutarán estrictamente del lado del cliente, desactivándose en el render inicial del servidor para reducir el TTFB.
* El ScrollTrigger Manager compartirá gatillos comunes en contenedores compartidos para evitar poblar la memoria del navegador de listeners concurrentes redundantes.

---

## Estrategia de seguridad
No aplica (capa de interactividad estética).

---

## Estrategia de recuperación ante errores
Si el navegador móvil del cliente no soporta animaciones avanzadas o presenta problemas de rendimiento ➔ el sistema detecta la falta de compatibilidad e interrumpe la animación de forma automática, aplicando de inmediato estilos CSS de visibilidad estática tradicionales como fallback seguro para garantizar la legibilidad.

---

## Estrategia de mantenimiento
Toda lógica de animación se confina al directorio `features/motion/` de forma centralizada, desterrando declaraciones de animación ad-hoc dispersas en los componentes del Storefront.

---

## Consideraciones futuras
* Integrar soporte de reducción de movimiento automático leyendo la propiedad del sistema del usuario (`prefers-reduced-motion`) para proteger a personas con sensibilidades visuales o vestibulares.
