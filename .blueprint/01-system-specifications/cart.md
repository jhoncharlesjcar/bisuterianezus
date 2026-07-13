# Cart

## Estado
Implementado / Operativo (El cajón lateral de bolsa de compras `CartSheet` y la persistencia local de estados en el contexto del carrito están completamente funcionales).

---

## Objetivo
Almacenar de forma temporal las joyas seleccionadas por el cliente durante su navegación, facilitando el control de cantidades de cada artículo, calculando subtotales de compra de forma instantánea y proveyendo el acceso directo al formulario de pago (checkout).

---

## Descripción General
El módulo Cart se compone de un cajón lateral deslizante (`CartSheet`) accesible desde la cabecera o activado de forma automática al realizar una compra rápida. Trabaja sobre un contexto global de React (`CartProvider`) que sincroniza el listado de productos seleccionados con el almacenamiento local del navegador (`localStorage`), asegurando que la bolsa de compra del cliente no se borre al refrescar la página.

---

## Usuarios
* **Cliente**: Agrega piezas, incrementa/decremente cantidades, elimina ítems de la bolsa y avanza al checkout.
* **Sistema (CartProvider)**: Controla las sumas matemáticas de subtotales, calcula el número de artículos totales y persiste la información en `localStorage`.

---

## Casos de Uso
* **Agregar a la Bolsa**: Incorporar una unidad de un producto al carrito de compras.
* **Eliminar de la Bolsa**: Remover un producto completo del listado de compra.
* **Modificar Cantidad**: Ajustar las unidades de un artículo directamente desde el cajón lateral.
* **Visualizar Resumen Financiero**: Observar la suma de precios acumulados en tiempo real.
* **Vaciar Bolsa**: Limpiar todos los elementos agregados de forma masiva (ej. al completar una compra).

---

## Flujo Funcional
1. El Cliente clica en "Añadir a la bolsa" sobre una tarjeta de producto o en la ficha de detalle.
2. El hook `addToCart(product)` evalúa si la joya ya existe en la lista del estado:
   * **Existe**: Modifica la cantidad del item sumándole una unidad adicional (`quantity + 1`).
   * **No existe**: Añade el item con cantidad base en 1 (`{ product, quantity: 1 }`).
3. El estado de React `items` se actualiza.
4. Un efecto secundario (`useEffect`) detecta el cambio de estado y serializa la lista completa guardándola en `localStorage` bajo la clave `"nezus-cart"`.
5. La cabecera detecta la alteración del estado y abre el cajón flotante `CartSheet`.
6. El Cliente interactúa con los controles de cantidad `+` o `-` ➔ se ejecutan llamadas a `updateQuantity()`.
7. Si el Cliente reduce la cantidad a 0 ➔ se dispara automáticamente la remoción del item mediante `removeFromCart()`.
8. Al pulsar "Finalizar compra", se verifica que existan artículos en el carrito y se redirige al cliente a la página `/checkout`.

---

## Componentes
* **`CartSheet`** ([features/cart/cart-sheet.tsx](file:///c:/Users/Usuario/Desktop/nezus-website-main/features/cart/cart-sheet.tsx)): Panel lateral deslizable (Slide-out drawer). Imprime el listado de joyas, fotos, precios, subtotales, barra de progreso para envío gratis y enlace de redirección al formulario final de pago.

---

## Hooks
* **`useCart`** ([lib/cart-context.tsx](file:///c:/Users/Usuario/Desktop/nezus-website-main/lib/cart-context.tsx)): Hook de acceso al contexto global de la bolsa de compras.

---

## Providers
* **`CartProvider`** ([lib/cart-context.tsx](file:///c:/Users/Usuario/Desktop/nezus-website-main/lib/cart-context.tsx)): Encapsula los estados del carrito y los expone a toda la jerarquía del storefront en el cliente.

---

## Contextos
* **`CartContext`**: Contexto que provee acceso a funciones y variables de compra (`items`, `itemCount`, `total`, etc.).

---

## Flujo de Datos
```
[Usuario clica Añadir a la Bolsa]
                ↓
[Llama a addToCart() en CartContext]
                ↓
[Actualiza state React 'items'] ➔ [Efecto escribe en localStorage 'nezus-cart']
                ↓
[Se recalcula itemCount y total]
                ↓
[Cajón lateral CartSheet abre e imprime items en la UI]
```

---

## Base de Datos
Este módulo opera completamente del lado del cliente en memoria del navegador antes de realizar la orden, por lo que no realiza lecturas ni escrituras directas sobre tablas de base de datos de Supabase.

---

## Endpoints
Este módulo no requiere endpoints API de Next.js. Las operaciones son resueltas en local por el procesador del navegador.

---

## Dependencias
* **Módulos de los que depende**: `components/ui/sheet` (interfaz del cajón), `lib/utils` (formateo de moneda).
* **Módulos que dependen de él**: `/checkout` (lee los artículos finales), `Header` (despliega el cajón y contador de badge).

---

## UX
* **Cajón lateral**: Animación de entrada de derecha a izquierda montada sobre un fondo oscuro semi-translúcido para guiar el foco de atención del cliente.
* **Barra de Progreso Dorada**: Barra dinámica que indica visualmente cuánto dinero falta para alcanzar el envío gratuito en base al umbral de S/ 150.
* **Bolsa Vacía**: Diseño minimalista con icono de bolsa de compras y un CTA que invita al usuario a seguir comprando si el carrito no tiene artículos.

---

## Accesibilidad
* **Estado actual**: Alto. Se apoya en Radix UI Sheet (`@radix-ui/react-dialog`) que garantiza de forma nativa la interceptación del tabulador de teclado, bloqueo de scroll en el fondo y cierre cómodo presionando la tecla `Escape`.

---

## SEO
No aplica.

---

## Rendimiento
* **Optimización**: No genera tráfico de red ni llamadas API al agregar o remover items de la bolsa, garantizando una respuesta inmediata e interactiva (0ms de latencia).

---

## Seguridad
* Las operaciones suceden en el sandbox local del cliente. No expone datos confidenciales en cookies ni cabeceras externas.

---

## Limitaciones actuales
* La bolsa de compra es local del navegador. Si un usuario cambia de dispositivo (ej. añade joyas desde el móvil y luego accede desde la laptop), la bolsa no se sincroniza al no guardarse en una base de datos.

---

## Riesgos
* Modificaciones manuales del objeto `nezus-cart` en la sección de herramientas de desarrollador del navegador podrían alterar los subtotales, aunque el checkout de backend recalcula los importes desde cero antes de procesar el pedido.

---

## Oportunidades de mejora
* Implementar sincronización del carrito en base de datos de Supabase para usuarios autenticados.
* Añadir sugerencias cruzadas (cross-selling) de joyas similares dentro del cajón de compras.

---

## Archivos relacionados
* `lib/cart-context.tsx`
* `features/cart/cart-sheet.tsx`

---

## Dependencias técnicas
* `@radix-ui/react-dialog` (Sheet primitivo)
* `lucide-react` (iconografía de control)
* `clsx` & `tailwind-merge` (combinación de estilos)

---

## Resumen Ejecutivo
El cajón del carrito de Nezus proporciona una experiencia de usuario rápida y con cero latencia gracias a su arquitectura basada en almacenamiento local del cliente (`localStorage`) y contextos de React. Cuenta con indicadores interactivos y diseño responsive de primer nivel, pero requiere incorporar sincronización remota para cuentas registradas con el objetivo de proveer un flujo omnicanal robusto a escala Enterprise.
