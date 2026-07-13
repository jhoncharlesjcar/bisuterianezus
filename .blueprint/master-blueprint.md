# Índice Maestro y Visión de Producto - Master Blueprint (master-blueprint.md)

Este documento centraliza e indexa toda la documentación técnica, de producto y operativa desarrollada para la plataforma digital **Nezus Bisutería**.

---

## 💎 Visión de Producto: Nezus Bisutería
Nezus es un atelier digital de joyería fina artesanal. Su plataforma técnica se compone de un storefront de comercio electrónico elegante, rápido y seguro integrado con **Experience Studio**, un constructor de páginas y CMS visual a medida que brinda total autonomía de maquetación de campañas y SEO a los administradores no técnicos del atelier.

---

## 🗺️ Mapa de Documentación (Fases de Desarrollo)

Navegue por las fases del ciclo de vida del proyecto utilizando los enlaces del repositorio local:

### 1. Descubrimiento y Especificaciones del Sistema
* **Fase 0 — Descubrimiento**: [00-discovery](file:///c:/Users/Usuario/Desktop/nezus-website-main/.blueprint/00-discovery) (Modelo de dominio, glosarios iniciales, inventario de componentes y auditoría de movimiento).
* **Fase 1 — Especificaciones del Sistema**: [01-system-specifications](file:///c:/Users/Usuario/Desktop/nezus-website-main/.blueprint/01-system-specifications) (Autenticación, base de datos, APIs de backend y analíticas).
* **Fase 2 — Especificaciones de Producto**: [02-product-specifications](file:///c:/Users/Usuario/Desktop/nezus-website-main/.blueprint/02-product-specifications) (Visión del e-commerce, reglas de negocio, personas y casos de uso).

### 2. Diseño de Características y UX/UI
* **Fase 3 — Especificaciones de Características**: [03-feature-specifications](file:///c:/Users/Usuario/Desktop/nezus-website-main/.blueprint/03-feature-specifications) (Flujos de tienda, carrito, cupones) y [video-commerce](file:///c:/Users/Usuario/Desktop/nezus-website-main/.blueprint/03-feature-specifications/video-commerce) (Módulo de comercio basado en video interactivo).
* **Fase 4 — Especificaciones UX**: [04-ux-specifications](file:///c:/Users/Usuario/Desktop/nezus-website-main/.blueprint/04-ux-specifications) (Arquitectura de información, flujos de pantalla y navegación).
* **Fase 5 — Arquitectura de Solución**: [05-solution-architecture](file:///c:/Users/Usuario/Desktop/nezus-website-main/.blueprint/05-solution-architecture) (Diagramas, ruteado Next.js) y [video-commerce](file:///c:/Users/Usuario/Desktop/nezus-website-main/.blueprint/05-solution-architecture/video-commerce) (Arquitectura del módulo de video).

### 3. Planificación y Desarrollo
* **Fase 6 — Plan de Implementación**: [06-implementation-planning](file:///c:/Users/Usuario/Desktop/nezus-website-main/.blueprint/06-implementation-planning) (Cronograma, mitigaciones de riesgos y estimaciones de sprints).
* **Fase 7 — Especificaciones de Desarrollo**: [07-development-specifications](file:///c:/Users/Usuario/Desktop/nezus-website-main/.blueprint/07-development-specifications) (Detalle de integración técnica de pasarelas y CMS).
* **Fase 7.5 — Manuales de IA**: [07.5-ai-playbooks](file:///c:/Users/Usuario/Desktop/nezus-website-main/.blueprint/07.5-ai-playbooks) (Guías y reglas para Cursor/copilotos de IA).
* **Fase 8 — Sistema de Diseño y Movimiento**: [08-design-system](file:///c:/Users/Usuario/Desktop/nezus-website-main/.blueprint/08-design-system) (Design Tokens cromáticos, tipografía y manual de Luxury Motion).
* **Fase 9 — Integración Controlada**: [09-controlled-implementation](file:///c:/Users/Usuario/Desktop/nezus-website-main/.blueprint/09-controlled-implementation) (Resumen de código implementado: RLS seguro, compras atómicas de stock y límites de Zustand).

### 4. Calidad, Lanzamiento y Evolución
* **Fase 10 — Aseguramiento de Calidad (QA)**: [10-quality-assurance](file:///c:/Users/Usuario/Desktop/nezus-website-main/.blueprint/10-quality-assurance) (Auditoría WCAG AA, seguridad XSS, responsive, Core Web Vitals y reporte final).
* **Fase 11 — Operaciones y Lanzamientos**: [11-release-management](file:///c:/Users/Usuario/Desktop/nezus-website-main/.blueprint/11-release-management) (Políticas de SemVer, backups de Supabase, plan de rollback en Vercel y manuales operativos no técnicos de Experience Studio).
* **Fase 12 — Evolución e Innovación**: [12-product-evolution](file:///c:/Users/Usuario/Desktop/nezus-website-main/.blueprint/12-product-evolution) (Roadmap a 5 años, laboratorios AR, asistentes de IA y fidelidad VIP).
* **Fase 13 — Nezus Experience Studio 3.0**: [13-experience-studio](file:///c:/Users/Usuario/Desktop/nezus-website-main/.blueprint/13-experience-studio) (Luxury Visual Commerce Operating System Blueprint, filosofía, especificaciones de módulos).
* **Fase 14 — Auditoría UX/UI Corporativa (Enterprise UX/UI Audit)**: [14-enterprise-audit](file:///c:/Users/Usuario/Desktop/nezus-website-main/.blueprint/14-enterprise-audit) (22 informes de usabilidad, conversión, accesibilidad, performance y Luxury Benchmarking).

---

## 🛠️ Secciones Transversales

* **Glosario de Términos**: [glossary.md](file:///c:/Users/Usuario/Desktop/nezus-website-main/.blueprint/glossary/glossary.md) (Definición de conceptos de negocio y Luxury Motion).
* **Registro de Decisiones de Arquitectura (ADR)**:
  1. [ADR 0001 - Exclusividad del Experience Studio](file:///c:/Users/Usuario/Desktop/nezus-website-main/.blueprint/adr/0001-experience-studio-exclusivity.md)
  2. [ADR 0002 - Bloqueo de Stock FOR UPDATE](file:///c:/Users/Usuario/Desktop/nezus-website-main/.blueprint/adr/0002-db-level-stock-locking.md)
  3. [ADR 0003 - Límite de Zustand de 20 estados](file:///c:/Users/Usuario/Desktop/nezus-website-main/.blueprint/adr/0003-zustand-history-limit.md)
  4. [ADR 0004 - Abstracción de Origen de Video](file:///c:/Users/Usuario/Desktop/nezus-website-main/.blueprint/adr/0004-video-source-abstraction.md)
* **Contenedor de Diagramas**: [diagrams/README.md](file:///c:/Users/Usuario/Desktop/nezus-website-main/.blueprint/diagrams/README.md) (Esquemas relacionales y de secuencia).
