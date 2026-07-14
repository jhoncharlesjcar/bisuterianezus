# ACCESIBILIDAD Y ADAPTACIÓN EN EL MOTION ENGINE

La calma en Nezus significa también respeto e inclusión. El movimiento debe adaptarse dinámicamente al dispositivo y a las preferencias explícitas del usuario para evitar molestias físicas (como mareos o fatiga visual) o el drenaje excesivo de batería.

---

## 1. Soporte a `prefers-reduced-motion`
El Motion Engine consulta de forma prioritaria la preferencia del sistema operativo del usuario.
* **Comportamiento en Activación:** Si la media query `(prefers-reduced-motion: reduce)` es verdadera, el motor desactiva el scroll suave de forma automática.
* **Degradación Limpia:** Las animaciones basadas en movimiento (parallax, reveals, desplazamientos) se reemplazan por cambios instantáneos de opacidad o visualización estática pura. Los textos y fotos simplemente se muestran en su lugar definitivo.

---

## 2. Detección de Dispositivos de Bajo Rendimiento (Low-End Devices)
* **Battery Saver & CPU Limitado:** El motor mide de forma continua el retardo de renderizado (`fps`). Si la tasa promedio desciende de 45 FPS durante la carga inicial o navegación, se simplifican las transiciones complejas desactivando los efectos de ScrollTrigger de manera silenciosa.
* **Reducción de Carga de GPU:** En móviles y tablets de generaciones anteriores, se desactivan los filtros de desenfoque (`backdrop-filter: blur`) o sombras dinámicas pesadas.

---

## 3. Dispositivos Táctiles (Touch Devices) vs. Escritorio (Desktop)
* **Navegación Táctil Nativa:** En dispositivos móviles, la inercia del scroll suave táctil ya está configurada a nivel de sistema operativo por el fabricante. El driver del Motion Engine no debe sobreescribir el comportamiento natural del touch a menos que se requiera una sincronización estricta de timelines de campaña.
* **Precisión en Escritorio:** El scroll suave se activa por defecto en navegadores de escritorio para mitigar el salto rígido de la rueda física del ratón.
