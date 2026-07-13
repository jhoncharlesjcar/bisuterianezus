# Navigation

## Estado
Implementado / Operativo (La estructura de navegación compuesta por cabecera con comportamiento dinámico de scroll, megamenú de categorías físicas, pie de página editorial y menú lateral móvil deslizante está completamente funcional).

---

## Objetivo
Guiar el flujo de navegación de los usuarios a través del sitio, asegurando accesos directos estructurados al catálogo de compras, políticas informativas de postventa y accesos privados de cuenta de forma clara e intuitiva.

---

## Descripción General
El módulo Navigation organiza la accesibilidad del sitio. El menú superior sticky (`Header`) expone los enlaces a categorías mediante el componente de panel flotante `MegaMenu`, sumando botones de búsqueda, favoritos y bolsa de compras con badges indicadores. El pie de página (`Footer`) estructura en tres columnas los enlaces a páginas estáticas corporativas, redes sociales y políticas de servicio. Para pantallas móviles, se implementa un menú lateral deslizante (Drawer) que condensa la navegación en un menú hamburguesa limpio.

---

## Usuarios
* **Cliente**: Explora el menú superior, activa el menú hamburguesa, navega a redes y consulta políticas en el pie de página.
* **Administrador**: Modifica textos promocionales en el Ticker superior y personaliza enlaces mediante los paneles de Experience Studio.
* **Sistema**: Detecta el tamaño de la pantalla para intercambiar la cabecera por la barra compacta de móvil y resalta la ruta activa.

---

## Casos de Uso
* **Navegar por Categorías (MegaMenu)**: Desplegar el menú superior y redirigirse al catálogo filtrado por una clasificación física.
* **Desplegar Menú Hamburguesa**: Abrir el menú lateral deslizante en móviles para navegar cómodamente.
* **Navegar a Páginas Corporativas**: Acceder a las rutas `/nosotros` o `/club-nezus` desde el menú o pie de página.
* **Consultar Políticas Postventa**: Acceder a páginas de soporte (ej. Envíos, Términos y Condiciones) desde el pie de página.
* **Explorar Redes Sociales**: Navegar a perfiles externos (Instagram, Facebook) desde los enlaces del pie de página.

---

## Flujo Funcional
1. Al renderizarse el layout principal `app/layout.tsx`, se montan los componentes estáticos `Header` y `Footer`.
2. El `Header` lee la base de datos de categorías y las pasa al componente `MegaMenu`.
3. Al hacer scroll hacia abajo en la página:
   * Un script de escucha de scroll (`window.addEventListener('scroll')`) detecta el desplazamiento:
     * Si el scroll es superior a 50px ➔ el Header reduce su altura, aumenta la opacidad de su fondo con desenfoque de cristal (backdrop-blur) y desvanece el logotipo gigante a favor del menú simplificado.
4. En dispositivos móviles (pantallas < 768px):
   * El `Header` oculta los menús extensos y muestra un icono de tres líneas (hamburguesa).
   * Al pulsarlo, el estado `isOpen` se marca en verdadero ➔ se monta y desliza el Drawer del menú móvil con los enlaces organizados verticalmente.
5. El Cliente hace clic en cualquier enlace ➔ Next.js ejecuta la transición de ruta instantánea client-side sin refrescar la página.

---

