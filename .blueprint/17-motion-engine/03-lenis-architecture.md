# INTEGRACIÓN DE LENIS COMO DRIVER INTERNO

El Nezus Motion Engine adopta **Lenis** como su motor de scroll suave subyacente. Sin embargo, Lenis es tratado como un componente de infraestructura privado. Ningún archivo o componente en el e-commerce puede invocar la API de Lenis directamente.

---

## 1. Justificación de la Elección
* **Rendimiento LCP/FID:** Lenis se ejecuta de forma síncrona en el hilo principal del navegador utilizando técnicas de interpolación lineal avanzadas, manteniendo un consumo mínimo de CPU.
* **Integración Nativa con ScrollTrigger:** Al contrario de otros contenedores rígidos de scroll (como Scrollbar.js), Lenis no secuestra el scroll de la ventana (`window`), manteniendo la posición de scroll en el navegador nativo y facilitando el uso de `ScrollTrigger` sin adaptaciones pesadas.

---

## 2. Encapsulación y Acoplamiento Laxo
El motor expone una capa de abstracción unificada. Si en el futuro Lenis se vuelve obsoleto, se puede reemplazar por otra librería modificando únicamente el archivo de integración del driver:

```
┌────────────────────────────────────────────────────────┐
│                  Nezus Motion Engine                   │
├────────────────────────────────────────────────────────┤
│                       Public API                       │
│      (useNezusScroll, useNezusTrigger, stopScroll)      │
├────────────────────────────────────────────────────────┤
│                     Driver Wrapper                     │
├────────────────────────────────────────────────────────┤
│             Lenis Smooth Scroll Sub-Engine             │
└────────────────────────────────────────────────────────┘
```

---

## 3. Ciclo de Vida y Sincronización
* **Instanciación:** El motor de scroll suave se monta en el cliente (`useEffect` o hook de montaje del e-commerce) únicamente en dispositivos de escritorio y tabletas que no tengan restricciones de rendimiento o batería.
* **Sincronización con GSAP Ticker:**
  ```javascript
  // Ejemplo conceptual de acoplamiento síncrono
  lenisInstance.on('scroll', ScrollTrigger.update);
  
  gsap.ticker.add((time) => {
    lenisInstance.raf(time * 1000);
  });
  ```
* **Destrucción:** Al desmontar la página o cambiar de ruta, se destruye la instancia física de Lenis y se limpian los eventos del ticker de GSAP para evitar fugas de memoria.
