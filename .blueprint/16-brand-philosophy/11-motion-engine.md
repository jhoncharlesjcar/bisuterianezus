# ESPECIFICACIÓN TÉCNICA: NEZUS MOTION ENGINE

El **Nezus Motion Engine** es el responsable de coordinar, sincronizar y controlar todo el movimiento físico e interactivo del proyecto Nezus. Su misión principal es traducir la filosofía de "Calma y Artesanía" en el comportamiento de desplazamiento y transición digital, asegurando un rendimiento sobresaliente y un acoplamiento laxo entre los módulos de visualización y las librerías físicas subyacentes.

---

## 1. Misión
Garantizar una experiencia de navegación que emule la lectura de una revista editorial inmersiva de alta costura, donde la tecnología desaparece y el movimiento se percibe natural, orgánico, silencioso y pausado.

---

## 2. Responsabilidades del Sistema
* **Control de Desplazamiento (Smooth Scroll):** Suavizar el scroll del navegador web para evitar arranques y detenciones violentas en sistemas de escritorio, tabletas y móviles.
* **Orquestación de Gatillos de Desplazamiento (ScrollTrigger Coordinate):** Servir como único punto de sincronización y recalibrado para los disparadores de GSAP (`ScrollTrigger.refresh()`), evitando saltos gráficos causados por la carga asíncrona de imágenes.
* **Respeto a la Accesibilidad (Motion Access):** Desactivar automáticamente todas las transiciones físicas y suavizados si el usuario tiene configurada la preferencia de sistema de "reducción de movimiento" (`prefers-reduced-motion`).
* **Desacoplamiento Tecnológico (Loose Coupling):** Aislar las API físicas (como Lenis o cualquier motor de scroll del futuro) para que el resto del sitio interactúe con el movimiento a través de interfaces unificadas y abstractas.

---

## 3. Arquitectura Conceptual del Motor

El Motion Engine actúa como un mediador de eventos entre el DOM, la física de scroll del navegador, y la suite de animación GSAP.

```mermaid
graph TD
    A[Navegador / Scroll Event] --> B[Nezus Motion Engine]
    B --> C[Driver: Lenis / Smooth Scroll Driver]
    B --> D[Integration: GSAP & ScrollTrigger]
    D --> E[Product Card Animations]
    D --> F[Category Banner Reveal Mask]
    D --> G[Editorial Storytelling Parallax]
```

### Desacoplamiento de Lenis
* **Lenis como Sub-Motor:** Lenis es únicamente un driver o motor interno que se ejecuta por debajo de la interfaz del Motion Engine. El código del cliente y los componentes del e-commerce nunca llaman a `new Lenis()` directamente.
* **Consumo de Eventos a Través del Engine:** Toda interacción externa con el scroll (ej. detener el scroll para abrir un modal de menú, hacer scroll automático hacia una sección, o escuchar la posición actual del viewport) se realiza invocando la API unificada del `NezusMotionEngine`.
* **Beneficio:** Si en el futuro se decide migrar a otra tecnología de scroll suave (o si el estándar nativo de CSS evoluciona lo suficiente), la sustitución se realiza únicamente dentro del driver del Motion Engine, sin tocar un solo componente de la tienda.

---

## 4. Integración con GSAP y ScrollTrigger
* **Sincronización de Tiempos:** El Motion Engine alimenta el bucle de actualización (`ticker`) de GSAP con los valores suavizados de desplazamiento provistos por el driver.
* **Coordinación de Animaciones:** Las máscaras de barrido vertical (`clip-path`) de los banners de categoría y los efectos de escala suave (`scale-103`) de las tarjetas de productos se gatillan de forma sincronizada con el scroll suave para evitar tartamudeos o desajustes de fotogramas.
* **Recalibrado Automático:** El motor proporciona métodos globales para actualizar los límites espaciales tras la hidratación de datos o el cambio de filtros en la tienda.

---

## 5. Experiencia Editorial y Ritmo Visual
* **El Ritmo de la Revista de Moda:** El scroll no se siente "ultra-deslizable" ni "resbaloso" como una aplicación móvil de tecnología rápida. Se configura con un factor de fricción controlado (`damp: 0.85` a `1.1` o similar en el driver) para obligar a una navegación reposada.
* **Calma Inmersiva:** Las pausas al final de cada sección tienen intención. El espaciado visual en la pantalla y el scroll suave invitan al usuario a detener la mirada, a contemplar el detalle de la joya de autor y a comprender su historia.

---

## 6. Rendimiento y Optimización
* **Uso de GPU:** Las animaciones controladas por el Motion Engine se limitan a propiedades aceleradas por hardware: `transform` (2D/3D), `opacity` y máscaras `clip-path` optimizadas.
* **Eliminación de Reflows:** Ninguna animación calcula dimensiones físicas del DOM en tiempo de ejecución (evitando `offsetWidth`, `offsetHeight` o `getBoundingClientRect` repetitivos) para asegurar una tasa constante de **60 FPS** en pantallas Retina y ProMotion de 120Hz.
* **Manejo de Garbage Collection:** Los listeners de eventos del Motion Engine se limpian automáticamente al desmontar componentes de página, previniendo fugas de memoria en la transición de rutas de Next.js.
