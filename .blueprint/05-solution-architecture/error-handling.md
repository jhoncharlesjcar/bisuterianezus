# Manejo de Errores (Error Handling)

Este documento define la arquitectura de captura de excepciones por capas, límites de contención de fallos visuales y estrategias de resiliencia del sistema.

---

## 1. Captura de Errores por Capas de Software

La arquitectura mitiga el impacto de los fallos aplicando una estrategia de captura escalonada:

```
┌─────────────────────────────────────────────────────────────┐
│                 Capa de Presentación (UI)                   │
│  → Límites de Error Visuales (React Error Boundaries).     │
│  → Fallbacks limpios y elegantes de color beige.            │
└──────────────────────────────▲──────────────────────────────┘
                               │
┌──────────────────────────────┴──────────────────────────────┐
│                    Capa de API & Servidor                   │
│  → Bloques try-catch unificados en Route Handlers.          │
│  → Retorno estructurado de códigos HTTP (400/404/500).      │
└──────────────────────────────▲──────────────────────────────┘
                               │
┌──────────────────────────────┴──────────────────────────────┐
│                  Capa de Infraestructura (DB)               │
│  → Manejo de timeouts de red y fallas de conexión remota.   │
└─────────────────────────────────────────────────────────────┘
```

---

## 2. Límites de Error Visuales (UI Boundaries)

* **Contención de Fallos**: Si un componente visual (ej. un carrusel de productos destacados o widget de testimonios) falla debido a datos inconsistentes o errores de render, el sistema no debe congelar ni romper la página web completa.
* **Fallbacks Elegantes**: El bloque que falló debe ser encapsulado en un límite de error (Error Boundary) que lo desactive de forma silenciosa de la vista y lo sustituya por un recuadro beige minimalista sutil conteniendo un mensaje de disculpa y un botón para reintentar cargar la sección.

---

## 3. Resiliencia de APIs y Reintentos Asíncronos

* **Estrategia de Reintentos (Retry Pattern)**: Las llamadas críticas despachadas desde el navegador (tales como validar cupones o guardar datos de envío en el perfil) deben incorporar políticas automáticas de reintentos silenciosos con retardo exponencial (ej. reintentar tras 1s, luego 3s, luego 5s) si la falla original fue causada por caídas momentáneas de red de datos móvil.
* **Resguardo offline**: Las acciones de favoritos fallidas por pérdida de señal se retienen en una cola local temporal y se sincronizan de forma transparente con Supabase al recuperar la conexión a internet.
