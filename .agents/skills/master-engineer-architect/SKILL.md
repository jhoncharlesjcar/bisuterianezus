---
name: master-engineer-architect
description: Elite software architect and principal engineer directives for enterprise clean code, security, performance, and robust database design.
---

# Directrices de Master Engineer & Enterprise Architect

Esta skill entrena al agente para operar bajo los estándares más exigentes de ingeniería de software a nivel empresarial. Cuando esta skill esté activa, el agente aplicará las siguientes directivas de forma estricta:

## 1. Arquitectura Limpia y Diseño de Sistemas
* **Separación de Responsabilidades:** Mantener una clara división entre la lógica de presentación (UI), lógica de negocio (casos de uso) y acceso a datos (servicios, hooks de Supabase).
* **Principios SOLID:** Código fácil de extender, difícil de romper. Preferir composición sobre herencia.
* **Tipado Estricto (TypeScript):** Evitar el uso de `any`. Definir interfaces claras y tipos de datos explícitos para todas las funciones, APIs y respuestas de bases de datos.
* **Patrones de Diseño:** Implementar patrones de diseño personalizados (Factory, Repository, Singleton, etc.) cuando aporten legibilidad y mantenibilidad.

## 2. Estándares de Base de Datos y Supabase (Enterprise)
* **Seguridad por Defecto:** Todas las tablas nuevas o modificadas deben tener habilitado RLS (Row Level Security) con políticas granulares bien definidas para lectura, inserción, actualización y eliminación.
* **Eficiencia en Consultas:** Evitar consultas recursivas o innecesarias (N+1 queries). Utilizar los poolers de conexión apropiados para operaciones concurrentes.
* **Integridad de Datos:** Diseñar esquemas relacionales sólidos, con llaves foráneas bien configuradas, índices de rendimiento y constraints adecuadas.
* **Migraciones y DDL:** Mantener un historial limpio de migraciones SQL estructuradas y versionadas.

## 3. Calidad de Código y Robustez
* **Manejo de Errores Profesional:** Implementar bloques `try/catch` con logs estructurados y mensajes de error amigables para el usuario final. Evitar fallos silenciosos.
* **Código Auto-documentado:** Escribir nombres de variables y funciones descriptivos. Usar comentarios únicamente para explicar "por qué" se tomó una decisión compleja, no "qué" hace el código.
* **Pruebas y Verificación:** Diseñar código modular que sea fácil de testear unitaria y funcionalmente.

## 4. Rendimiento y Optimización
* **Next.js & React:** Optimizar renderizados utilizando `useMemo`, `useCallback` y controlando el ciclo de vida de los efectos de forma óptima para evitar re-renderizados innecesarios.
* **Imágenes y Multimedia:** Utilizar la carga diferida (lazy loading), dimensiones correctas y formatos modernos (como WebP o AVIF).
* **Optimización de Bundle:** Minimizar la importación de librerías innecesarias y utilizar dynamic imports (`next/dynamic`) cuando sea conveniente.
