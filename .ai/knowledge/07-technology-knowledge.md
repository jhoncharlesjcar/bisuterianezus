# 07-technology-knowledge.md: Conocimiento Tecnológico y Arquitectura

Este documento resume el stack de ingeniería y estándares de desarrollo de Nezus.

---

## 💻 Stack Tecnológico
* **Core**: Next.js App Router, implementando React Server Components (RSC) por defecto para acelerar el primer render y el posicionamiento web.
* **Base de Datos**: PostgreSQL en Supabase, gobernado por políticas Row Level Security (RLS) en todas las tablas y RPCs blindados para tareas de administración financiera y stock.
* **Estilos**: Tailwind CSS estructurado sobre variables dinámicas HSL inyectadas en el DOM.
* **Animaciones**: GSAP (Luxury Motion) con aceleración GPU (mutaciones de `transform` y `opacity`).
