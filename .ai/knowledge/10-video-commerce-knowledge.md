# 10-video-commerce-knowledge.md: Conocimiento de Video Commerce

Este documento resume el módulo de comercio asistido por video.

---

## 📽️ Video-Led Commerce
* **Abstracción de Canal**: El reproductor se basa en la decisión **ADR 0004**. Soporta fuentes multicanal (TikTok, Reels, Shorts o video propio) mapeadas mediante la columna `source` y el ID externo del video.
* **Vinculación de Catálogo**: Cada video puede asociar hasta 5 joyas finas de forma visual. El reproductor ofrece widgets interactivos integrados sobre el visor de video.
* **Restricción de Enlace**: El reproductor de video no debe redirigir al usuario fuera del storefront de Nezus para evitar fugas del embudo de conversión.
