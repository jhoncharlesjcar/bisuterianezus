# Motion System

## Estado
Parcial / Duplicado (La directiva de movimiento editorial de GSAP está implementada en títulos y grillas; sin embargo, coexiste con Framer Motion, duplicando librerías y dividiendo la física de transiciones en el código).

---

## Objetivo
Expresar la identidad de "Lujo Artesanal" a través de un comportamiento dinámico pausado, elegante y editorial, alejando la interfaz de la física tecnológica e instantánea y dirigiendo el ojo del usuario hacia los puntos calientes de conversión con transiciones fluidas a 60 FPS.

---

## Descripción General
El módulo Motion System coordina las transiciones y animaciones visuales de Nezus. En lugar de utilizar rebotes (bounces) o aceleraciones bruscas, se priorizan revelados mediante máscaras de recorte vertical (`clip-path`), desvanecimientos progresivos y desplazamientos verticales sutiles. La orquestación se realiza principalmente con GSAP y su plugin ScrollTrigger para reaccionar a la posición del scroll de forma óptima, reservando Framer Motion para transiciones secundarias en modales y cajones.

---

## Usuarios
* **Cliente**: Experimenta la suavidad visual y el ritmo de aparición de los textos y fotos de campaña al hacer scroll.
* **Sistema (GSAP / ScrollTrigger)**: Monitorea las coordenadas del scroll en el cliente y gatilla las transformaciones en la GPU de forma progresiva.

---

## Casos de Uso
* **Revelar Títulos con Máscara (`AnimatedTitle`)**: Dividir encabezados en letras y deslizarlas de abajo hacia arriba de forma secuencial (stagger) dentro de contenedores con desborde oculto (`overflow-hidden`).
* **Revelar Diapositivas de Campaña**: Mostrar banners fotográficos simulando el descorrer de un velo utilizando máscaras de recorte vertical (`clip-path`).
* **Hacer Parallax Sutil**: Desplazar imágenes de fondo a velocidades menores que el scroll del texto para generar profundidad espacial en las landings.
* **Aplicar Hover Táctil de Tarjetas**: Ampliar suavemente la escala de las fotos de producto en grillas de forma casi imperceptible al posar el cursor.

---

## Flujo Funcional
1. El Cliente accede a la tienda o página principal de Nezus.
2. React monta el DOM de la página y el componente `AnimatedTitle` separa las cadenas de texto del título en caracteres independientes envueltos en elementos `<span>`.
3. Se inicializa el hook `useGSAP()` de GreenSock:
   * Se registra el plugin `ScrollTrigger`.
   * Se define la referencia del contenedor de animación (scope).
4. El Cliente desplaza la página hacia abajo ➔ ScrollTrigger detecta el ingreso del elemento al viewport.
5. Se dispara la línea de tiempo de animación (GSAP Timeline):
   * Las letras del título se desplazan de `y: "100%"` a `y: "0%"` con una duración de `1.1s` y una curva de aceleración personalizada (`power3.out`).
   * Se aplica un retraso secuencial uniforme (stagger) de `0.03s` por letra para mantener el ritmo visual constante.
6. La GPU del dispositivo del cliente procesa de forma directa las propiedades físicas (`transform`, `opacity`) a 60 FPS sin recalcular las posiciones del layout del navegador.

---

