# 📱 Auditoría UX/UI: Versión Celulares y Tablets (Mobile & Tablet)

Este documento detalla los hallazgos del análisis de experiencia de usuario y diseño visual para dispositivos móviles (teléfonos inteligentes y tabletas).

---

## 1. Cabecera Móvil y Menú Hamburguesa

### 📦 Bloat de Código y Elementos Duplicados en `HeaderMobile`
*   **Problema**: En el archivo [header-mobile.tsx](file:///c:/Users/Usuario/Desktop/nezus-website-main/components/layout/header-mobile.tsx#L346), que está diseñado específicamente para ser renderizado en pantallas pequeñas (`lg:hidden` en la línea 72), se encuentran múltiples elementos marcados con clases `hidden lg:block` o `hidden lg:flex` (como el avatar del usuario, divisores y el dropdown del perfil).
*   **Impacto UX/UI**: Aunque el navegador los oculta en pantallas móviles usando CSS, estos componentes se descargan e inicializan en el DOM del dispositivo móvil. Esto genera código innecesario (*JS/HTML bloat*), duplicidad de lógica de autenticación e impacto en la velocidad de carga (Lighthouse performance) de la versión móvil, la cual suele navegar en redes más lentas (3G/4G).
*   **Solución**: Limpiar el archivo `header-mobile.tsx` eliminando todos los fragmentos destinados exclusivamente al escritorio (`lg`), centralizando esa lógica únicamente en `header-desktop.tsx`.

---

## 2. Zona de Conversión y Suscripción (Newsletter)

### 🚨 ERROR CRÍTICO: Botón "Únete al club" con tamaño inaccesible (`h-5`)
*   **Problema de Diseño**: En el archivo [contact.tsx](file:///c:/Users/Usuario/Desktop/nezus-website-main/features/brand/contact.tsx#L224), el botón para unirse al club (que abre el modal de registro con 10% de descuento) tiene la siguiente clase de altura:
    ```typescript
    className="h-5 md:h-10 ... newsletter-btn"
    ```
*   **Impacto UX/UI (Usabilidad Crítica)**: 
    *   La clase `h-5` restringe la altura del botón a tan solo **$20\text{ px}$** en celulares y tablets.
    *   Las directrices de accesibilidad web (WCAG 2.1 - Criterio 2.5.5) y las guías de diseño de Apple y Google establecen que la zona de interacción táctil mínima para cualquier elemento clickable debe ser de al menos **$44 \times 44\text{ px}$** (o $48 \times 48\text{ px}$) para evitar errores de clic con la yema del dedo.
    *   En dispositivos móviles, presionar este botón es una tarea sumamente frustrante y casi imposible, lo que bloquea directamente el registro de nuevos usuarios en el Club Nezus.
*   **Solución**: Reemplazar la altura del botón por `h-12 md:h-12` o `h-11 md:h-10`. Esto le dará la prestancia visual de un botón premium y resolverá el problema de accesibilidad táctil.

---

## 3. Interactividad y Control de Navegación (Gestos y Carruseles)

### 🎠 Testimonios: Cero Indicadores de Desplazamiento (Carousel)
*   **Problema**: En el archivo [testimonials.tsx](file:///c:/Users/Usuario/Desktop/nezus-website-main/features/brand/testimonials.tsx#L192), los botones anterior/siguiente del carrusel de testimonios están configurados como `hidden md:flex`.
*   **Impacto UX/UI**: En celulares y tablets, las flechas de navegación desaparecen. Si bien los dispositivos móviles soportan el arrastre táctil (*swipe*), el carrusel **no cuenta con indicadores de paginación** (dots o barra de progreso). El usuario móvil no tiene ninguna pista visual de que puede deslizar para leer más experiencias de clientes, asumiendo erróneamente que es un bloque estático.
*   **Solución**: Implementar una fila inferior de puntos indicadores (*carousel dots*) en pantallas móviles para dar retroalimentación del progreso y fomentar la interactividad.

---

## 4. Accesibilidad y Animaciones (Scroll Trigger & Motion)

### ⚠️ Riesgo de Bloqueo Visual por Fallo de Script
*   **Problema de Código**: En [storefront-sections.tsx](file:///c:/Users/Usuario/Desktop/nezus-website-main/components/layout/storefront-sections.tsx#L52), la envoltura `SectionReveal` aplica una máscara inicial de recorte total:
    ```typescript
    style={{ clipPath: 'inset(100% 0% 0% 0%)' }}
    ```
*   **Impacto UX/UI (Rendimiento en Dispositivos)**: 
    *   Si un usuario móvil entra a la tienda con una conexión lenta y el script de GSAP o ScrollTrigger se retrasa o bloquea al cargarse, **toda la página de inicio (a excepción del Hero y el Newsletter) se mantendrá completamente invisible** (recortada al 100%).
    *   Esta implementación carece de una salvaguarda. No verifica si el usuario tiene activado el modo de "Movimiento Reducido" (`prefers-reduced-motion`), forzando al hardware gráfico del móvil a calcular máscaras de recorte complejas.
*   **Solución**:
    1.  Agregar una verificación del modo del sistema para movimiento reducido y omitir el `clipPath` inicial en caso afirmativo.
    2.  Utilizar una transición CSS progresiva o un degradado sutil de opacidad de respaldo (fallback) que garantice que el contenido aparezca en pantalla incluso si el motor JS de GSAP tarda en inicializar en dispositivos móviles de gama baja.
