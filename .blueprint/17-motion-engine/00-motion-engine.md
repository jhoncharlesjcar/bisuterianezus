# NEZUS MOTION ENGINE: ESPECIFICACIÓN GENERAL Y ARQUITECTURA

El **Nezus Motion Engine** es el sistema centralizado de orquestación de movimiento del proyecto Nezus. Ningún componente o vista de la aplicación realiza animaciones de manera aislada o con estilos customizados. Todo elemento interactivo se suscribe a este motor para garantizar consistencia visual, accesibilidad y rendimiento.

---

## 1. Misión
Traducir la filosofía de marca de Nezus (Artesanía, Calma y Exclusividad Accesible) en un entorno interactivo y fluido que simule la experiencia de recorrer una revista impresa de alta gama o caminar pausadamente por un atelier físico.

---

## 2. Responsabilidades del Motor
El Motion Engine se divide en cinco subsistemas o Runtimes coordinados:

```
┌────────────────────────────────────────────────────────┐
│                  Nezus Motion Engine                   │
├────────────────────────────────────────────────────────┤
│  ┌───────────────────┐       ┌──────────────────────┐  │
│  │  Scroll Runtime   │ <───> │  Animation Runtime   │  │
│  └───────────────────┘       └──────────────────────┘  │
│            │                             │             │
│            ▼                             ▼             │
│  ┌───────────────────┐       ┌──────────────────────┐  │
│  │ Timeline Runtime  │       │Accessibility Runtime │  │
│  └───────────────────┘       └──────────────────────┘  │
│            │                                           │
│            ▼                                           │
│  ┌───────────────────┐                                 │
│  │Performance Runtime│                                 │
│  └───────────────────┘                                 │
└────────────────────────────────────────────────────────┘
```

### A. Scroll Runtime
* **Física de Desplazamiento:** Controla la aceleración y deceleración del scroll en el navegador.
* **Encapsulación del Driver:** Consume y traduce los eventos del controlador físico (Lenis) a un flujo unificado de datos del scroll.

### B. Animation Runtime
* **Ciclo de Animación:** Maneja el ciclo de vida de los fotogramas y la interacción física de elementos (aretes, collares, etc.) con el cursor del usuario.
* **GPU Dispatcher:** Asegura que solo se animen propiedades con aceleración de hardware.

### C. Timeline Runtime
* **Sincronización:** Orquesta la secuencia de aparición de múltiples bloques visuales (staggers, descorres de máscaras) en base a la posición del scroll o eventos de carga.

### D. Accessibility Runtime
* **Respeto al Usuario:** Detecta de forma proactiva la preferencia de sistema `prefers-reduced-motion` y los dispositivos de bajo rendimiento, desactivando o degradando las animaciones a transiciones estáticas limpias.

### E. Performance Runtime
* **Prevención de Fugas y Tirones:** Monitorea y recalibra la suite GSAP/ScrollTrigger en cambios de tamaño o rutas para evitar Layout Thrashing o pérdidas de memoria.
