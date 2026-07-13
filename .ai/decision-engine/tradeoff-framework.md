# tradeoff-framework.md: Marco de Compensaciones (Trade-off Framework)

Este documento detalla las reglas objetivas para balancear conflictos de diseño e ingeniería.

---

## ⚖️ Reglas de Resolución de Conflictos

### 1. UX vs Performance
* *Regla*: Si una mejora de interacción visual degrada el LCP sobre los 2.0s o baja los frames por segundo (FPS) de 60, la animación debe optimizarse por hardware GPU (mutaciones transform/opacity) o reducir su complejidad. El rendimiento es parte del lujo.

### 2. SEO vs Animaciones
* *Regla*: Las animaciones dinámicas de texto o contenido no deben ocultar la semántica HTML original para rastreadores (crawlers). Se inyectan esquemas estructurados JSON-LD nativos en servidor, delegando la animación al cliente tras la hidratación.

### 3. Elegancia vs Complejidad
* *Regla*: Evitar duplicidades de librerías visuales (ej. GSAP y Framer Motion). La elegancia debe resolverse con código minimalista y limpio para reducir la deuda técnica.

### 4. Automatización vs Control Manual
* *Regla*: El CMS (Experience Studio) automatiza las tareas técnicas en segundo plano, pero la administradora debe conservar el control visual del resultado final mediante borradores y previsualizaciones antes de publicar.
