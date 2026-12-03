# Notifications

## Estado
Parcial (Las notificaciones locales de interfaz tipo toast en el navegador están completamente operativas; la infraestructura de correos transaccionales mediante la librería Resend está inactiva y no tiene implementaciones en el código).

---

## Objetivo
Proporcionar retroalimentación visual inmediata (feedback) al usuario sobre los resultados de sus acciones interactivas (ej. añadir un collar a favoritos, confirmar que se guardó su dirección o avisar de un fallo de red en el formulario de compra).

---

## Descripción General
El módulo de notificaciones opera exclusivamente del lado del cliente de forma efímera. Consiste en pequeños bloques flotantes de alerta (toasts) que emergen en el borde superior derecho de la pantalla al detonarse eventos específicos del sistema. Tienen un temporizador de autocerrado y se disuelven suavemente para no interrumpir el flujo de navegación del usuario. En el backend, aunque `package.json` registra la dependencia del gestor de emails `resend`, no existe código activo para despachar correos reales de confirmación de compra ni boletines informativos.

---

## Usuarios
* **Cliente**: Visualiza las alertas visuales de estado y confirma el éxito de sus operaciones en la web.
* **Sistema (Toaster / useToast)**: Administra la cola de alertas acumuladas y controla los contadores de desvanecimiento automático.

---

## Casos de Uso
* **Confirmar Bolsa**: Notificar al añadir una joya al carrito.
* **Notificar Favoritos**: Mostrar aviso de producto guardado o removido de favoritos.
* **Notificar Perfil**: Confirmar que los cambios de dirección del cliente se guardaron en la base de datos de Supabase.
* **Advertir Errores de Checkout**: Desplegar alertas críticas cuando falla la validación del formulario de compra o hay problemas con la API de pedidos.

---

## Flujo Funcional
1. Un componente de la web ejecuta una acción (ej. el Cliente añade una joya a favoritos).
2. La lógica interna de favoritos invoca la función `toast()` provista por el hook `useToast()`:
   * Define los atributos de la alerta: `{ title: "¡Guardado!", description: "Producto añadido a tus favoritos", variant: "default" }`.
3. El hook actualiza la cola de notificaciones activa en el estado global del componente `Toaster`.
4. El contenedor dibuja la tarjeta flotante en el borde superior, aplicando estilos de desenfoque de fondo y bordes minimalistas dorados.
5. Se inicia un temporizador nativo: transcurridos 3000ms (3 segundos), el componente dispara el desvanecimiento de opacidad.
6. El elemento se remueve del DOM de forma segura.

---

## Componentes
* **`Toaster`** (de `sonner`, montado una sola vez en [app/layout.tsx](file:///c:/Users/Usuario/Desktop/nezus-website-main/app/layout.tsx) con `position="top-center" richColors`): único contenedor de notificaciones de toda la app (tienda, panel y Studio).

> Actualizado 2026-09-23: existían dos sistemas (Radix `toast`/`toaster` y `sonner`). El `<Toaster />` de Radix nunca se montaba, por lo que las notificaciones de la tienda (login, carrito, favoritos, registro) no se mostraban. Se eliminó Radix y se unificó todo en sonner.

---

## Hooks
* **`useToast`** ([hooks/use-toast.ts](file:///c:/Users/Usuario/Desktop/nezus-website-main/hooks/use-toast.ts)): adaptador que conserva la firma `toast({ title, description, variant })` y la traduce a `sonner` (`variant: "destructive"` → `toast.error`, resto → `toast.success`). El panel admin usa `import { toast } from "sonner"` directamente.

---

## Contextos
No aplica.

---

## Flujo de Datos
```
[Componente ejecuta toast()]
             ↓
[useToast actualiza cola de alertas en state]
             ↓
[Toaster mapea el estado y monta el componente Toast en la UI]
             ↓ (Transcurren 3 segundos)
[Desvanece opacidad de tarjeta Toast y se desmonta del DOM]
```

---

## Base de Datos
Este módulo opera completamente del lado del cliente en memoria volátil de React, por lo que no realiza lecturas ni escrituras sobre base de datos.

---

## Endpoints
Este módulo no dispone de Route Handlers.

---

## Dependencias
* **Módulos de los que depende**: `@radix-ui/react-toast` (tarjetas primitivas).
* **Módulos que dependen de él**: Todos los componentes interactivos del storefront (`ProductDetails`, `CheckoutPage`, `PerfilPage`), que importan `useToast` para confirmar flujos al usuario.

---

## UX
* **Visuales**: Tarjetas minimalistas con fondos semitransparentes en color blanco crema o negro, tipografía serif en títulos y bordes dorados delgados alineados con el lujo artesanal.
* **Urgencia**: La variación `destructive` tiñe los bordes en color rojo de advertencia de error para denotar fallos críticos.

---

## Accesibilidad
* **Estado actual**: Excelente. El módulo se monta sobre las bases primitivas de Radix UI Toast, garantizando el uso correcto de roles de accesibilidad (`role="status"` para informativos y `role="alert"` para destructivos), informando de inmediato a los sintetizadores de voz de los lectores de pantalla al aparecer el aviso.

---

## SEO
No aplica.

---

## Rendimiento
* **Optimización**: Consumo de memoria e impacto CPU mínimos debido al reciclado atómico de elementos interactivos y la remoción limpia de temporizadores al desmontarse los componentes.

---

## Seguridad
* Los textos impresos en la tarjeta de notificación se evalúan como cadenas de caracteres sanitizadas antes de renderizarse en pantalla, previniendo vulnerabilidades de inyección de código.

---

## Limitaciones actuales
* Limitado a avisos efímeros en el navegador web del cliente.
* La dependencia `resend` en `package.json` está sin uso, impidiendo enviar confirmaciones de compra o correos transaccionales a la bandeja de entrada de los clientes de forma real.

---

## Riesgos
* Ninguno identificado para el flujo local de toasts.

---

## Oportunidades de mejora
* Activar la integración con Resend para despachar correos electrónicos estructurados de confirmación de compra y facturación digital en tiempo real al finalizar pedidos.

---

## Archivos relacionados
* `app/layout.tsx` (`<Toaster />` de sonner)
* `hooks/use-toast.ts`

---

## Dependencias técnicas
* `@radix-ui/react-toast` (alertas primitivas)
* `resend` (librería de emails inactiva en package.json)

---

## Resumen Ejecutivo
El sistema de notificaciones locales de Nezus proporciona alertas visuales y accesibles (apoyadas en Radix UI) para confirmar las acciones del cliente de manera fluida y con excelente rendimiento. La total inactividad de la infraestructura de correo transaccional (Resend sin uso) representa una brecha de soporte al cliente de nivel Enterprise, siendo de prioridad alta activar este canal de correos reales antes del despliegue en producción.
