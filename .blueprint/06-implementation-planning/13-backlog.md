# Backlog y Desglose de Historias de Usuario (13-backlog.md)

Este documento representa el Backlog unificado de **Nezus Bisutería**, dividiendo cada característica (Feature) en Historias de Usuario con sus correspondientes Criterios de Aceptación, Casos de Prueba y Tareas Técnicas detalladas para su desarrollo.

---

## 1. Tabla Resumen del Backlog

| ID | Feature | Épica | Prioridad | Versión | Estimación | Riesgo | Dependencias | Estado |
| :--- | :--- | :--- | :--- | :--- | :---: | :--- | :--- | :--- |
| **F1** | RLS & Seguridad de APIs | Epic 10 | Crítica | v2.1 | 2 SP | Alto | Ninguna | Backlog |
| **F2** | Transacciones de Stock Atómicas | Epic 5 | Alta | v2.1 | 3 SP | Alto | Ninguna | Backlog |
| **F3** | Zustand CMS Store | Epic 1 | Media | v2.2 | 3 SP | Bajo | Ninguna | Backlog |
| **F4** | Iframe Safe Bridge (postMessage) | Epic 1 | Media | v2.2 | 5 SP | Medio | F3 | Backlog |
| **F5** | Visual Page Editor & Slots | Epic 1 | Media | v2.2 | 5 SP | Medio | F4 | Backlog |
| **F6** | Scheduler CMS (Programación) | Epic 1 | Baja | v2.2 | 5 SP | Medio | F5 | Backlog |
| **F7** | Validación de Cupones Servidor | Epic 9 | Alta | v2.3 | 3 SP | Medio | F1, F2 | Backlog |
| **F8** | Cloudinary URL Builder | Epic 4 | Media | v2.4 | 2 SP | Bajo | Ninguna | Backlog |
| **F9** | Lazy Video Commerce Player | Epic 4 | Media | v2.4 | 3 SP | Medio | F8 | Backlog |
| **F10**| Server-side Metadata API | Epic 6 | Alta | v2.5 | 3 SP | Bajo | Ninguna | Backlog |
| **F11**| JSON-LD Schema Generator | Epic 6 | Alta | v2.5 | 2 SP | Bajo | F10 | Backlog |
| **F12**| Sitemap XML Dinámico (ISR) | Epic 6 | Media | v2.5 | 3 SP | Bajo | F1, F10 | Backlog |
| **F13**| UI/UX Premium Storefront | Epic 2 | Media | v3.0 | 3 SP | Bajo | F1, F17 | Backlog |
| **F14**| Grilla de Catálogo + Filtros | Epic 3 | Media | v3.0 | 3 SP | Bajo | F1, F13 | Backlog |
| **F15**| Checkout en un Paso + DB | Epic 5 | Alta | v3.0 | 5 SP | Alto | F1, F2, F7, F13| Backlog |
| **F16**| Redirección Directa a WhatsApp | Epic 5 | Alta | v3.0 | 1 SP | Bajo | F15 | Backlog |
| **F17**| Motion Language GPU Reveals | Epic 7 | Media | v3.0 | 5 SP | Medio | Ninguna | Backlog |
| **F18**| Optimizaciones Web Vitals | Epic 10 | Media | v3.0 | 3 SP | Bajo | Todos | Backlog |
| **F19**| Analytics Funnel Tracking | Epic 8 | Baja | v3.0 | 3 SP | Bajo | F15 | Backlog |

---

## 2. Desglose por Épicas y Historias de Usuario

### ÉPICA 1: EXPERIENCE STUDIO (CMS VISUAL)

#### Feature F3: Zustand CMS Store
* **Historia de Usuario (US-CMS-01)**:
  * **Como** Administradora del Atelier
  * **Quiero** realizar cambios en el diseño y poder deshacer o rehacer mis acciones
  * **Para** corregir errores de edición visual de manera ágil y sin temor a romper el diseño actual.
* **Detalles**:
  * **Prioridad**: Alta | **Complejidad**: Media | **Estimación**: 3 SP (16 horas) | **Dependencias**: Ninguna.
  * **Criterios de Aceptación**:
    * 1. Al presionar "Deshacer" (Ctrl+Z) se debe restaurar exactamente el estado JSON de maquetación previo de la pila.
    * 2. Al presionar "Rehacer" (Ctrl+Y) se debe volver a aplicar el cambio revertido.
    * 3. La pila de historial debe almacenar hasta un máximo de 20 estados en memoria para evitar degradación.
  * **Casos de Prueba**:
    * *TC-01-01*: Validar que modificar un color de tema y presionar Ctrl+Z restaure el color anterior de forma reactiva.
    * *TC-01-02*: Validar que al vaciar la pila de deshacer el botón visual correspondiente en el panel aparezca deshabilitado.
