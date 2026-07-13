# Auditoría de Rendimiento Visual y CLS (12-performance-ux.md)

Este documento detalla la velocidad percibida, desvíos de maquetación y la experiencia de carga de Nezus.

---

## Hallazgos de Rendimiento y CLS

### 1. Cumulative Layout Shift (CLS) en Carga de Videos
* **Problema: Salto de Contenedor sin Relación de Aspecto**:
  * *Ubicación*: [VideoGallery](file:///c:/Users/Usuario/Desktop/nezus-website-main/features/video-commerce/components/video-gallery.tsx)
  * *Descripción*: Al cargarse el lookbook en la home, el contenedor del reproductor de video se monta antes de que el script cargue los estilos, haciendo que la grilla salte repentinamente de una altura de 0px a 500px, empujando todo el footer hacia abajo.
  * *Impacto*: Alto.
  * *Severidad*: Alto.
  * *Solución*: Definir esqueletos de carga (Skeletons) con una relación de aspecto rígida (`aspect-9/16` en Tailwind v4) que reserve el espacio físico exacto del reproductor.

### 2. Retardo en el First Contentful Paint (FCP)
* **Problema: Carga Bloqueante de Scripts de Terceros**:
  * *Ubicación*: [Header](file:///c:/Users/Usuario/Desktop/nezus-website-main/components/layout/header.tsx)
  * *Descripción*: Las llamadas externas a APIs y scripts no prioritarios cargados de forma síncrona en el componente de cabecera bloquean la interactividad inicial de la página.
  * *Impacto*: Alto.
  * *Severidad*: Alto.
  * *Solución*: Aplazar la carga de scripts secundarios utilizando atributos `defer` o cargando dinámicamente los componentes mediante `next/dynamic`.
