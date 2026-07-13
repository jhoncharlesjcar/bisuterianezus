# ADR 0001: Exclusividad del Experience Studio (0001-experience-studio-exclusivity.md)

* **Estado**: Aprobado
* **Fecha**: 2026-07-10
* **Contexto**: Nezus requiere cambiar de manera ágil el diseño del catálogo, destacar piezas de bisutería fina de forma asimétrica y programar campañas por temporada. Las administradoras del atelier no poseen conocimientos de programación.

---

## Decisión de Arquitectura

Decidimos construir un constructor visual a medida (Experience Studio) acoplado a la grilla y Design Tokens de la plataforma, en lugar de integrar un CMS comercial genérico (ej. Contentful o Sanity).

---

## Justificación y Consecuencias

* **Ventajas (Pros)**:
  * El diseño editorial de Nezus se conserva inalterable al limitar las ediciones de la administradora estrictamente a campos y colores de acento configurados, bloqueando la deformación del layout.
  * Mayor facilidad de uso para un usuario no técnico al editar directamente sobre una previsualización en vivo en lugar de interactuar con formularios estructurados abstractos.
* **Desventajas (Contras)**:
  * Aumenta el esfuerzo de desarrollo y mantenimiento inicial del equipo de ingeniería frontend al tener que programar los paneles y el canal seguro `postMessage`.
