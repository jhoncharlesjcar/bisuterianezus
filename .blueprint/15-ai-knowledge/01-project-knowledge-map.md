# 01-project-knowledge-map.md: Mapa de Conocimiento del Proyecto Nezus

Este documento proporciona una representación jerárquica y relacional de toda la base documental de Nezus, mapeando el propósito de cada sección de la base de conocimiento y sus dependencias técnicas y conceptuales.

---

## 🗺️ Grafo de Conocimiento del Proyecto (Knowledge Graph)

```mermaid
graph TD
    %% Nodes
    MB[master-blueprint.md]
    D00[00-discovery]
    S01[01-system-specifications]
    P02[02-product-specifications]
    F03[03-feature-specifications]
    U04[04-ux-specifications]
    A05[05-solution-architecture]
    IP06[06-implementation-planning]
    D07[07-development-specifications]
    AI075[07.5-ai-playbooks]
    DS08[08-design-system]
    CI09[09-controlled-implementation]
    QA10[10-quality-assurance]
    RM11[11-release-management]
    PE12[12-product-evolution]
    ES13[13-experience-studio]
    EA14[14-enterprise-audit]
    ADR[adr]
    GLO[glossary]

    %% Relationships
    MB --> D00
    MB --> S01
    MB --> P02
    P02 --> F03
    P02 --> U04
    U04 --> DS08
    S01 --> A05
    A05 --> D07
    F03 --> D07
    DS08 --> D07
    IP06 --> CI09
    AI075 --> D07
    D07 --> CI09
    CI09 --> QA10
    QA10 --> RM11
    RM11 --> ES13
    PE12 --> ES13
    EA14 --> PE12
    ADR --> A05
    GLO --> D00
```

---

## 📂 Directorios y Relaciones de Nodo

