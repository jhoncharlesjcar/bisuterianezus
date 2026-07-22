# 💻 Auditoría UX/UI: Versión Escritorio (Desktop)

Este documento detalla los hallazgos del análisis de experiencia de usuario y diseño visual para pantallas grandes (computadoras de escritorio y portátiles).

---

## 1. Cabecera y Barra de Navegación (Header Desktop)

### 💎 Efecto de Scroll "Estilo Swarovski"
*   **Comportamiento**: El logotipo central gigante de Nezus se desplaza hacia arriba y se desvanece al hacer scroll (`scrolled = true`), mientras que el logo del menú de navegación de la esquina izquierda aparece con una transición suave.
*   **Evaluación UX/UI**: El efecto es sumamente premium y se alinea con la identidad de lujo pausado. La aceleración es limpia y no produce parpadeos ya que utiliza transformaciones de opacidad y posición (`translate-y` y `opacity`) delegadas a la GPU.
*   **Oportunidad de Mejora**: Al deslizar hacia arriba, el logotipo de la esquina izquierda aparece en la barra superior. Sin embargo, en el rediseño v1.4, se redujo la altura del cabezal en un 50%, lo que deja poco margen superior y puede hacer sentir el logotipo ligeramente "apretado" contra el borde superior de la pantalla. Se recomienda aumentar el relleno vertical del header compacto en `$4\text{ px}` (`py-1` a `py-2`) cuando la página está en estado `scrolled`.

### 📌 Limitación en Dinamismo de Categorías (CMS Bypass)
*   **Problema de Consistencia (Código vs. Negocio)**: El archivo [header-desktop.tsx](file:///c:/Users/Usuario/Desktop/nezus-website-main/components/layout/header-desktop.tsx#L281) tiene las categorías principales del menú de navegación superior escritas de forma estática en el código:
    ```typescript
    {["Inicio", "Aretes", "Collares", "Pulseras", "Carteras"].map((item) => ...
    ```
*   **Impacto UX/UI**: A pesar de que el sitio cuenta con un CMS (*Experience Studio*) y gestiona categorías en Supabase, si el administrador de la tienda añade una categoría (por ejemplo, "Tobilleras"), esta **no aparecerá** en el menú de navegación principal del escritorio a menos que un programador modifique el código. Esto frustra la autonomía del administrador.
*   **Solución**: Mapear los enlaces principales a partir del arreglo dinámico `categories` filtrando por las categorías de mayor peso, tal como se hace en la versión móvil.

---

## 2. Sección Hero (Carrusel del Inicio)

### 🧩 Elemento de Información Oculto (Description)
*   **Problema**: En el archivo [hero.tsx](file:///c:/Users/Usuario/Desktop/nezus-website-main/features/brand/hero.tsx#L90), cuando el carrusel se carga desde la configuración del *Experience Studio* (`heroConfig.slides`), la propiedad `description` se establece de forma rígida como una cadena vacía:
    ```typescript
    description: '', // Se ignora la descripción del panel admin
    ```
    Además, en el renderizado final del Hero, la descripción del slide activo no se dibuja en pantalla (únicamente el título y el botón).
*   **Impacto UX/UI**: Si el administrador de la tienda redacta descripciones detalladas de campaña en el CMS, estas nunca se leen. Los slides quedan vacíos de contexto textual secundario, obligando al título a hacer todo el trabajo narrativo.
*   **Solución**: Habilitar un elemento `<motion.p>` para la descripción de los slides de campaña con un tamaño de fuente pequeño, peso extra-light y un color blanco opaco al 80% (`text-white/80`), respetando el límite de 20 palabras de la regla de visualización del Hero de `AGENTS.md`.

---

## 3. Tarjetas de Productos y Catálogo (Store & Cards)

### ♿ Problema de Accesibilidad por Teclado en Hover CTAs
*   **Problema**: En el archivo [product-card.tsx](file:///c:/Users/Usuario/Desktop/nezus-website-main/features/products/product-card.tsx#L267), el botón "Añadir a la bolsa" se oculta en computadoras mediante la clase CSS `opacity-0 md:opacity-0 md:group-hover:opacity-100`:
    ```typescript
    className="... opacity-100 md:opacity-0 md:group-hover:opacity-100"
    ```
*   **Impacto UX/UI**: Cuando un usuario con discapacidad motriz o preferencia de accesibilidad utiliza la tecla `Tab` para navegar por los productos del catálogo, puede enfocar el botón interactivo (recibe el foco y permite la acción), pero visualmente el botón **sigue siendo invisible** porque no hay una regla que asocie el foco con la opacidad. Esto viola la pauta WCAG 2.1 de foco visible.
*   **Solución**: Cambiar la clase de visibilidad por `opacity-0 md:opacity-0 group-hover:opacity-100 focus-visible:opacity-100` o aplicar un anillo de enfoque sutil alrededor de la tarjeta al enfocar cualquiera de sus elementos internos.

---

## 4. Ritmo y Repetición de Diseños (Layout Rhythm)

### ⚠️ Violación del Zigzag y Repetición de Sección
*   **Problema**: El cuerpo de la página de inicio presenta la siguiente secuencia consecutiva de estructuras de cuadrícula partida al 50% (Full-Bleed):
    1.  **About (Nosotros)**: Imagen (Izquierda) + Texto (Derecha).
    2.  **Lookbook Item 1**: Imagen (Derecha) + Texto (Izquierda).
    3.  **Lookbook Item 2**: Imagen (Izquierda) + Texto (Derecha).
    4.  **Lookbook Item 3**: Imagen (Derecha) + Texto (Izquierda).
    5.  **Promotions (Octagon)**: Imagen (Izquierda) + Texto (Derecha).
*   **Impacto UX/UI**: Se generan **5 secciones seguidas** que utilizan exactamente la misma familia de diseño (partido 50/50 de altura fija). Esto resulta en un patrón de lectura banal y predecible (efecto "zig-zag monótono"). Rompe la directiva de *Rhythm and Breathing Space* del sistema de diseño, cansando visualmente al usuario.
*   **Solución**: Se debe romper la monotonía intercalando la cuadrícula de productos o un banner de campaña de ancho completo y centrado entre el bloque *Nosotros* y el *Lookbook*, o rediseñar el *Lookbook* para que utilice un formato de 3 columnas de tarjetas visuales.

---

## 5. Experience Studio (CMS)

### 🎨 Visualización de Previa en Pantallas Anchas
*   **Evaluación**: La integración de Zustand con Supabase para actualizar la disposición de la tienda es altamente fluida y cumple con el principio de "Fiel al resultado".
*   **Mejora UI**: El ancho de los paneles laterales en el Experience Studio en pantallas ultra-anchas (21:9) se expande de forma desproporcionada. Se sugiere establecer un ancho máximo estricto de `$380\text{ px}` (`max-w-[380px]`) en el panel lateral de control para mantener el espacio de la previsualización central siempre visible y con proporciones correctas.
