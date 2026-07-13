# 09-knowledge-gaps.md: Auditoría de Brechas y Deuda Documental (Knowledge Gaps)

Este documento detalla las inconsistencias, contradicciones, duplicaciones, documentos obsoletos y vulnerabilidades de seguridad identificadas durante el análisis exhaustivo del blueprint de **Nezus Bisutería**.

---

## 🚫 Desalineación en Nombres de Directorios (Mismatches)

* **Brecha Identificada**: A lo largo de las especificaciones de desarrollo (`07-development-specifications`) y los playbooks de IA (`07.5-ai-playbooks`), se hace referencia recurrente al directorio `.specs/` (ej. `.specs/07-development-specifications/`, `.specs/02-product-specifications/`, `.specs/05-technical-design/`).
* **Estado Real en Workspace**: El directorio real del repositorio se llama **`.blueprint/`**. 
* **Variaciones de Subcarpetas**:
  * Los documentos técnicos apuntan a `.specs/05-technical-design/`, pero la carpeta real es **`05-solution-architecture/`**.
  * Los documentos apuntan a `.specs/06-implementation-plan/`, pero la carpeta real es **`06-implementation-planning/`**.
* **Impacto**: Confusión para los desarrolladores y desvíos de indexación automática de la IA en la búsqueda de documentos de referencia.

---

## 🔒 Vulnerabilidades de Seguridad y RLS en Base de Datos

* **Brecha Identificada**: La tabla `studio_scheduled_publishes` posee políticas RLS configuradas como `TO authenticated USING (true)` para `SELECT`, `INSERT`, `UPDATE` y `DELETE`.
* **Impacto**: Cualquier usuario registrado (incluso un cliente común autenticado en el storefront) tiene privilegios para leer, crear, modificar o eliminar próximas publicaciones y promociones agendadas de la marca.
* **Acción Requerida**: Limitar estrictamente los privilegios de modificación de esta tabla a roles administrativos de base de datos (`admin` o `service_role`).

---

## 🔄 Duplicidades e Información Repetida

1. **Glosario Conceptual**:
   * *Archivos*: `00-discovery/glossary.md` y `glossary/glossary.md`.
   * *Impacto*: Duplicidad de definiciones conceptuales básicas. Se recomienda unificar toda la terminología en `glossary/glossary.md`.
2. **Reglas de Negocio**:
   * *Archivos*: `00-discovery/business-rules.md` y `02-product-specifications/02-business-rules.md`.
   * *Impacto*: Doble mantenimiento para reglas del catálogo y stock.
3. **Planes de Ruta (Roadmaps)**:
   * *Archivos*: `00-discovery/roadmap.md`, `06-implementation-planning/00-master-roadmap.md` y `12-product-evolution/01-five-year-roadmap.md`.
   * *Impacto*: Tres visiones cronológicas que pueden desalinearse.
4. **Pautas de Luxury Motion**:
   * *Archivos*: `08-design-system/motion/luxury-motion.md`, `00-discovery/motion-audit.md` y `AGENTS.md`.
   * *Impacto*: Reglas de animación dispersas. `AGENTS.md` y `luxury-motion.md` deben ser la única fuente unificada.

---

## 📽️ Desacoplamiento de Video Incompleto

* **Brecha Identificada**: Tras la aceptación de la decisión **ADR 0004 (Video Source Abstraction)** para generalizar el reproductor de video (de TikTok a `source` multicanal), la especificación funcional en **`03-feature-specifications/video-commerce/`** todavía describe flujos acoplados al SDK y campos específicos de TikTok (`tiktok_url`, `tiktok_id`).
* **Impacto**: Desalineación entre las especificaciones funcionales originales y el diseño real de base de datos y APIs.

---

## 💻 Deuda Técnica Oculta y Faltantes

* **Falta de Tabla `studio_pages`**: Las server actions en `features/studio/actions/pages.actions.ts` consultan la tabla `studio_pages`, pero su esquema de creación SQL no existe en los scripts de base de datos iniciales.
* **Duplicidad de Librerías de Animación**: Coexistencia en el código de **GSAP** y **Framer Motion** para animaciones similares (ej. reveals de texto), inflando el tamaño del bundle de JavaScript e incrementando la complejidad de mantenimiento.
* **Consultas Storefront en el Cliente**: La página `/tienda` realiza peticiones directas cliente-side a Supabase para cargar todos los productos de golpe, lo que atenta contra las directrices de rendimiento (LCP) y escalabilidad a largo plazo.
