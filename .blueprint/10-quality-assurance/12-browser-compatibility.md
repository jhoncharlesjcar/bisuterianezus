# Compatibilidad de Navegadores (12-browser-compatibility.md)

La experiencia de Nezus debe lucir exquisita y fluir a 60 FPS en todos los navegadores principales del mercado.

---

## Matriz de Compatibilidad de Navegadores

| Navegador | Versión Mínima | Estado | Notas de Validación |
| :--- | :--- | :--- | :--- |
| **Google Chrome** | 100+ | Soportado | Entorno de desarrollo base. 60 FPS en transiciones. |
| **Apple Safari** | 15+ | Soportado | Crítico para iOS. Validar soporte de Intersection Observer en videos. |
| **Mozilla Firefox** | 98+ | Soportado | Verificar renderizado tipográfico de Editorial Serif. |
| **Microsoft Edge** | 100+ | Soportado | Mismo comportamiento de render de Chrome (Chromium). |

---

## Pautas de Verificación
* Auditar el soporte de animaciones `clip-path` y el bridge `postMessage` en Safari móvil, garantizando el aislamiento seguro de iframes.
