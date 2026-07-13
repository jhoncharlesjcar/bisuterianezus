# Quick Wins - Soluciones Rápidas (17-quick-wins.md)

Este documento detalla correcciones de alto impacto y baja complejidad que se pueden aplicar de forma inmediata.

---

## Listado de Quick Wins

### 1. Inyección de Títulos ARIA en Video Commerce
* **Complejidad**: Baja.
* **Impacto**: Alto en accesibilidad.
* **Riesgo**: Nulo.
* **Solución**: Añadir `title={video.title}` al tag `iframe` del componente `VideoCard`.

### 2. Aumento de Contraste en Placeholders
* **Complejidad**: Muy Baja.
* **Impacto**: Alto en legibilidad.
* **Riesgo**: Nulo.
* **Solución**: Cambiar la clase de color de texto del placeholder en los inputs del checkout a un tono gris medio que cumpla con el estándar de contraste 4.5:1.

### 3. Delimitación de Ancho Máximo en Ultrawide
* **Complejidad**: Baja.
* **Impacto**: Alto en monitores grandes.
* **Riesgo**: Muy Bajo.
* **Solución**: Añadir la envoltura `max-w-7xl mx-auto px-4` en el contenedor principal de la cabecera.
