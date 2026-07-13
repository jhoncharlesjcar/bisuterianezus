# technology-watch.md: Vigilancia Tecnológica y Estabilidad

Este documento define el ciclo de adopción de librerías en Nezus.

---

## 🔬 Adopción Controlada
* **Next.js & React**: Adopción de versiones estables de Next.js, priorizando características de renderizado en servidor (RSC) y optimización de imágenes.
* **Base de Datos**: Mantener la base relacional Postgres en Supabase sin dependencias de bases NoSQL paralelas complejas.
* **Animaciones**: GSAP se mantiene como el motor principal de animaciones complejas de scroll. Se prohíbe inyectar librerías visuales experimentales pesadas en producción.