## Componentes
* **`Header`** ([components/layout/header.tsx](file:///c:/Users/Usuario/Desktop/nezus-website-main/components/layout/header.tsx)): Cabecera principal sticky con transiciones de scroll e indicadores de estados de sesión, favoritos y bolsa de compras.
* **`MegaMenu`** ([components/layout/mega-menu.tsx](file:///c:/Users/Usuario/Desktop/nezus-website-main/components/layout/mega-menu.tsx)): Panel flotante que despliega las categorías físicas del catálogo de forma visual en pantallas de escritorio.
* **`TopTicker`** ([components/layout/top-ticker.tsx](file:///c:/Users/Usuario/Desktop/nezus-website-main/components/layout/top-ticker.tsx)): Barra superior que imprime anuncios promocionales breves configurables desde el CMS.
* **`Footer`** ([components/layout/footer.tsx](file:///c:/Users/Usuario/Desktop/nezus-website-main/components/layout/footer.tsx)): Pie de página estructurado en columnas con soporte de redes y copyright.

---

## Hooks
* **`useMobile`**: Hook de detección de ancho de pantalla para alternar de forma segura entre menús de escritorio y móvil.
* **`usePathname`**: Recupera la ruta activa del navegador para pintar indicadores de enlace activo y ocultar elementos en rutas de administración (`/admin/*`).

---

## Providers
No aplica.

---

## Contextos
No aplica.

---

## Flujo de Datos
```
[Carga de layout raíz en app/layout.tsx]
                     ↓
[Renders síncronos de Header y Footer]
                     ↓
[MegaMenu recupera e imprime lista de categorías]
                     ↓ (Cliente hace scroll o pulsa menú móvil)
[Scroll listener activa estilos sticky / Hamburguesa abre Drawer móvil]
                     ↓ (Cliente clica en enlace)
[Router Next.js procesa navegación client-side instantánea]
```

---

## Base de Datos
* **`studio_config`**: Tabla origen. Lee el bloque `header` (para el texto del Ticker promocional) y `footer` (para configurar dinámicamente enlaces alternativos y textos de copyright de la marca).

---

## Endpoints
Este módulo no dispone de Route Handlers específicos. La navegación utiliza redirecciones client-side estándar mediante el componente `<Link>` de Next.js.

---

## Dependencias
* **Módulos de los que depende**: `components/layout/mega-menu`, `components/layout/top-ticker`, `hooks/use-mobile`.
* **Módulos que dependen de él**: `RootLayout` ([app/layout.tsx](file:///c:/Users/Usuario/Desktop/nezus-website-main/app/layout.tsx)), que envuelve todas las páginas del sistema para inyectar cabecera y pie de página de forma global.

---

## UX
* **Header Sticky**: Fondo translúcido con efecto de desenfoque de cristal (glassmorphism) que garantiza la legibilidad de la cabecera sobre fondos fotográficos complejos de campaña.
* **Megamenú**: Despliegue con desvanecimiento controlado en hover para evitar saltos bruscos.
* **Logotipo**: Animación de reducción proporcional al hacer scroll que despeja espacio útil de lectura en la pantalla.

---

## Accesibilidad
* **Estado actual**: Aceptable. El megamenú y enlaces principales están etiquetados de forma correcta y permiten navegación fluida utilizando tabulaciones por teclado. El Drawer de navegación móvil bloquea el scroll de fondo y gestiona el foco de teclado.

---

## SEO
* **Impacto**: Alto. La navegación utiliza elementos `<nav>` y enlaces semánticos con atributos `href` nativos en lugar de redirecciones programadas por JS, facilitando que los bots de búsqueda rastreen de forma fluida el mapa completo de páginas del sitio.

---

## Rendimiento
* **Optimización**: Al ser un layout global estático en el cliente, la cabecera y el pie de página no se vuelven a renderizar ni a realizar descargas de red al navegar entre páginas, logrando transiciones instantáneas.

---

## Seguridad
* El componente `Header` oculta de forma segura los accesos de administración si el usuario no posee una sesión autenticada con rol `admin` verificado.

---

## Limitaciones actuales
* La disposición y columnas del Megamenú están cableadas de forma estática en la plantilla de código, impidiendo a los administradores crear nuevas columnas de megamenú desde los paneles de control de Experience Studio.

---

## Riesgos
* Enlaces rotos si se modifican slugs de páginas dinámicas en el CMS sin actualizar las rutas estáticas configuradas en el código del pie de página.

---

## Oportunidades de mejora
* Migrar la estructura de enlaces de la cabecera y pie de página a un constructor dinámico administrado en el CMS (Experience Studio).

---

## Archivos relacionados
* `components/layout/header.tsx`
* `components/layout/footer.tsx`
* `components/layout/mega-menu.tsx`
* `components/layout/top-ticker.tsx`

---

## Dependencias técnicas
* `lucide-react` (iconos)
* `next/link` (enrutador client-side de Next.js)

---

## Resumen Ejecutivo
El sistema de navegación de Nezus proporciona una experiencia de exploración fluida, responsiva y semántica, optimizada con transiciones visuales de alto valor estético y estructuración idónea para SEO. Cumple con los estándares de accesibilidad en menús interactivos móviles, aunque requiere migrar las listas de enlaces estáticos hacia esquemas dinámicos controlados por el CMS para dotar de autonomía completa a los administradores.
