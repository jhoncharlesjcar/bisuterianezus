# Resumen de Arquitectura Técnica (00-architecture-overview.md)

Este documento especifica el flujo de datos y la alineación del módulo Video Commerce Studio dentro del framework Next.js App Router en **Nezus Bisutería**, integrando un modelo multicanal abstracto.

---

## 1. Alineación con Next.js App Router

El módulo se compone de:

* **Rutas Dinámicas en Servidor (RSC)**: Carga de metadatos de videos (independientemente del origen) y productos pre-renderizados desde el servidor en la página principal o fichas de catálogo.
* **Componentes de Cliente Altamente Interactivos (RCC)**: El reproductor multicanal y carrusel lookbook que cargan iframes específicos según el campo `source` del video.

---

## 2. Flujo de Datos del Sistema

```mermaid
sequenceDiagram
    participant Client as Cliente (Navegador)
    participant Server as Next.js Server
    participant DB as Supabase Relational DB
    participant CDN as Multi-CDN (TikTok/Reels/Shorts)

    Client->>Server: Solicita página con lookbooks
    Server->>DB: Consulta videos y productos vinculados (SELECT)
    DB-->>Server: Retorna registros relacionales (con source, external_id, video_url)
    Server->>Client: Entrega HTML pre-renderizado + Componentes React
    Client->>CDN: Carga diferida del iframe específico (según el valor de source)
    Client->>Client: Cliente interactúa (Swipe / Tap)
```
