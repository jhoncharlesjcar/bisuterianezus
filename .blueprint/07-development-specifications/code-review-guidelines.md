# Pautas de Revisión de Código (code-review-guidelines.md)

Este documento establece el proceso de revisión de código (Code Review) oficial para **Nezus Bisutería**, sirviendo como guía de referencia obligatoria para los revisores de código (Code Reviewers) y líderes técnicos antes de autorizar la fusión de cualquier Pull Request.

---

## Rúbrica de Revisión de Código

La aprobación de un Pull Request requiere que el revisor evalúe de forma minuciosa las siguientes 8 dimensiones clave:

### 1. Arquitectura y Estructura
* **Separación de Responsabilidades**: Las llamadas a bases de datos, lógica de negocio y componentes de presentación deben mantenerse desacoplados.
* **Ubicación de Código**: Validar que los nuevos archivos se ubiquen en el directorio correcto de acuerdo con la guía de arquitectura de carpetas de la Fase 5.
* **Tipado TypeScript**: Prohibir el uso de `any` o conversiones forzadas (`as unknown as ...`). Todos los tipos deben estar definidos de forma explícita.

### 2. Legibilidad y Mantenimiento
* **Naming Semántico**: Las variables, constantes, clases y funciones deben tener nombres claros y autodescriptivos en inglés o español según la guía del proyecto.
* **Complejidad Ciclomática**: Las funciones de más de 30 líneas deben modularizarse en helpers puros reutilizables.
* **Comentarios Refinados**: El código autoexplicativo es preferible. Solo se admiten comentarios para documentar decisiones de negocio no obvias o algoritmos complejos de optimización.

### 3. Rendimiento y Eficiencia
* **Uso de GPU**: Comprobar que las animaciones de CSS o Framer Motion manipulen exclusivamente propiedades aceleradas por hardware (`transform`, `opacity`).
* **Renderizado del Servidor (RSC)**: Los componentes de Next.js deben ser Server Components por defecto; solo se admite `"use client"` para interactividad explícita que requiera hooks de estado.
* **Caché y Consultas**: Revisar que no existan llamadas a bases de datos redundantes dentro de bucles y que se usen las directivas de caché perimetral (Edge CDN).

### 4. Seguridad de Datos
* **Row Level Security (RLS)**: En base de datos Supabase, toda nueva tabla debe contar con políticas RLS explícitas comprobadas.
* **Sanitización de Inputs**: Todo input del usuario debe desinfectarse en el backend para mitigar ataques de inyección SQL o scripts (XSS).
* **Gestión de Secretos**: Ningún token, API key o variable de entorno de desarrollo debe estar inyectada directamente en el código de producción.

### 5. Estética y UX (Filosofía de Animación)
* **Consistencia Cromática**: Uso estricto de variables de color HSL de la marca.
* **Ausencia de Rebotes (No-bounces)**: Validar que las transiciones respeten la física del lujo artesanal pausado (sin efectos de rebote elásticos).
* **Lazy Loading**: Comprobar que videos loops pesados e imágenes bajo la primera sección carguen de forma diferida.

### 6. Accesibilidad (a11y)
* **Navegabilidad con Teclado**: Todo botón o enlace interactivo debe ser accionable con la tecla Enter/Espacio y poseer estados `:focus` muy legibles.
* **Etiquetado Semántico**: Uso correcto de roles ARIA y atributos `alt` descriptivos en imágenes.

### 7. Consistencia Global
* **Patrones Estables**: No inventar nuevos estilos de manejo de estado si Zustand o Next.js Server Components ya resuelven el patrón de forma estándar en el repositorio.

### 8. Cobertura de Pruebas (Test Coverage)
* **Cobertura Mínima**: Validar que las funciones de negocio y stores contengan pruebas unitarias con cobertura superior al **80%** (utilizando Vitest).
* **Integridad E2E**: El flujo transaccional de compras debe tener un test de integración que cubra la confirmación y la redirección de WhatsApp.
