# 09-motion-knowledge.md: Lenguaje de Movimiento (Luxury Motion)

Este documento resume el manual operativo del lenguaje de movimiento de Nezus.

---

## 🎭 Reglas de Luxury Motion
* **Movimientos Prohibidos**: Bounces (rebotes elásticos), escalados toscos (superiores a `1.05x`), volteos 3D (flips), transiciones prolongadas (superiores a 800ms) y animaciones simultáneas que carguen la GPU.
* **Movimientos Obligatorios**: Barridos de máscara de recorte (`clip-path`), fundidos cruzados lineales de opacidad (crossfades), aceleración GPU (limitar animaciones a `transform` y `opacity`), parallax sutil y staggers rítmicos muy breves y uniformes.
