# DISEÑO DE LA API DEL NEZUS MOTION ENGINE

El Motion Engine expone una API estricta y declarativa para aislar por completo a las librerías externas del resto de la aplicación React/Next.js.

---

## 1. Scroll Runtime API

La API de scroll unifica el comportamiento de desplazamiento suave y proporciona control sobre el viewport.

```typescript
interface ScrollRuntimeAPI {
  // Inicialización y destrucción
  init(options: ScrollOptions): void;
  destroy(): void;

  // Control de scroll
  stop(): void;
  start(): void;
  scrollTo(target: string | HTMLElement, options?: ScrollToOptions): void;

  // Estado del Viewport
  getScrollPosition(): { x: number; y: number };
  on(event: 'scroll' | 'scrollStart' | 'scrollEnd', callback: (data: ScrollEventData) => void): void;
  off(event: 'scroll' | 'scrollStart' | 'scrollEnd', callback: (data: ScrollEventData) => void): void;

  // Recalibración del layout
  refresh(): void;
}
```

---

## 2. Animation & Timeline Runtime API

La API de animación administra el ciclo de vida y los fotogramas sin forzar reflows manuales en los componentes.

```typescript
interface AnimationRuntimeAPI {
  // Creación y registro de animaciones individuales
  registerAnimation(element: HTMLElement, config: AnimationConfig): NezusAnimation;
  
  // Ejecución síncrona con el ticker global
  onTick(callback: (time: number) => void): void;
  offTick(callback: (time: number) => void): void;
}

interface TimelineRuntimeAPI {
  // Crear una secuencia de animación sincronizada
  createTimeline(config?: TimelineConfig): NezusTimeline;
}
```

---

## 3. Interfaces de Configuración

```typescript
interface ScrollOptions {
  lerp?: number;             // Interpolación lineal (suavidad)
  smoothTouch?: boolean;     // Habilitar scroll suave en pantallas táctiles
  reducedMotion?: boolean;   // Desactivación preventiva por accesibilidad
}

interface ScrollToOptions {
  offset?: number;
  duration?: number;
  immediate?: boolean;
}
```
