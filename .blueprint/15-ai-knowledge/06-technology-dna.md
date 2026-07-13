# 06-technology-dna.md: ADN Tecnológico de la Plataforma Nezus

Este documento especifica la infraestructura técnica, el stack de software, los patrones de programación y las decisiones de seguridad del ecosistema **Nezus Bisutería**.

---

## 💻 Stack de Tecnologías Core

Nezus se ha construido sobre un stack de alto rendimiento y consistencia relacional:

```
┌────────────────────────────────────────────────────────┐
│                   Stack de Software Core               │
├────────────────────────────────────────────────────────┤
│  Frontend: Next.js (App Router, RSC por defecto)       │
│  Base de Datos & Backend: Supabase (PostgreSQL)        │
│  Estilos: CSS HSL Dinámico & Tailwind CSS              │
│  Animaciones: GSAP (Luxury Motion)                     │
│  Estado CMS: Zustand Store (con límite de historial)   │
└────────────────────────────────────────────────────────┘
```

* **Next.js (App Router)**:
  * **React Server Components (RSC)** por defecto para reducir el JavaScript del lado del cliente, acelerar el renderizado en servidor (SSR) y maximizar el posicionamiento en buscadores (SEO).
  * **Client Components (`"use client"`)** restringidos estrictamente a hojas de estilo en vivo (editor), formularios interactivos de checkout, micro-interacciones del carrito lateral y triggers de animación JS.
* **Supabase (PostgreSQL)**:
  * Motor de base de datos relacional robusto con Row Level Security (RLS) activo y lógica transaccional atómica ejecutada en el servidor.
* **Tailwind & CSS HSL**:
  * Utilización de variables de estilo dinámicas HSL inyectadas en la raíz del DOM, permitiendo cambiar esquemas de colores completos en vivo en menos de un segundo sin recompilar ni alterar archivos CSS físicos.

---

## 🏛️ Decisiones Críticas de Arquitectura (ADRs)

El proyecto se rige por cuatro Decisiones de Arquitectura aprobadas:

1. **Exclusividad del Experience Studio (ADR 0001)**: Elección de un CMS visual propietario acoplado a los tokens de la marca frente a plataformas genéricas (como Contentful). Garantiza que las modificaciones de negocio respeten la estética editorial y ofrece previsualizaciones instantáneas postMessage.
2. **Bloqueo de Stock FOR UPDATE (ADR 0002)**: Bloqueo pesimista relacional a nivel de fila (`SELECT ... FOR UPDATE` + RPC) en base de datos. Resuelve condiciones de carrera e impide la sobreventa de joyas únicas concurrentes.
3. **Límite de Zustand de 20 Estados (ADR 0003)**: Límite estricto en la pila del historial del editor visual. Evita desbordes de memoria RAM y mantiene los 60 FPS en sesiones prolongadas.
4. **Abstracción de Origen de Video (ADR 0004)**: Desacoplamiento del módulo de Video Commerce de APIs propietarias (TikTok) mediante una columna `source` y el mapeo genérico de IDs, permitiendo integrar Reels, Shorts y videos propios sin alterar base de datos.

---

## 🔒 Estándares de Seguridad e Integridad

* **Políticas Row Level Security (RLS)**: Cada tabla creada en Supabase requiere políticas RLS específicas. El storefront público consulta datos bajo el rol anónimo restringido, mientras que el rol de servicio administrativo se confina estrictamente a Server Actions protegidas y APIs de backend.
* **Sanitización de Datos**: Utilización de utilidades de desinfección contra ataques de Cross-Site Scripting (XSS) en la ingesta de comentarios y reviews de clientes.
* **Limitación de Carga (Payload Limits)**: Restricción estricta de Content-Length en bytes a nivel de endpoints de API (ej. 256KB/512KB) para evitar denegaciones de servicio (DoS) por subida de payloads masivos.

---

## ⚡ Estándares de Rendimiento y Accesibilidad

* **Time to First Byte (TTFB) y Core Web Vitals**:
  * Priorizar descargas instantáneas (LCP < 2.0s).
  * Optimización automática de activos visuales a WebP en el Media Library.
  * Cero Cumulative Layout Shift (CLS) mediante la reserva de espacios fijos en el renderizado de imágenes de campaña.
* **Accesibilidad (WCAG AA)**:
  * Uso obligatorio de marcado semántico HTML5 (`header`, `main`, `section`, `footer`).
  * Inyección de etiquetas descriptivas ARIA y atributos de accesibilidad en elementos de carruseles de fotos, sliders de videos y botones del checkout.
