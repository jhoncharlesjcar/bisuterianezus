# 🎨 Especificaciones del Sistema de Diseño: Nezus Bisutería Fina

Este archivo actúa como el **manual de referencia del sistema de diseño (Design Tokens)** de Nezus, aislando las guías visuales y de interacción del código fuente para facilitar el trabajo del diseñador UX/UI y el equipo de desarrollo.

---

## 1. Paleta de Colores (Color Tokens)

La marca Nezus se inspira en el lujo artesanal clásico y la elegancia Swarovski: un contraste de fondos oscuros profundos y acentos dorados pulidos.

| Nombre del Token | Código Hex | Variable CSS | Uso Principal |
|:---|:---|:---|:---|
| **Fondo Oscuro** | `#0a0a0a` / `#080101` | `--background` | Fondo global de la aplicación (modo oscuro). |
| **Texto Principal** | `#f2efe9` / `#fafafa` | `--foreground` | Títulos y descripciones base sobre fondo oscuro. |
| **Dorado Nezus** | `#B59D7C` | `--nezus-gold` / `--accent` | Hovers de enlaces, botones de acción secundaria y acentos. |
| **Crema Nezus** | `#FFDEE3` | `--nezus-cream` | Botones de adición al carrito ("Añadir a la bolsa") y detalles femeninos. |
| **Rosa Crema Oscuro** | `#FFC4CC` | `--nezus-cream-dark` | Fondos de banners promocionales de club y hovers de adición. |
| **Verde WhatsApp** | `#25D366` | `--whatsapp-green` | Botón flotante y enlaces de redirección para checkout de pedidos. |

> [!WARNING]
> **Desviación Identificada**: Se ha detectado el uso del color rígido `#F9F6F0` (beige cálido) en el panel de la sección *Nosotros* (`about.tsx`). Para mantener la consistencia estética, este fondo debe reemplazarse por la variable `--nezus-off-white` (`#FAFAFA`) o por un tono de la escala de grises oscuros de la marca en modo oscuro.

---

## 2. Tipografía (Typography Tokens)

Nezus utiliza una combinación tipográfica clásica y elegante para transmitir artesanía y exclusividad.

*   **Tipografía Serif / Display**: `'NovareseStd'` (Book, Italic y Medium).
    *   *Uso*: Encabezados (`h1`, `h2`, `h3`, `h4`), enlaces primarios de navegación y títulos de sección.
    *   *Propiedades*: Espaciado de tracking ancho (`tracking-[0.15em]` a `tracking-[0.25em]`), peso ligero (`font-light` / `font-thin`) para emular la sutileza de Swarovski.
*   **Tipografía Sans-Serif (Cuerpo)**: `'Inter'` / `'Geist'`.
    *   *Uso*: Textos de descripción, información de productos en tarjetas, campos de formulario y textos técnicos del checkout.
*   **Tipografía Mono (Códigos y Fechas)**: `'Geist Mono'`.
    *   *Uso*: Código de ticket de pedido (`NZ-YYYYMMDD-XXXX`), contadores y etiquetas del administrador.

> [!WARNING]
> **Desviación Identificada**: En el formulario de newsletter (`contact.tsx`), el título tiene la regla `fontFamily: '"novarese pro"'` en minúscula. Esto rompe la declaración global de la fuente `'NovareseStd'`, provocando que el navegador use la tipografía por defecto (Times New Roman) en computadoras que no tengan dicha fuente instalada físicamente. Se debe corregir a `'NovareseStd'`.

---

## 3. Reglas de Forma y Bordes (Shape & Boundary Tokens)

*   **Bordes de Tarjetas e Inputs**: La marca Nezus se define por la precisión y las líneas ultra finas de estilo editorial. Los bordes de paneles, tarjetas de producto, botones de compra e inputs deben ser **cuadrados estrictos** (`rounded-none`).
*   **Radio de Esquina**:
    *   *Módulos Generales y E-commerce*: `0px` (`rounded-none`).
    *   *Diálogos, Toasts y Modales*: `0px` (`rounded-none`).
    *   *Avatares y decoraciones del Club*: Circular (`rounded-full`).

> [!WARNING]
> **Desviación Identificada**: La biblioteca de componentes UI (shadcn) viene configurada por defecto con `rounded-md` (esquinas ligeramente redondeadas) en el archivo `button.tsx`. Esto obliga a los componentes a anular manualmente el radio (`rounded-none`). Se recomienda cambiar el token `--radius` global en `globals.css` a `0px` para unificar el comportamiento de todos los componentes por defecto.

---

## 4. Filosofía y Coreografía de Animación (Nezus Motion)

Las animaciones en Nezus buscan emular la física táctil y pausada de una revista de modas física de alta costura, alejándose de las físicas rápidas e interacciones tecnológicas frías.

*   **Revelado de Imágenes (Clip-Path Mask)**:
    *   *Efecto*: Las fotografías principales de productos y campañas no aparecen con desvanecimientos comunes. Se revelan mediante un barrido vertical suave de máscara (`clip-path: inset(0% 0% 0% 0%)` animado desde `inset(100% 0% 0% 0%)`).
    *   *Curva de Easing*: `power3.out` (desaceleración suave y progresiva).
    *   *Duración*: $1.4\text{s}$ (movimiento lento y refinado).
*   **Parallax Imperceptible**:
    *   *Efecto*: Las imágenes de fondo y decoraciones tienen un desplazamiento en el eje Y del **$5\%\text{ al }8\%$** en sincronía con el scroll, dando profundidad espacial al diseño tridimensional.
*   **Stagger Editorial Uniforme**:
    *   *Efecto*: En listas de productos y filtros, la entrada secuencial tiene un desfase delicado de **$0.05\text{s}$** (`stagger: 0.05`) para ordenar la mirada del cliente al cargar contenido.
*   **Hover Discreto y Elegante**:
    *   *Efecto*: Las tarjetas e iconos reaccionan con cambios sutiles de luz u opacidad (`transition-opacity`), desterrando los aumentos bruscos de escala (`scale-105`) o rebotes infantiles.
