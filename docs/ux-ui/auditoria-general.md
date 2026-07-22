# 💎 Auditoría de Experiencia de Usuario (UX) y Diseño de Interfaz (UI) - Nezus Bisutería

Este documento consolida la auditoría de diseño UX/UI de la plataforma e-commerce de Nezus. Para cumplir con la directiva de organizar y separar las especificaciones de diseño y los reportes de usabilidad, se ha creado una estructura modular dentro de la carpeta [docs/ux-ui](file:///c:/Users/Usuario/Desktop/nezus-website-main/docs/ux-ui/):

1. **[Resumen y Auditoría General](file:///c:/Users/Usuario/Desktop/nezus-website-main/docs/ux-ui/auditoria-general.md)**: Alcance, metodología, hallazgos críticos y recomendaciones de usabilidad global.
2. **[Auditoría de Versión Escritorio (Desktop)](file:///c:/Users/Usuario/Desktop/nezus-website-main/docs/ux-ui/auditoria-desktop.md)**: Detalle del comportamiento en computadoras, cabeceras fijas, carrusel de campaña, flujo de catálogos y el panel *Experience Studio*.
3. **[Auditoría de Versión Móvil y Tablet](file:///c:/Users/Usuario/Desktop/nezus-website-main/docs/ux-ui/auditoria-mobile-tablet.md)**: Análisis del comportamiento responsive, menús hamburguesa, accesibilidad de controles táctiles, áreas de interacción (tap targets) y soporte para gestos.
4. **[Especificaciones del Sistema de Diseño](file:///c:/Users/Usuario/Desktop/nezus-website-main/docs/ux-ui/sistema-diseño-specs.md)**: Centralización de la identidad visual de Nezus (colores, tipografía, bordes y animaciones GSAP/Motion) separada del código de programación.

---

## 🎯 Metodología y Criterios de Evaluación

La auditoría se ha realizado aplicando metodologías profesionales de diseño de productos digitales:
*   **Evaluación Heurística de Nielsen**: Prevención de errores, consistencia del sistema, flexibilidad de uso y diseño minimalista.
*   **Accesibilidad Web (WCAG 2.1 AA)**: Pruebas de contraste de color, legibilidad en fuentes serif display, navegación mediante teclado y compatibilidad con modos de accesibilidad física (movimiento reducido).
*   **Directivas de Animación Nezus**: Comparativa frente a las reglas internas del proyecto (`AGENTS.md` - *Filosofía de Animación Nezus*).
*   **Usabilidad en Conversión (DTC/E-commerce)**: Fluidez en el embudo de compra, claridad en llamadas a la acción (CTAs) y áreas táctiles mínimas según pautas de Apple y Android (mínimo $44 \times 44\text{ px}$).

---

## 🚨 Hallazgos Críticos Identificados

A continuación, se resumen los fallos más severos encontrados en la implementación actual, los cuales impactan negativamente la experiencia de usuario o bloquean la compra en ciertos dispositivos:

| ID | Tipo | Gravedad | Componente / Ubicación | Descripción del Problema | Impacto en el Usuario |
|:---|:---|:---|:---|:---|:---|
| **CR-01** | Accesibilidad | **Crítico** | `contact.tsx` (Móvil) | El botón "Únete al club" en móviles tiene una altura rígida de `h-5` ($20\text{ px}$). | Prácticamente imposible de presionar en pantallas táctiles sin cometer errores o frustrar al usuario. |
| **CR-02** | Animación / Acc. | **Alto** | `storefront-sections.tsx` | `SectionReveal` aplica una máscara de revelado GSAP sin verificar si el usuario tiene activado `prefers-reduced-motion`. | Puede causar mareos o, peor aún, dejar secciones invisibles (`clipPath` bloqueado en `inset(100%)`) si el script falla. |
| **CR-03** | Arquitectura UI | **Medio** | `tienda-content.tsx` | La cuadrícula de la tienda y filtros importan `gsap`, `useGSAP` y `framer-motion` pero no los utilizan (mientras que el README afirma que existe un stagger secuencial de $0.05\text{s}$). | Desconexión entre documentación y código; mayor peso de bundle (JS bloat) sin beneficio de experiencia interactiva. |
| **CR-04** | Accesibilidad | **Alto** | `product-card.tsx` | Los botones de "Añadir a la bolsa" y "Favoritos" en desktop se ocultan con `opacity-0` y solo se muestran en hover. | Los usuarios que navegan usando el teclado (tabulación) enfocan elementos invisibles sin saber dónde están situados. |
| **CR-05** | Consistencia | **Bajo** | `contact.tsx` | El título del newsletter tiene el estilo de fuente rígido en minúsculas `fontFamily: '"novarese pro"'`. | Rompe la fuente oficial del proyecto (`'NovareseStd'`) y provoca caídas de fuente (fallback tipográfico) en sistemas sin la fuente local. |
| **CR-06** | Consistencia | **Medio** | `about.tsx` | Se utiliza un color de fondo rígido `#F9F6F0` (beige cálido) en lugar de emplear las variables CSS del catálogo de marca. | Discrepancia estética frente a la identidad del lujo minimalista oscuro de la marca y su paleta de tokens. |

---

## 📈 Plan de Acción Inmediato (Quick Wins)

Para alinear el sitio web con el estándar de lujo artesanal fino y las pautas técnicas de usabilidad, se proponen las siguientes acciones prioritarias:

1.  **Resolver el Tap Target en Móviles**: Modificar la clase del botón en `contact.tsx` reemplazando `h-5 md:h-10` por una altura de al menos `h-11 md:h-12` para garantizar un tamaño de toque óptimo en dispositivos móviles.
2.  **Garantizar Visibilidad en Accesibilidad**: Modificar la clase `opacity-0 md:group-hover:opacity-100` en las tarjetas de producto por un estado `focus-within:opacity-100` para que el botón de añadir a la bolsa aparezca en pantalla inmediatamente cuando recibe el foco de teclado.
3.  **Proteger el Movimiento Reducido**: Incorporar el hook `useReducedMotion` en `storefront-sections.tsx` para evitar aplicar máscaras de recorte (`clipPath`) si el usuario solicita transiciones estáticas o desvanecimientos simples.
4.  **Limpiar Dependencias y Código Huérfano**: Eliminar el archivo de estilos redundante `styles/globals.css` que no se importa en ningún componente, reduciendo el desorden del proyecto.
5.  **Alinear Ritmo Editorial**: Reestructurar la disposición de las secciones del inicio mediante el *Experience Studio* o el código de slots para evitar que se rendericen 5 bloques consecutivos de composición 50/50, intercalando un carrusel de catálogo, banners de ancho completo o el bento de testimonios.
