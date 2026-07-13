# Lista de Control de Desarrollo (development-checklist.md)

Este documento es una lista de verificación obligatoria que debe completarse antes de presentar cualquier Pull Request para revisión en **Nezus Bisutería**. Su objetivo es garantizar la consistencia, el rendimiento y la seguridad del sistema en cada incremento.

---

## Checklist de Calidad para Desarrollo

### 1. Cumplimiento de Especificaciones
* [ ] **Respeta la Product Specification**: La funcionalidad satisface directamente una regla de negocio declarada en la Fase 2, sin interpretaciones ni excesos de alcance.
* [ ] **Respeta la UX Specification**: Todos los componentes visuales e interactivos coinciden exactamente en tipografía, colores, espaciados y comportamiento con los mockups aprobados.
* [ ] **Respeta la Arquitectura**: El código se acopla a las pautas de separación de responsabilidades y modularidad de la Fase 5.

### 2. Estabilidad e Integridad
* [ ] **No rompe otras Features**: Se han ejecutado pruebas de regresión locales para verificar que el nuevo código no altere módulos preexistentes.
* [ ] **Manejo de Errores Robustecido**: Las llamadas a APIs y operaciones de base de datos están envueltas en bloques `try/catch` con fallbacks visuales amigables para el usuario.
* [ ] **Seguridad Validada**: Las consultas SQL respetan las políticas RLS y los parámetros de API están sanitizados contra inyecciones de código.

### 3. Experiencia Visual y Responsive
* [ ] **Responsive Validado**: El diseño se adapta de forma fluida y sin desbordamientos de pantalla en resoluciones móviles (desde 360px), tabletas y pantallas de escritorio.
* [ ] **Filosofía de Animación de Nezus**: Las transiciones respetan las directrices de `AGENTS.md` (sin rebotes juguetones, movimientos sutiles basados en GPU, clip-paths correctos).
* [ ] **Reducción de Movimiento**: Soporte a la directiva `prefers-reduced-motion` incorporada.

### 4. SEO y Accesibilidad
* [ ] **SEO Validado**: La estructura jerárquica de encabezados (H1-H3) es correcta y las imágenes cuentan con atributos `alt` descriptivos.
* [ ] **Marcado Estructurado**: Los esquemas JSON-LD (si aplica) se inyectan correctamente en el servidor.
* [ ] **Accesibilidad Validada**: Cumplimiento de WCAG 2.1 AA (contraste de color, navegación con teclado por tabulación y etiquetas `aria-label`).

### 5. Rendimiento y Optimización
* [ ] **Core Web Vitals**: Puntuación móvil de rendimiento Lighthouse > 90/100.
* [ ] **Carga Diferida**: Lazy loading de imágenes inferiores y loops de video pesados.
* [ ] **Sin Deuda Técnica**: Cero advertencias de linters, sin variables huérfanas y código libre de notas temporales tipo `TODO` o `FIXME`.

---

## Firma de Cumplimiento

Al abrir un Pull Request, el desarrollador debe adjuntar esta lista completada en el cuerpo del PR, declarando bajo responsabilidad que cada uno de los puntos anteriores ha sido validado satisfactoriamente.
