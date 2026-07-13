# Transiciones de Sección (section-transitions.md)

Este documento establece el comportamiento de entrada de los bloques editoriales principales de la página de Nezus conforme el usuario navega verticalmente.

---

## Directrices de Transición de Secciones

### 1. Desplazamiento Vertical Ascendente
* Las secciones (títulos, grillas, banners) ingresan en la pantalla desplazándose verticalmente de abajo hacia arriba de forma sutil (recorrido máximo de 30px).
* Este desplazamiento se acompaña de una rampa de opacidad lineal suave.

### 2. Sincronización de Contenidos
* Para mantener el ritmo editorial, los bloques secundarios del interior de la sección (ej: descripción de categoría bajo el título) ingresan con un desfase temporal coordinado (stagger) de 100ms tras el inicio de la animación del bloque principal.
