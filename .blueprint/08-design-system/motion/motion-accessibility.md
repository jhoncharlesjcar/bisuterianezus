# Accesibilidad en el Movimiento (motion-accessibility.md)

Este documento establece las directrices para salvaguardar a personas con sensibilidades vestibulares, visuales o cognitivas, adaptando de forma dinámica las animaciones de **Nezus Bisutería**.

---

## Directrices de Accesibilidad en Movimiento

### 1. Soporte a la Consulta de Medios de Reducción de Movimiento
* El sistema debe escuchar y respetar de forma obligatoria la consulta de medios del sistema del usuario `prefers-reduced-motion: reduce`.
* Al estar activa esta bandera en el sistema operativo del cliente, todas las transiciones de página, staggers, revelaciones con clip-path y desplazamientos verticales deben desactivarse de forma inmediata, sustituyéndose por transiciones estáticas instantáneas de opacidad simple o visibilidad estática tradicional.

### 2. Controles de Pausa
* Loops de video de campaña y carruseles deben contar con pausado automático opcional si permanecen en pantalla más de 5 segundos, protegiendo al usuario de fatigas visuales.
