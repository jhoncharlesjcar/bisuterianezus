# Definición de Terminado (09-definition-of-done.md)

Este documento detalla el estándar de calidad y la lista de comprobación técnica que debe completarse rigurosamente antes de marcar cualquier Tarea o Historia de Usuario como **Terminada (Done)** en la plataforma **Nezus Bisutería**.

---

## 1. Criterios de Aceptación Técnicos Obligatorios

Una tarea se considera completada únicamente cuando se satisfacen las siguientes barreras de calidad:

### 1.1 Código y Arquitectura
* **[ ] TypeScript y Tipado**: El código debe compilar sin advertencias o errores del transpilador y no utilizar tipos genéricos inseguros (`any`).
* **[ ] Revisión de Código (Code Review)**: Aprobación de al menos un ingeniero principal o par técnico mediante Pull Request.
* **[ ] Ausencia de Deuda Técnica Crítica**: Cero advertencias críticas de linters (ESLint). No se admiten comentarios de tipo `TODO` temporales en ramas principales de producción.

### 1.2 Estrategia de Pruebas (Testing)
* **[ ] Cobertura de Pruebas Unitarias**: Las funciones lógicas puras y los componentes clave del estado de la aplicación (como el Zustand Store) deben contar con una cobertura mínima de pruebas del **80%**.
* **[ ] Pruebas E2E (End-to-End)**: El flujo transaccional crítico (agregar producto, editar checkout, redirección a WhatsApp) debe validarse con tests integrales automáticos y pasar exitosamente sin fallos.

### 1.3 Validación de Experiencia Visual (UX & Motion)
* **[ ] Fidelidad al Diseño (Pixel-Perfect)**: El componente desarrollado coincide con exactitud con los mockups aprobados en móviles y desktop.
* **[ ] Filosofía de Animación de Nezus**: Las animaciones se ejecutan de forma exclusiva sobre propiedades GPU (`transform`, `opacity`). Se comprueba visualmente que no existan rebotes (no-bounces) informales o parpadeos bruscos.
* **[ ] Frame Rate**: Validación en emulación de dispositivos de gama media a **60 FPS** constantes.

### 1.4 Rendimiento (Core Web Vitals)
* **[ ] Largest Contentful Paint (LCP)**: El LCP en dispositivos móviles en redes 3G simuladas debe ser menor a **2.5 segundos**.
* **[ ] Cumulative Layout Shift (CLS)**: Cero desplazamientos de contenido inesperados durante la carga de páginas públicas (CLS = 0).
* **[ ] Carga Diferida (Lazy Loading)**: Las imágenes por debajo de la pantalla inicial e iframe de videos de campaña deben cargar diferidos.

### 1.5 SEO e Indexabilidad
* **[ ] Etiquetas HTML Semánticas**: Uso adecuado de etiquetas jerárquicas (h1, h2, h3) y etiquetas descriptivas `alt` en imágenes.
* **[ ] Metadatos y JSON-LD**: Las etiquetas meta y las cadenas JSON-LD estructuradas correspondientes se inyectan correctamente en el `<head>` del HTML servido.

### 1.6 Seguridad y Persistencia
* **[ ] Row Level Security (RLS)**: En base de datos, cada nueva tabla o relación debe tener políticas RLS explícitas y activas.
* **[ ] Sanitización de APIs**: Validar que todos los payloads de entrada de API se desinfecten y escapen de forma automática.
