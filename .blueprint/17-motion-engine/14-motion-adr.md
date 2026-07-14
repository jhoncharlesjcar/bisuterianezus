# REGISTRO DE DECISIÓN ARQUITECTÓNICA: ENCAPSULACIÓN DE MOTOR DE SCROLL (ADR-004)

* **Estado:** Aprobado
* **Fecha:** 14 de Julio de 2026
* **Contexto:** Fase 17 — Nezus Motion Engine

---

## 1. Contexto y Problema
Nezus requiere una experiencia de desplazamiento suave ("Editorial Scrolling") para evocar la calma y la calidad artesanal de la marca. Sin embargo, las librerías de scroll suave (como Lenis, Locomotive Scroll o ASScroll) sufren de obsolescencia rápida y cambios frecuentes en sus API públicas.

Si acoplamos directamente los componentes de catálogo, fichas y menús a la API de una librería específica, cualquier cambio de librería en el futuro requerirá reescribir decenas de componentes, aumentando el riesgo de regresiones y rompiendo el rendimiento de animación.

---

## 2. Decisión
Crear una capa de mediación y abstracción denominada **Nezus Motion Engine**. 
* **Lenis** actuará como un driver o motor interno de bajo nivel encapsulado detrás de la API del Motion Engine.
* Los componentes React consumirán de manera exclusiva los hooks provistos por el motor (`useNezusScroll`, `useNezusTimeline`), impidiendo el acceso directo a la instancia de Lenis.

---

## 3. Consecuencias
* **Positivo (Mantenibilidad):** Desacoplamiento total. Si en el futuro se reemplaza Lenis por scroll nativo de CSS o por otro driver de movimiento, la migración se realiza modificando únicamente el archivo del driver de scroll del motor, sin alterar los componentes.
* **Positivo (Consistencia):** Permite centralizar las validaciones de accesibilidad (`prefers-reduced-motion`) y la detección de dispositivos de bajo rendimiento en un único punto del ciclo de vida de la aplicación.
* **Neutral (Curva de aprendizaje):** Los desarrolladores e inteligencias artificiales del proyecto deben aprender a usar la API declarativa del Motion Engine en lugar de consultar la documentación directa de GSAP o Lenis.
