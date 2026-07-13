# Mapa de Dependencias de Ingeniería (05-dependency-map.md)

Este documento detalla la ruta crítica de desarrollo de **Nezus Bisutería**, estableciendo qué tareas deben ejecutarse de manera secuencial, qué módulos pueden programarse en paralelo y cuáles bloquean a otros.

---

## 1. Diagrama de Flujo Crítico (Mermaid)

El siguiente flujo ilustra el orden técnico obligatorio de construcción:

```mermaid
graph TD
    %% Base Layer
    F1[F1: RLS & Seguridad de APIs] --> F2[F2: Transacciones de Stock]
    F2 --> F15[F15: Checkout en un Paso + DB]
    F2 --> F7[F7: Validación de Cupones Servidor]

    %% CMS Track
    F3[F3: Zustand CMS Store] --> F4[F4: Iframe Safe Bridge]
    F4 --> F5[F5: Visual Page Editor & Slots]
    F5 --> F6[F6: Scheduler CMS]

    %% SEO & Media Track
    F10[F10: Server-side Metadata API] --> F11[F11: JSON-LD Schema Generator]
    F10 --> F12[F12: Sitemap XML Dinámico]
    F8[F8: Cloudinary URL Builder] --> F9[F9: Lazy Video Commerce]

    %% Storefront & Checkout Consolidado
    F17[F17: Motion Language GPU] --> F13[F13: UI/UX Storefront]
    F1[F1: RLS & Seguridad de APIs] --> F13
    F13 --> F14[F14: Grilla de Catálogo + Filtros]
    
    %% Integraciones finales
    F15 --> F16[F16: Enlace WhatsApp]
    F15 --> F19[F19: Analytics Funnel]
    F7 --> F15
    F13 --> F15
```

---

## 2. Definición de Rutas de Desarrollo

Para optimizar los recursos del equipo de desarrollo, las tareas se dividen en flujos de trabajo paralelos y bloqueantes.

### 2.1 Tareas Críticas de Pre-requisito (Secuencia Obligatoria)
Estas tareas sientan las bases de seguridad e integridad relacional. Ninguna otra tarea pública debe conectarse a base de datos sin finalizar este bloque:
1. **F1: RLS & Seguridad de APIs** ➔ Bloquea el desarrollo final de filtros de catálogo y transacciones públicas de checkout.
2. **F2: Transacciones de Stock Atómicas** ➔ Bloquea la integración de pedidos y el procesamiento final del checkout.

---

### 2.2 Flujos en Paralelo (Desarrollo Concurrente)
Una vez culminado el bloque de Pre-requisitos, el equipo puede dividirse en 3 frentes de desarrollo independientes:

#### Track A: CMS & Experiencia del Atelier (Experience Studio)
* **Secuencia**: `F3 (Zustand CMS)` ➔ `F4 (Iframe Bridge)` ➔ `F5 (Visual Editor)` ➔ `F6 (CMS Scheduler)`.
* *Independencia*: Puede desarrollarse sin interactuar con el diseño final de la grilla de productos o pasarelas, simulando componentes de catálogo estáticos en JSON.

#### Track B: Presentación Premium & Movimiento (Storefront & Motion)
* **Secuencia**: `F17 (Motion Language)` ➔ `F13 (Layouts de Storefront)` ➔ `F14 (Grilla Catálogo y Filtros)` ➔ `F9 (Video Loops)`.
* *Independencia*: El equipo de frontend maqueta los componentes visuales de lujo y el movimiento sutil mientras se terminan las integraciones transaccionales del servidor.

#### Track C: SEO & Marketing (Descubrimiento y Campañas)
* **Secuencia**: `F10 (Metadata API)` ➔ `F11 (JSON-LD)` + `F12 (Sitemaps)` + `F7 (Cupones Servidor)`.
* *Independencia*: Desarrollo de lógica puramente de servidor, serializadores de esquemas Schema.org y servicios de cupones independientes.

---

### 2.3 Puntos de Bloqueo Críticos
* **Checkout (F15)** no puede completarse hasta que la maquetación del Storefront (`F13`), el motor de transacciones de stock (`F2`) y la validación de cupones (`F7`) estén integrados y estables.
* **Redirección a WhatsApp (F16)** y **Analytics (F19)** son los últimos eslabones, requiriendo el correcto funcionamiento de la orden persistida de base de datos de la feature `F15`.
