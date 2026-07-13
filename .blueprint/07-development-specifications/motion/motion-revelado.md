# Feature: Motion Language reveals por GPU

---

## Objetivo
Implementar la biblioteca de movimiento y transiciones de páginas (Motion Language) de Nezus, configurando timelines, staggers y efectos de revelado de fotos mediante máscaras vectoriales clip-path que operen exclusivamente a través de aceleración por hardware GPU a 60 FPS estables.

---

## Contexto
Establece el sello sensorial del atelier digital Nezus, emulando la física delicada de una revista impresa de alta costura, diferenciándolo de interfaces tecnológicas aceleradas o animaciones elásticas vulgares.

---

## Referencias
* Technical Design: [motion.md](file:///c:/Users/Usuario/Desktop/nezus-website-main/.specs/05-technical-design/features/motion.md)
* Rule Book: [AGENTS.md](file:///c:/Users/Usuario/Desktop/nezus-website-main/AGENTS.md) (Filosofía de Animación Nezus)
* Skill: `nezus-motion`

---

## Alcance
* **Permitido**: Animaciones utilizando GSAP ScrollTriggers o CSS sobre transformaciones 2D/3D (`translate3d`, `scale`) y opacidad. Revelado de velos de fotografías mediante clip-path.
* **Fuera de Alcance**: Rebotes (bounces), aceleraciones violentas o giros 3D agresivos en menús, botones o títulos.

---

## Dependencias
* Maquetación base del Storefront (`F13`)

---

## Archivos involucrados
* `[NUEVO]` `features/motion/reveal-mask.tsx` (Componente de revelado de máscaras de imagen)
* `[NUEVO]` `features/motion/scroll-reveal.tsx` (Componente contenedor de gatillos de desplazamiento)

---

## Flujo esperado
1. El Cliente desplaza la página de catálogo hacia abajo.
2. El ScrollReveal detecta que una tarjeta de joya entra en el viewport.
3. Se activa el timeline de la máscara.
4. El clip-path de la imagen se despliega suavemente de izquierda a derecha (o de arriba hacia abajo) simulando el descorrer de un velo.
5. El título de la joya se desliza verticalmente en cascada con retraso sutil (stagger).

---

## Casos exitosos
* Revelado limpio a 60 FPS de las fotos de campaña de joyería sin desajustar el flujo.

---

## Casos de error
* Caídas de framerate por debajo de 30 FPS ➔ suspensión automática de animaciones complejas, reemplazándolas por fundidos estáticos.

---

## Estados
* **Disabled**: Si el sistema del usuario tiene activa la directiva `prefers-reduced-motion`.

---

## Validaciones
* Prohibido animar propiedades de maquetación: `width`, `height`, `margin`, `padding`, `top`, `left`, `right`, `bottom`. Su uso causará rechazo de PR.

---

## Reglas de negocio
* El movimiento debe dirigir la atención hacia lo más valioso del atelier: las fotos del catálogo de joyas y sus detalles.

---

## Requisitos UX
* Movimiento pausado, refinado y sutil. Transiciones lineales desaceleradas de entrada.

---

## Requisitos técnicos
* Uso de la propiedad CSS `will-change` con moderación sobre transformaciones para forzar la creación de capas de renderizado en la tarjeta gráfica GPU.

---

## Seguridad
* No aplica (capa interactiva).

---

## Performance
* Compartir gatillos de ScrollTrigger en contenedores comunes para evitar fugas de memoria y sobrecarga en el hilo principal del navegador.

---

## Criterios de aceptación
* [ ] Las animaciones corren a 60 FPS estables en navegadores móviles.
* [ ] Se inactiva la animación al detectar la bandera de reducción de movimiento activa en el sistema.

---

## Casos de prueba
* *TC-MR-01*: Validar con la herramienta FPS Meter de Google Chrome que el desplazamiento y carga de tarjetas mantenga una tasa fluida en móviles gama media.

---

## Riesgos
* Degradación severa en pantallas móviles antiguas. Mitigado usando fallbacks seguros automáticos basados en CSS plano.

---

## Rollback
* Desactivar las importaciones de las animaciones en `app/layout.tsx` o desinstalar la librería de interactividad física asociada.

---

## Documentación que debe actualizarse
* `AGENTS.md` (si la física de animación evoluciona).

---

## Estado
Ready
