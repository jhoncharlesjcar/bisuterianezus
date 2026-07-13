# Guía de Estimación y Complejidad (07-estimation-guide.md)

Este documento define la metodología estandarizada para estimar el esfuerzo de desarrollo, la complejidad y el tiempo requerido para implementar las tareas y características en **Nezus Bisutería**.

---

## 1. Escala de Puntos de Historia (Fibonacci)

Se adopta la secuencia de Fibonacci para estimar la complejidad relativa, reduciendo la ambigüedad de estimar directamente en horas.

| Puntos (SP) | Talla Equivalente | Esfuerzo / Complejidad | Tiempo Proyectado | Ejemplos de Referencia en Nezus |
| :---: | :---: | :--- | :--- | :--- |
| **1** | **XS** | Tarea trivial. Cambios cosméticos de estilo o configuración simple. | 2 - 4 horas | Ajuste de variables de color HSL, inyección de metadatos estáticos, sanitización de inputs. |
| **2** | **S** | Componente UI simple o endpoint de consulta única de base de datos. | 4 - 8 horas | Creación del botón de agregar al carrito, helper de formateo de URLs de Cloudinary, endpoint `/api/coupons/validate`. |
| **3** | **M** | Módulo interactivo estándar. Requiere lógica, manejo de estado local o mutación simple. | 8 - 16 horas | Grilla de catálogo con debouncer, componente de reproducción diferida `LazyVideoPlayer`, triggers SQL de auditoría. |
| **5** | **L** | Módulo de arquitectura compleja, transacciones críticas o integraciones desacopladas. | 16 - 32 horas | Orquestador de Zustand CMS Store, puente seguro `postMessage`, endpoint transaccional `/api/orders` con rollback. |
| **8** | **XL** | Integración transversal con múltiples componentes, alto riesgo y refactorizaciones críticas. | 32 - 60 horas | Lienzo de previsualización dinámico del Experience Studio (Iframe host-canvas), Motion Language global a 60 FPS. |

---

## 2. Factores de Ponderación de Complejidad

Al evaluar una tarea, el equipo debe ajustar la estimación considerando tres factores críticos:

1. **Incertidumbre**: ¿Está la API de terceros o la estructura de datos completamente documentada y disponible?
2. **Impacto en Rendimiento**: ¿La tarea influye directamente en el renderizado inicial (TTFB) o la velocidad de animaciones en celulares? (Si influye, agregar +1 SP para auditoría estricta).
3. **Riesgo Operativo**: ¿Manipula transacciones de dinero o control de stock? (Si manipula, agregar +1 SP para tests de concurrencia obligatorios).

---

## 3. Regla del Límite de Sprint
Ninguna tarea individual en el backlog que sea seleccionada para un sprint de desarrollo puede superar los **5 Puntos de Historia (L)**. Si una tarea se estima en **8 SP (XL)** o superior, la Definition of Ready (DoR) exige obligatoriamente subdividirla en tareas más pequeñas e independientes antes de iniciar su programación.
