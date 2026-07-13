# Barreras de Calidad - Quality Gates (11-quality-gates.md)

Este documento define los controles y umbrales de aceptación obligatorios que cada funcionalidad debe superar antes de marcarse como finalizada en el ciclo de vida del producto **Nezus Bisutería**.

---

## 1. Controles y Umbrales Obligatorios

| Criterio de Control | Métodos de Verificación | Umbral Mínimo Requerido (Gate) |
| :--- | :--- | :--- |
| **Funcionalidad** | Pruebas manuales cruzadas y E2E automáticas en Cypress o Playwright. | 100% de caminos felices y de manejo de errores probados con éxito. |
| **Estética y UX** | Auditoría visual de diseño e interacciones con el Product Owner. | Coincidencia exacta con mockups. Movimiento GPU sutil, sin rebotes en menús primarios. |
| **Animación** | Profiling de rendimiento en navegador móvil Chrome/Safari. | Framerate estable de **60 FPS** en transiciones. |
| **Accesibilidad** | Validación de contrastes y marcados con WAVE o AXE Core. | Cumplimiento del estándar **WCAG 2.1 nivel AA**. Atributos `alt` obligatorios. |
| **SEO** | Lighthouse y validador de datos estructurados de Google. | Puntuación SEO de **100/100**. JSON-LD estructurado validado sin advertencias. |
| **Rendimiento** | Auditoría en redes móviles lentas simuladas (3G Fast). | Puntuación de Performance Lighthouse **> 90/100**. TTFB **< 200ms**. CLS = **0**. |
| **Seguridad** | Análisis de vulnerabilidades y comprobación de base de datos. | 100% de tablas públicas con RLS activo. Validaciones sintácticas en inputs de formularios. |
| **Responsividad** | Pruebas de maquetación en pantallas de 360px (mobile) a 1920px (desktop). | Elementos adaptados de forma cómoda con amplios espaciados para "respirar" visualmente. |

---

## 2. Proceso de Cierre de Feature (Checklist para QA)

Antes de considerar una característica para su empaquetamiento en producción, el QA Lead y el Scrum Master validarán:

1. **[ ] Aprobación de Accesibilidad**: Las etiquetas interactivas son navegables con teclado (Tabulación), y los botones poseen nombres descriptivos utilizables por lectores de pantalla.
2. **[ ] Aprobación de Core Web Vitals**: No se introduce código administrativo al storefront público y las imágenes se renderizan de forma diferida.
3. **[ ] Aprobación de Movimiento**: Se respeta de forma irrestricta la Regla de Oro de la Filosofía de Animación de Nezus:
   > *"NUNCA implementes una animación solo porque se ve bonita. Cada animación debe responder a una intención narrativa y tener un propósito claro."*
4. **[ ] Aprobación de Rollback**: El procedimiento de Feature Flags o retiro rápido de la funcionalidad se encuentra testeado y verificado en entornos de staging.