### 1. Núcleo Conceptual e Identidad
* **[00-discovery](file:///c:/Users/Usuario/Desktop/nezus-website-main/.blueprint/00-discovery)**: Auditoría inicial e ingeniería inversa de la plataforma. Mapea la deuda técnica inicial, las oportunidades y el inventario de componentes heredados.
  * *Relaciones*: Es la entrada al proyecto. Se conecta directamente con **[glossary](file:///c:/Users/Usuario/Desktop/nezus-website-main/.blueprint/glossary)** para la normalización conceptual y sirve de base para la estrategia comercial en **[02-product-specifications](file:///c:/Users/Usuario/Desktop/nezus-website-main/.blueprint/02-product-specifications)**.
* **[02-product-specifications](file:///c:/Users/Usuario/Desktop/nezus-website-main/.blueprint/02-product-specifications)**: Establece las reglas funcionales del negocio, los casos de uso, las personas y las métricas de éxito (KPIs) de conversión.
  * *Relaciones*: Traduce las necesidades comerciales de la marca en flujos específicos definidos en **[03-feature-specifications](file:///c:/Users/Usuario/Desktop/nezus-website-main/.blueprint/03-feature-specifications)** y criterios interactivos en **[04-ux-specifications](file:///c:/Users/Usuario/Desktop/nezus-website-main/.blueprint/04-ux-specifications)**.

### 2. Diseño, UX y Movimiento
* **[04-ux-specifications](file:///c:/Users/Usuario/Desktop/nezus-website-main/.blueprint/04-ux-specifications)**: Detalla la arquitectura de información de cara al cliente y los flujos de pantalla (storefront, catálogo, carrito y checkout).
  * *Relaciones*: Se implementa visualmente respetando los tokens y el lenguaje estricto de Luxury Motion definidos en **[08-design-system](file:///c:/Users/Usuario/Desktop/nezus-website-main/.blueprint/08-design-system)**.
* **[08-design-system](file:///c:/Users/Usuario/Desktop/nezus-website-main/.blueprint/08-design-system)**: El repositorio central de tokens cromáticos HSL, tipografía editorial (Cormorant Garamond/Outfit) y directrices de Luxury Motion (curvas de tiempo, reveals por clip-path, prohibición de rebotes).
  * *Relaciones*: Rige el diseño de componentes en el frontend y define las variables dinámicas de estilos consumidas por **[13-experience-studio](file:///c:/Users/Usuario/Desktop/nezus-website-main/.blueprint/13-experience-studio)** para previsualizaciones en vivo.

### 3. Especificaciones Técnicas y Arquitectura
* **[01-system-specifications](file:///c:/Users/Usuario/Desktop/nezus-website-main/.blueprint/01-system-specifications)**: Define el contrato de datos del sistema, las APIs, el esquema de base de datos relacional y las analíticas.
  * *Relaciones*: Estructura el soporte de datos que la **[05-solution-architecture](file:///c:/Users/Usuario/Desktop/nezus-website-main/.blueprint/05-solution-architecture)** orquesta en el ruteado y renderizado del servidor.
* **[05-solution-architecture](file:///c:/Users/Usuario/Desktop/nezus-website-main/.blueprint/05-solution-architecture)**: Define la topología del software, el ruteado Next.js (RSC/Client), la gestión de estados Zustand, el control de errores, la seguridad y la abstracción del Video Commerce.
  * *Relaciones*: Es informada por los **[adr](file:///c:/Users/Usuario/Desktop/nezus-website-main/.blueprint/adr)** y provee las guías que estructuran los entregables de programación en **[07-development-specifications](file:///c:/Users/Usuario/Desktop/nezus-website-main/.blueprint/07-development-specifications)**.
* **[adr](file:///c:/Users/Usuario/Desktop/nezus-website-main/.blueprint/adr)**: Registro oficial de Decisiones Arquitectónicas del proyecto. Documenta el porqué técnico detrás de las decisiones (Zustand max history = 20, DB-level stock locking, abstracción de video y exclusividad del Experience Studio).
  * *Relaciones*: Valida de forma inmutable los límites de diseño impuestos a la arquitectura en **[05-solution-architecture](file:///c:/Users/Usuario/Desktop/nezus-website-main/.blueprint/05-solution-architecture)**.

### 4. Ciclo de Vida del Desarrollo e IA
* **[07-development-specifications](file:///c:/Users/Usuario/Desktop/nezus-website-main/.blueprint/07-development-specifications)**: Guías de implementación de código a bajo nivel para características específicas (one-step checkout, procesamiento RPC de stock, generador de sitemaps, etc.).
  * *Relaciones*: Consume directamente los playbooks en **[07.5-ai-playbooks](file:///c:/Users/Usuario/Desktop/nezus-website-main/.blueprint/07.5-ai-playbooks)** para guiar el co-desarrollo asistido por IA.
* **[07.5-ai-playbooks](file:///c:/Users/Usuario/Desktop/nezus-website-main/.blueprint/07.5-ai-playbooks)**: Manual operativo para agentes inteligentes de desarrollo. Regula la modificación de código, commits, auto-documentación y la lista pre-vuelo (Preflight Checklist).
  * *Relaciones*: Obliga a la IA a verificar su código localmente (`npm run test` + `npm run build`) y mantener la trazabilidad documental antes de pasar a la integración.

### 5. Calidad y Lanzamientos
* **[09-controlled-implementation](file:///c:/Users/Usuario/Desktop/nezus-website-main/.blueprint/09-controlled-implementation)**: Resumen de código implementado y verificado en producción (RPC de stock, seguridad PostgREST, Zustand limits).
  * *Relaciones*: Es el puente entre el desarrollo y el control de calidad final en **[10-quality-assurance](file:///c:/Users/Usuario/Desktop/nezus-website-main/.blueprint/10-quality-assurance)**.
* **[10-quality-assurance](file:///c:/Users/Usuario/Desktop/nezus-website-main/.blueprint/10-quality-assurance)**: Manifiesto de calidad y auditorías de rendimiento, accesibilidad (WCAG AA), responsive y compatibilidad.
  * *Relaciones*: Certifica que la aplicación cumple con las metas antes de pasar a producción mediante los procesos en **[11-release-management](file:///c:/Users/Usuario/Desktop/nezus-website-main/.blueprint/11-release-management)**.
* **[11-release-management](file:///c:/Users/Usuario/Desktop/nezus-website-main/.blueprint/11-release-management)**: Regula las estrategias de despliegue, versionamiento SemVer, planes de rollback en Vercel, copias de seguridad de Supabase y manuales operativos no técnicos de Experience Studio.
  * *Relaciones*: Habilita la entrega continua del valor del producto para el atelier, enlazando directamente con la operación diaria en **[13-experience-studio](file:///c:/Users/Usuario/Desktop/nezus-website-main/.blueprint/13-experience-studio)**.

### 6. Dirección de Producto y Futuro
* **[13-experience-studio](file:///c:/Users/Usuario/Desktop/nezus-website-main/.blueprint/13-experience-studio)**: Especificación funcional completa del Visual Commerce Operating System. Describe el comportamiento del Page Builder, Brand Studio, Motion Studio, Video Commerce Studio, SEO Studio e IA Assistant.
  * *Relaciones*: Implementa a nivel administrativo todas las reglas y tokens de diseño, sirviendo como la interfaz visual para orquestar la evolución planificada en **[12-product-evolution](file:///c:/Users/Usuario/Desktop/nezus-website-main/.blueprint/12-product-evolution)**.
* **[12-product-evolution](file:///c:/Users/Usuario/Desktop/nezus-website-main/.blueprint/12-product-evolution)**: Roadmap estratégico a 5 años (conversión, video commerce inmersivo, IA, fidelización, expansión omnicanal) y laboratorio de innovación.
  * *Relaciones*: Es alimentado directamente por las brechas críticas y mejoras estructurales reportadas en la auditoría corporativa **[14-enterprise-audit](file:///c:/Users/Usuario/Desktop/nezus-website-main/.blueprint/14-enterprise-audit)**.
* **[14-enterprise-audit](file:///c:/Users/Usuario/Desktop/nezus-website-main/.blueprint/14-enterprise-audit)**: Reporte detallado de usabilidad y Luxury Benchmarking frente a Cartier, Swarovski y Aesop.
  * *Relaciones*: Expone las brechas de diseño y conversión que estructuran las prioridades del backlog en **[12-product-evolution](file:///c:/Users/Usuario/Desktop/nezus-website-main/.blueprint/12-product-evolution)**.
