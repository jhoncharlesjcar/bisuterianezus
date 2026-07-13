# Animaciones de Video (video-animations.md)

Este documento establece las directrices de animación y transición para el reproductor de video de pasarela en **Nezus Bisutería**.

---

## Directrices de Animación de Video

### 1. El Fundido de Revelado del Loop
* Para evitar cortes negros abruptos durante la descarga e inyección del tag de video en el DOM, el reproductor dibuja inicialmente la portada poster.
* Al confirmarse que el video está listo para reproducir (`onCanPlayThrough`), la opacidad de la foto poster disminuye de 1 a 0 en una rampa de 500ms, revelando de forma limpia el video en bucle que ya está en marcha por debajo.

### 2. Pausa Fuera de Pantalla
* Al salir de pantalla, la reproducción del video se detiene de forma instantánea para conservar memoria y recursos en teléfonos celulares. Al reingresar, se activa de nuevo con un fundido suave.