* **Tareas Técnicas**:
  * **T-F3-01: Configuración de Zustand Store con middleware de historial**
    * *Objetivo*: Crear la tienda de estado de Zustand con soporte para historial inmutable.
    * *Entradas*: Estructura JSON de configuración visual.
    * *Salidas*: Zustand Store exportable con acciones `undo`, `redo` y `updateState`.
    * *Dependencias*: Ninguna.
    * *Riesgos*: Fugas de memoria si los payloads del JSON son demasiado masivos.
    * *Tiempo*: 8 horas | *Prioridad*: Alta | *Responsable*: Senior Frontend Dev.

---

#### Feature F4: Iframe Safe Bridge (postMessage)
* **Historia de Usuario (US-CMS-02)**:
  * **Como** Desarrollador de la Plataforma
  * **Quiero** aislar el Canvas del editor de maquetación dentro de un iframe securizado
  * **Para** asegurar que la previsualización del storefront no interactúe con el panel administrativo del Host.
* **Detalles**:
  * **Prioridad**: Alta | **Complejidad**: Alta | **Estimación**: 5 SP (24 horas) | **Dependencias**: F3.
  * **Criterios de Aceptación**:
    * 1. La comunicación entre el Host y el iframe debe realizarse exclusivamente a través del método `postMessage`.
    * 2. El listener del iframe debe verificar estrictamente que el origen (`event.origin`) coincida con el dominio del Host de administración.
  * **Casos de Prueba**:
    * *TC-02-01*: Validar que un mensaje enviado desde un dominio malicioso o no autorizado sea rechazado con código de seguridad.
* **Tareas Técnicas**:
  * **T-F4-01: Implementación del Bridge Adapter en Host e Iframe**
    * *Objetivo*: Crear hooks React de escucha y emisión de mensajes.
    * *Entradas*: Payload JSON de maquetación del Host.
    * *Salidas*: Canal de mensajería `postMessage` bidireccional estable.
    * *Tiempo*: 16 horas | *Prioridad*: Alta | *Responsable*: Senior Frontend / Security Architect.

---

#### Feature F5: Visual Page Editor & Slots
* **Historia de Usuario (US-CMS-03)**:
  * **Como** Administradora del Atelier
  * **Quiero** reordenar y ocultar las secciones de la página de inicio arrastrándolas visualmente
  * **Para** priorizar colecciones de joyas específicas según la temporada de modas.
* **Detalles**:
  * **Prioridad**: Alta | **Complejidad**: Alta | **Estimación**: 5 SP (30 horas) | **Dependencias**: F4.
* **Tareas Técnicas**:
  * **T-F5-01: Desarrollo de grilla de slots y reordenación interactiva**
    * *Objetivo*: Implementar el render dinámico por bloques JSON.
    * *Tiempo*: 20 horas | *Responsable*: Senior Frontend Dev.

---

### ÉPICA 5: CHECKOUT Y GESTIÓN DE PEDIDOS

#### Feature F2: Transacciones de Stock Atómicas (PostgreSQL Triggers)
* **Historia de Usuario (US-CHK-01)**:
  * **Como** Administrador de Nezus
  * **Quiero** que el inventario de una joya única se reduzca automáticamente al concretar un pedido
  * **Para** impedir que otro cliente agregue y compre la misma pieza exclusiva en paralelo.
* **Detalles**:
  * **Prioridad**: Crítica | **Complejidad**: Alta | **Estimación**: 3 SP (20 horas) | **Dependencias**: Ninguna.
  * **Criterios de Aceptación**:
    * 1. La inserción del pedido en `orders` y decremento en `products.stock_quantity` se realiza bajo una transacción de base de datos aislada.
    * 2. Si el stock cae por debajo de cero, la transacción debe cancelarse (Rollback) por completo.
  * **Casos de Prueba**:
    * *TC-CHK-01*: Simular 5 peticiones simultáneas sobre una única joya con stock = 1; validar que solo 1 pedido se concrete con éxito y 4 sean cancelados con aviso.
* **Tareas Técnicas**:
  * **T-F2-01: Escritura de Triggers y Funciones de Base de Datos**
    * *Objetivo*: Programar los disparadores de inventario relacional.
    * *Entradas*: Inserción en tabla `order_items`.
    * *Salidas*: Tabla `products` actualizada y log en `inventory_logs`.
    * *Tiempo*: 12 horas | *Prioridad*: Crítica | *Responsable*: Database Lead.

---

#### Feature F15: Checkout en un Solo Paso (One-Step Checkout)
* **Historia de Usuario (US-CHK-02)**:
  * **Como** Cliente Comprador
  * **Quiero** rellenar mis datos de entrega y ver el total en una única pantalla rápida
  * **Para** comprar mis aretes artesanales favoritos de forma directa sin pasar por formularios infinitos.
