# learning-system.md: Sistema de Aprendizaje Compartido

Este documento almacena los aprendizajes consolidados del desarrollo de Nezus.

---

## 🧠 Aprendizajes del Proyecto
* **Lección 1: El desvío de nombres de carpetas (.specs vs .blueprint)**: Mapeado de que la carpeta oficial de especificaciones es `.blueprint/`. Los agentes deben validar sus rutas.
* **Lección 2: Atomicidad en transacciones**: La inserción de órdenes se realiza vía RPC en base de datos para evitar registros huérfanos de pedidos sin ítems.
* **Lección 3: Middlewares de Zustand**: El control del historial del constructor requiere middlewares estrictos para mitigar la lentitud del navegador.
* **Lección 4: Carga diferida de Iframes de Video Commerce (Rendimiento)**: Para evitar cuellos de botella en CPU y red en el renderizado inicial, los iframes de video (TikTok, Reels, Shorts) se cargan de forma diferida (lazy loading) mediante `IntersectionObserver` de React, montándolos en caliente al entrar en el viewport.
