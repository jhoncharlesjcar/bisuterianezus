# Reglas de Rendimiento de Movimiento (performance-rules.md)

Para garantizar que el lenguaje de movimiento de Nezus se perciba fluido y premium, se imponen las siguientes reglas técnicas de optimización:

---

## Directrices de Rendimiento Dinámico

### 1. La Barrera de los 60 FPS
* El framerate de cualquier transición o animación interactiva (desplazamientos de catálogo, hovers de botones, revelados de fotos) debe mantenerse a **60 FPS constantes** en navegadores móviles de gama media y alta.
* Las caídas de frames por debajo de 45 FPS se consideran un fallo crítico de calidad visual.

### 2. Propiedades Aceleradas por Hardware
* Queda terminantemente prohibido animar propiedades CSS tradicionales que fuercen reajustes de diseño (reflows) o repintados del navegador (tales como `width`, `height`, `margin`, `top`, `left`).
* El desarrollador debe manipular exclusivamente propiedades aceleradas por la GPU (`transform: translate3d/scale` y `opacity`).
* Utilizar de forma controlada y moderada el atributo CSS `will-change` en los contenedores animados para indicar al navegador que prepare la GPU con antelación.
