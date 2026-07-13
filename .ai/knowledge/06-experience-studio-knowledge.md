# 06-experience-studio-knowledge.md: Conocimiento de Experience Studio

Este documento resume la arquitectura técnica del constructor visual de Nezus.

---

## 🏗️ Estructura Desacoplada
* **Host**: El panel administrativo centraliza el estado del editor en un store de Zustand con middlewares de historial limitados a **MAX_HISTORY = 20** para optimizar la memoria.
* **Canvas**: Iframe aislado que ejecuta el storefront con el parámetro `preview=true`. Escucha la inyección de estilos y slot arrays mediante `postMessage` seguro con bloqueo de origen (Origin-Lock).
* **Publicación Segura**: Al guardar, el Host realiza una llamada de revalidación estática de caché Edge para actualizar la tienda pública de forma inmediata, manteniendo la velocidad de carga instantánea de Next.js.
