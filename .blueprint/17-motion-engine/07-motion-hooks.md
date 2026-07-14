# HOOKS DE REACT EN EL NEZUS MOTION ENGINE

Para facilitar la adopción declarativa del motor dentro de los componentes de React, el Motion Engine expone tres hooks fundamentales de primer nivel.

---

## 1. `useNezusScroll`
Permite a los componentes escuchar y controlar el estado del desplazamiento suave.

```typescript
function useNezusScroll(
  onScroll?: (data: ScrollEventData) => void,
  dependencies?: any[]
): {
  scroll: ScrollRuntimeAPI | null;
  scrollTo: (target: string | HTMLElement, options?: ScrollToOptions) => void;
  stop: () => void;
  start: () => void;
}
```

* **Ejemplo de Uso:**
  ```jsx
  const { scrollTo } = useNezusScroll();
  return <button onClick={() => scrollTo('#catalog')}>Ver Piezas</button>;
  ```

---

## 2. `useNezusTimeline`
Abstrae la creación de timelines secuenciales de GSAP, asegurando la recolección automática de basura y la limpieza de memoria al desmontar el componente.

```typescript
function useNezusTimeline(
  config?: TimelineConfig,
  dependencies?: any[]
): {
  timeline: NezusTimeline;
  containerRef: React.RefObject<HTMLElement>;
}
```

* **Ejemplo de Uso:**
  ```jsx
  const { timeline, containerRef } = useNezusTimeline();
  useEffect(() => {
    timeline
      .from(".title", { y: 20, opacity: 0 })
      .from(".image", { scale: 0.95 }, "-=0.5");
  }, [timeline]);
  ```

---

## 3. `useNezusTrigger`
Garantiza que las animaciones vinculadas al scroll (ScrollTrigger) se registren respetando los tokens de Nezus y se recalibren adecuadamente en cambios de tamaño o hidratación asíncrona de datos.

```typescript
function useNezusTrigger(
  config: TriggerConfig,
  dependencies?: any[]
): React.RefObject<HTMLElement>
```

* **Ejemplo de Uso:**
  ```jsx
  const cardRef = useNezusTrigger({
    animation: { y: 0, opacity: 1 },
    start: "top 80%",
    stagger: 0.1,
  });
  return <div ref={cardRef}>Joya Singular</div>;
  ```
