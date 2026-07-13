# Transiciones de Página (page-transitions.md)

El paso entre las páginas principales de Nezus debe transmitir delicadeza y simular el pasar de las hojas de un catálogo de modas físico.

---

## Directrices de Transiciones de Página

### 1. Desmontaje y Montaje Coordinado
* Al hacer clic en un enlace de navegación (ej: Tienda a Historia), se intercepta la acción.
* La página actual disminuye su opacidad de 1 a 0 en una transición de 300ms.
* Se desmonta la página y se inyecta la nueva ruta.
* La nueva página se revela de forma inversa de 0 a 1 de opacidad, combinada con un ligero desplazamiento vertical ascendente de 20px, finalizando la transición en 400ms de forma suave.

### 2. Evitar Parpadeos (Flickering)
* Quedan prohibidos los parpadeos en color blanco o negro puro durante la transición; la atmósfera cromática beige o carbón de Nezus debe mantenerse constante durante todo el proceso.
