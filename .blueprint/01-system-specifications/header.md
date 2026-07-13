# Header

## Estado
Implementado / Operativo (El componente `Header` con transiciones de scroll para el logotipo de Swarovski, badges de conteo y menús de acceso rápido está completamente funcional).

---

## Objetivo
Exponer la cabecera interactiva superior del storefront, agrupando los accesos directos al perfil del usuario, barra de búsqueda, favoritos y bolsa de compras de forma persistente y compacta para no perturbar la lectura del contenido.

---

## Descripción General
El Header es el componente de cabecera del storefront. Se posiciona de forma fija en la zona superior (`fixed top-0`) y cuenta con un fondo translúcido adaptativo. Se encarga de mostrar de forma destacada el logotipo corporativo de Nezus y de albergar la navegación principal mediante enlaces de Megamenú. Incorpora el indicador numérico flotante (Badge) del total de artículos en el carrito, el estado activo de favoritos y un botón de cuenta que despliega accesos rápidos al perfil del cliente o al panel de administración si se cuenta con los privilegios correspondientes.

---

## Usuarios
* **Cliente**: Navega por las rutas del sitio, consulta la cantidad de joyas en su bolsa, abre buscadores y accede a su cuenta.
* **Administrador**: Utiliza el acceso directo exclusivo para ir al panel de gestión del e-commerce o Experience Studio.
* **Sistema (Header)**: Escucha la posición del scroll de la página para colapsar su tamaño y monitoriza las variaciones de la bolsa y favoritos para pintar los badges indicadores.

---

## Casos de Uso
* **Navegar a la Home**: Hacer clic sobre el logotipo de Nezus para regresar al inicio de la página.
* **Consultar Cantidad en Bolsa**: Observar el número flotante dorado sobre el icono de bolsa de compras.
* **Acceder a Buscar / Favoritos / Bolsa**: Clicar los iconos correspondientes para abrir el buscador superpuesto, navegar a la lista de deseos o desplegar el cajón del carrito.
* **Acceder a Cuenta**: Clicar en el icono de usuario para abrir el panel de cliente en `/perfil` o ir al login si no se tiene sesión activa.
* **Navegar al Back-office (Admin)**: Visualizar y pulsar el botón de engranaje que dirige al administrador a `/admin` de forma segura.

---

## Flujo Funcional
1. El storefront se inicializa y renderiza el componente `Header` en la parte superior.
2. El Header consulta de forma paralela los contextos de `CartContext` y `WishlistContext`.
3. El conteo total de artículos del carrito (`itemCount`) y favoritos (`wishlist.itemCount`) se asocian a las variables de los badges numéricos correspondientes.
4. Al cargarse en el navegador, se registra un escucha sobre el scroll del viewport (`window.addEventListener('scroll')`).
5. Cuando el Cliente desplaza la página hacia abajo más de 50 píxeles:
   * Se añade la clase CSS `.scrolled` al contenedor de la cabecera.
   * La altura del Header se reduce, el fondo translúcido adquiere mayor opacidad y el logotipo grande del centro se desvanece de forma suave, desplegando el menú de categorías simplificado.
6. Al hacer scroll hacia arriba hasta el tope de la página:
   * Se remueve la clase `.scrolled` y la cabecera recupera su espaciado holgado y logotipo completo original.
7. Al pulsar sobre los iconos interactivos ➔ se despliegan de forma reactiva las hojas de carrito o buscadores.

---

