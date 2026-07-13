# Feature: Reproductor de Video Commerce

---

## Objetivo
Implementar el reproductor de video de alta costura adaptativo con carga diferida (Lazy Loading) e integración CDN con Cloudinary, garantizando la reproducción síncrona en silencio, controlando el peso de descarga de bytes y deteniendo la reproducción fuera de pantalla.

---

## Contexto
Permite mostrar las joyas del atelier en movimiento e interactuando con la luz natural en bucles cinematográficos cortos, sin comprometer el rendimiento en teléfonos móviles.

---

## Referencias
* Product Specification: [storefront.md](file:///c:/Users/Usuario/Desktop/nezus-website-main/.specs/02-product-specifications/storefront.md)
* Technical Design: [video.md](file:///c:/Users/Usuario/Desktop/nezus-website-main/.specs/05-technical-design/features/video.md)
* Implementation Plan: [00-master-roadmap.md](file:///c:/Users/Usuario/Desktop/nezus-website-main/.specs/06-implementation-plan/00-master-roadmap.md)

---

## Alcance
* **Permitido**: Integrar el componente `LazyVideoPlayer` controlado con Intersection Observer, usar URLs de optimización automática de Cloudinary (`f_auto,q_auto`) y autodescarte del nodo de video al salir de pantalla.
* **Fuera de Alcance**: Panel de control de video tradicional expuesto al usuario (play/pause/barra de volumen); los loops de pasarela son puramente atmosféricos y corren en silencio.

---

## Dependencias
* Helper de URL de Cloudinary (`F8`)

---

## Archivos involucrados
* `[NUEVO]` `features/video/lazy-video-player.tsx` (Componente de reproducción diferida)
* `[NUEVO]` `lib/utils/cloudinary-builder.ts` (Formateador de URLs de activos Cloudinary)

---

## Flujo esperado
1. Al cargar la página del catálogo, el reproductor dibuja una foto de portada (poster) en alta resolución y tonos beige.
2. Al hacer scroll y aproximarse al banner ➔ se inyecta el tag `<video>` en el DOM de forma oculta y silenciada.
3. Se inicia la autoreproducción.
4. Si la reproducción es exitosa ➔ la foto de portada se desvanece suavemente revelando el video en bucle a 60 FPS de forma fluida.
5. Si el usuario sigue desplazándose y el banner sale de pantalla ➔ se detiene y descarga la reproducción para liberar ciclos CPU.

---

## Casos exitosos
* Autoreproducción en bucle fluida y silenciosa en Safari iOS y Chrome Android.

---

## Casos de error
* El navegador del celular bloquea de forma agresiva la autoreproducción ➔ se mantiene visible de forma permanente la foto de portada poster sin colapsar el diseño.

---

## Estados
* **Loading**: Foto poster beige visible con gradado suave de carga.
* **Success**: Loop de video activo y silencioso visible.

---

## Validaciones
* El tag de video debe contar estrictamente con las propiedades: `muted`, `autoPlay`, `loop`, `playsInline` configuradas en `true`.

---

## Reglas de negocio
* Cumplir con el límite de un video activo concurrente por página de cliente para evitar saturación de ancho de banda móvil.

---

## Requisitos UX
* Transiciones de fundido de entrada y salida del video de 500ms basadas en opacidad. Cero parpadeos de color negro.

---

## Requisitos técnicos
* Uso de Intersection Observer configurado con margen de visualización (`rootMargin: "200px 0px"`) para anticipar la descarga del video antes de que el usuario llegue a él.

---

## Seguridad
* Validar que las URLs de Cloudinary comiencen con el protocolo seguro `https://`.

---

## Performance
* Compresión a formatos modernos como `WebM` y `H.265`, reduciendo el peso de descarga al 30% contra el MP4 clásico.

---

## Criterios de aceptación
* [ ] Los navegadores móviles autoreproducen el loop de video silencioso.
* [ ] Se detiene la reproducción y liberan ciclos CPU cuando el componente sale del viewport de pantalla.

---

## Casos de prueba
* *TC-RV-01*: Validar mediante logs de consola que se dispare el evento de pausa del elemento de video al desplazar la página hacia abajo hasta ocultar el banner.

---

## Riesgos
* Consumo excesivo de datos en conexiones 4G/3G de clientes. Mitigado forzando la optimización de calidad adaptativa de Cloudinary.

---

## Rollback
* Revertir cambios y sustituir el reproductor de video por un carrusel tradicional de imágenes estáticas de Nezus.

---

## Documentación que debe actualizarse
* `.specs/05-technical-design/features/video.md`

---

## Estado
Ready