## Componentes
* **`AnimatedTitle`** ([components/ui/animated-title.tsx](file:///c:/Users/Usuario/Desktop/nezus-website-main/components/ui/animated-title.tsx)): Componente primario de animación tipográfica. Utiliza GSAP y ScrollTrigger para realizar la división y desvanecimiento secuencial de letras.
* **`TextReveal`** ([components/ui/text-reveal.tsx](file:///c:/Users/Usuario/Desktop/nezus-website-main/components/ui/text-reveal.tsx)): Componente de animación secundaria que utiliza Framer Motion para la aparición de bloques de texto generales.

---

## Hooks
* **`useGSAP`** ([node_modules/@gsap/react](file:///c:/Users/Usuario/Desktop/nezus-website-main/node_modules/@gsap/react)): Hook oficial de integración de GreenSock con React. Garantiza la remoción automática de animaciones y ScrollTriggers al desmontarse los componentes, previniendo fugas de memoria en el navegador.

---

## Providers
No aplica.

---

## Contextos
* **`StudioPreviewContext`**: Comprueba si el storefront se está visualizando dentro del Experience Studio para desactivar ScrollTriggers o animaciones pesadas de entrada si se está en modo de edición de bloques, optimizando el rendimiento del editor.

---

## Flujo de Datos
```
[Scroll del cliente ingresa al viewport de sección]
                         ↓
[ScrollTrigger detecta la intersección de coordenadas]
                         ↓
[GSAP Timeline inicializa la transición]
                         ↓
[Aplica animaciones CSS transform-gpu (translateY, opacity)]
                         ↓
[GPU dibuja la animación en pantalla a 60 FPS]
```

---

## Base de Datos
Este módulo opera completamente del lado del cliente, por lo que no realiza lecturas ni escrituras sobre la base de datos para la ejecución física de las transiciones.

---

## Endpoints
No aplica.

---

## Dependencias
* **Módulos de los que depende**: `gsap` (librería principal), `@gsap/react` (envoltura), `framer-motion` (librería secundaria de transiciones).
* **Módulos que dependen de él**: Secciones del Storefront (`FeaturedProducts`, `Lookbook`, `About`), catálogo de productos (`TiendaContent`) y la cabecera (`Header`).

---

## UX
* **Lujo Artesanal**: El movimiento transmite delicadeza y solemnidad. Se evitan giros o rebotes elásticos tridimensionales.
* **Hover de Productos**: Tarjetas de joyas con zoom de imagen limitado a escala `1.02` (2%) transicionado a lo largo de `1800ms` para sugerir calidad táctil y refinada.
* **Scrubbing Desactivado**: Las transiciones de texto corren de forma libre una vez disparadas (no ligadas al retroceso del scroll) para evitar la fatiga visual.

---

## Accesibilidad & Reducción de Movimiento
* **Estado actual**: Deficiente. Las animaciones de GSAP no verifican si el sistema del usuario tiene activada la preferencia de reducción de movimiento (`prefers-reduced-motion: reduce`), lo que puede provocar mareos o malas experiencias en usuarios sensibles.

---

## SEO
* **Impacto**: Positivo. A diferencia de otros sistemas de animación que ocultan el texto por JavaScript antes de renderizar, `AnimatedTitle` y `TextReveal` mantienen los textos legibles en el HTML estático de origen de Next.js, asegurando la indexación completa en los buscadores.

---

## Rendimiento
* **Duplicación de Motores**: Cargar dos librerías completas de física (GSAP + Framer Motion) infla los bundles de JavaScript descargados.
* **Aceleración por Hardware**: Las animaciones de GSAP se limitan a alterar propiedades aceleradas por GPU (`transform`, `opacity`) y aplican de forma idónea propiedades CSS `will-change` para evitar re-flujos de diseño (reflows).

---

## Seguridad
No aplica.

---

## Limitaciones actuales
* La configuración de easing y velocidad no está unificada en variables globales (se definen de forma ad-hoc en cada archivo de componente).
* Falta de soporte de reducción de movimiento por accesibilidad.

---

## Riesgos
* Fugas de memoria o bloqueos de scroll en dispositivos móviles si se apilan múltiples animaciones concurrentes con ScrollTrigger sin limpieza de scopes de GSAP.

---

## Oportunidades de mejora
* Unificar todas las transiciones del storefront bajo un solo motor físico de GSAP y remover Framer Motion de las dependencias del proyecto.
* Configurar validaciones del query de medios `prefers-reduced-motion` para desactivar transiciones complejas de forma automática en GSAP.

---

## Archivos relacionados
* `components/ui/animated-title.tsx`
* `components/ui/text-reveal.tsx`
* `features/products/product-card.tsx`
* `.agents/skills/nezus-motion/SKILL.md`

---

## Dependencias técnicas
* `gsap` (motor de animación)
* `@gsap/react` (puente de ciclo de vida con React)
* `framer-motion` (librería secundaria)

---

## Resumen Ejecutivo
El sistema de animación de Nezus refleja con éxito la identidad de lujo artesanal a través de movimientos lentos y revelados elegantes con máscaras de recorte vertical, optimizando la visualización de los textos para posicionamiento SEO. Sin embargo, la coexistencia innecesaria de Framer Motion y GSAP y la ausencia de controles para reducción de movimiento por accesibilidad representan áreas técnicas que deben corregirse para consolidar una arquitectura de animación óptima a escala Enterprise.