* **Detalles**:
  * **Prioridad**: Crítica | **Complejidad**: Alta | **Estimación**: 5 SP (32 horas) | **Dependencias**: F1, F2, F7, F13.
* **Tareas Técnicas**:
  * **T-F15-01: Formulario Unificado de Compra y API Integrada**
    * *Objetivo*: Desarrollar la UI de un paso conectada con el endpoint transaccional del servidor.
    * *Tiempo*: 24 horas | *Responsable*: Senior Fullstack Dev.

---

#### Feature F16: Redirección Directa a WhatsApp
* **Historia de Usuario (US-CHK-03)**:
  * **Como** Cliente Comprador
  * **Quiero** ser redirigido a WhatsApp con un texto de mi pedido ya escrito al completar el checkout
  * **Para** enviar el comprobante de pago bancario de inmediato y coordinar el envío de mis joyas de manera personalizada.
* **Detalles**:
  * **Prioridad**: Alta | **Complejidad**: Baja | **Estimación**: 1 SP (4 horas) | **Dependencias**: F15.
  * **Criterios de Aceptación**:
    * 1. Al enviar con éxito el formulario de checkout, generar enlace: `https://wa.me/NUMBER?text=urlencoded_message`.
    * 2. El mensaje debe contener el número de orden `NZ-YYYYMMDD-XXXX`, detalle de ítems, precio final y datos de envío.
  * **Casos de Prueba**:
    * *TC-CHK-03*: Validar que al clicar en confirmación se abra WhatsApp Web o la App móvil con el mensaje pre-poblado correctamente.
* **Tareas Técnicas**:
  * **T-F16-01: Builder de Enlace Dinámico de WhatsApp**
    * *Objetivo*: Crear la utilidad formateadora del texto de redirección.
    * *Entradas*: Objeto de orden confirmada del API.
    * *Salidas*: String de URL de WhatsApp codificada bajo UTF-8.
    * *Tiempo*: 4 horas | *Prioridad*: Alta | *Responsable*: Frontend Dev.

---

### ÉPICA 4: VIDEO COMMERCE

#### Feature F9: Lazy Video Commerce Player
* **Historia de Usuario (US-VID-01)**:
  * **Como** Cliente de Navegador Móvil
  * **Quiero** que los videos en bucle de la pasarela no consuman mis datos móviles ni ralenticen la carga de la tienda
  * **Para** poder navegar por el catálogo con fluidez visual en mi celular.
* **Detalles**:
  * **Prioridad**: Media | **Complejidad**: Media | **Estimación**: 3 SP (16 horas) | **Dependencias**: F8.
  * **Criterios de Aceptación**:
    * 1. El tag `<video>` se inyecta en el DOM únicamente cuando el contenedor entra en el rango del Intersection Observer en el viewport.
    * 2. El video debe reproducirse obligatoriamente silenciado (`muted`).
  * **Casos de Prueba**:
    * *TC-VID-01*: Validar mediante la pestaña de red de Chrome DevTools que no se descarguen bytes del archivo de video hasta hacer scroll hacia la sección inferior.
* **Tareas Técnicas**:
  * **T-F9-01: Implementación del Lazy Video Player Component**
    * *Objetivo*: Crear el reproductor de React reactivo con Intersection Observer.
    * *Tiempo*: 12 horas | *Responsable*: Frontend Dev.

---

### ÉPICA 7: MOTION LANGUAGE (ANIMACIONES PREMIUM)

#### Feature F17: Motion Language GPU-Accelerated Reveals
* **Historia de Usuario (US-MOT-01)**:
  * **Como** Amante del Lujo y la Moda
  * **Quiero** ver una transición de entrada suave y un descorrer de velo (clip-path) sobre las imágenes del catálogo
  * **Para** percibir el carácter artesanal y premium de Nezus de forma visual e inmersiva.
* **Detalles**:
  * **Prioridad**: Alta | **Complejidad**: Alta | **Estimación**: 5 SP (24 horas) | **Dependencias**: Ninguna.
  * **Criterios de Aceptación**:
    * 1. Animaciones exclusivas sobre `transform` y `opacity` (cero repaints/reflows de layouts).
    * 2. Stagger rítmico uniforme para el renderizado secuencial de tarjetas.
    * 3. Sin efectos de rebote (no-bounces) en elementos solemnes.
  * **Casos de Prueba**:
    * *TC-MOT-01*: Comprobar que en celulares gama media las transiciones de página se ejecuten de manera continua a 60 FPS estables.
* **Tareas Técnicas**:
  * **T-F17-01: Desarrollo de Hooks de Animación Editorial**
    * *Objetivo*: Centralizar la lógica y timelines de interacción utilizando exclusivamente CSS y APIs optimizadas por GPU.
    * *Tiempo*: 16 horas | *Responsable*: Senior Frontend / Motion Engineer.