## Componentes
* **`Header`** ([components/layout/header.tsx](file:///c:/Users/Usuario/Desktop/nezus-website-main/components/layout/header.tsx)): Componente integrador de la barra superior.
* **`MegaMenu`**: Panel flotante con las categorías del catálogo enlazadas.
* **`MobileMenu`**: Drawer lateral con la navegación compacta para dispositivos móviles.

---

## Hooks
* **`useAuth`**: Comprueba la sesión para pintar los botones de Perfil, Login o Panel Admin.
* **`useCart`**: Lee la cantidad de ítems agregados para actualizar el badge de la bolsa.
* **`useWishlist`**: Obtiene el número de joyas guardadas como favoritos.
* **`usePathname`**: Oculta la cabecera por completo cuando el usuario ingresa a las rutas protegidas de administración (`/admin/*`).

---

## Providers
No aplica.

---

## Contextos
No aplica.

---

## Flujo de Datos
```
[Header se monta y lee contextos useAuth, useCart y useWishlist]
                             ↓
[Inicializa listeners de scroll para transición de logotipo]
                             ↓
[Dibuja números flotantes (badges) en los iconos de Bolsa y Corazón]
                             ↓ (Cambios en CartContext o WishlistContext)
[Badges del Header se actualizan reactivamente sin refrescar la página]
```

---

## Base de Datos
* **`admin_roles`**: Se consulta indirectamente para determinar si el usuario tiene privilegios de administrador y mostrar el acceso directo al panel administrativo (`/admin`).

---

## Endpoints
Este módulo no dispone de Route Handlers dedicados. Las variables se actualizan consumiendo los estados locales de los proveedores reactivos en el navegador.

---

## Dependencias
* **Módulos de los que depende**: `lib/auth-context`, `lib/cart-context`, `lib/wishlist-context`, `hooks/use-mobile`.
* **Módulos que dependen de él**: `RootLayout` ([app/layout.tsx](file:///c:/Users/Usuario/Desktop/nezus-website-main/app/layout.tsx)), que monta la cabecera de forma global.

---

## UX
* **Reducción de Altura**: La transición de tamaño del Header se realiza de forma suave con transiciones CSS de opacidad y altura de `300ms`, evitando saltos visuales bruscos.
* **Badges numéricos**: El conteo flotante de la bolsa de compras se resalta en color beige dorado con texto blanco con animaciones de escala discretas al incrementarse los productos.

---

## Accesibilidad
* **Estado actual**: Aceptable. Los iconos interactivos (Búsqueda, Cuenta, Favoritos, Carrito) están envueltos en botones accesibles que poseen etiquetas de rol (`aria-label`) descriptivas de su acción.

---

## SEO
* **Impacto**: La presencia persistente de enlaces jerárquicos a las categorías principales en el Header facilita el rastreo de bots indexadores, consolidando la relevancia de la estructura de URLs físicas del e-commerce.

---

## Rendimiento
* **Optimización**: El escucha de eventos de scroll se ejecuta modificando opacidades y transformaciones aceleradas por hardware GPU, mitigando la sobrecarga en el hilo de renderizado del navegador durante el scroll rápido.

---

## Seguridad
* El acceso de administración se valida de forma estricta a nivel de perfil del servidor. El engranaje del panel de control se oculta si no se cuenta con los permisos requeridos.

---

## Limitaciones actuales
* La lógica de scroll depende directamente del objeto `window` del navegador, lo que puede provocar ligeras demoras en la sincronización en navegadores móviles lentos.
* La cabecera se oculta estáticamente en rutas de administración basada en la cadena de texto de la ruta URL, en lugar de consultar un flag dinámico.

---

## Riesgos
* Registrar escuchas de eventos de scroll globales sin eliminarlos al desmontarse el componente puede causar fugas de memoria (memory leaks), aunque el `useEffect` implementa la función de retorno de limpieza (`removeEventListener`) de forma correcta.

---

## Oportunidades de mejora
* Reemplazar la lógica de detección de scroll por CSS Scroll-Driven Animations o usar un contenedor query CSS para desacoplarlo de escuchas de JavaScript.

---

## Archivos relacionados
* `components/layout/header.tsx`
* `components/layout/mega-menu.tsx`
* `components/layout/mobile-menu.tsx`

---

## Dependencias técnicas
* `lucide-react` (iconografía de controles)
* `next/link` (enrutamiento)

---

## Resumen Ejecutivo
El componente Header de Nezus unifica con éxito el acceso visual, el enrutamiento físico del e-commerce y los badges de conteo dinámicos en una cabecera elegante de alto nivel estético. Integra escuchas optimizados para transiciones de logotipo durante el scroll y bloquea de manera segura los enlaces de administración. La migración de escuchas de redimensionado JS hacia reglas puras de maquetación CSS es la principal oportunidad de optimización de la cabecera.
