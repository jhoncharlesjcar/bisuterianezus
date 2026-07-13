# Arquitectura de Carpetas (Folder Architecture)

Este documento establece la estructura jerárquica y responsabilidades de organización de directorios en el proyecto Nezus. Cada carpeta se restringe a una única función clara e inalterable.

---

## 1. Estructura Jerárquica del Proyecto

La raíz del proyecto se organiza bajo la siguiente estructura modular:

```
src/
├── app/               # Enrutamiento, Layouts de Páginas y Route Handlers (API).
├── features/          # Dominios funcionales autocontenidos (Features).
├── components/        # Componentes UI visuales puros y compartidos (Shared UI).
├── hooks/             # Ganchos de comportamiento interactivo reutilizables.
├── contexts/          # Árboles de sincronización de estado de cliente.
├── services/          # Clientes de llamadas API y adaptadores de red.
├── lib/               # Inicializadores de SDKs de infraestructura.
├── config/            # Parámetros constantes estáticos y presets de temas.
├── types/             # Definiciones de interfaces de datos (Typings).
├── utils/             # Funciones utilitarias matemáticas y de formato.
├── styles/            # Hojas de estilo y configuraciones de diseño globales.
└── assets/            # Activos estáticos (tipografías, logotipos).
```

---

## 2. Responsabilidades por Directorios

### 2.1 `app/` (Router & Entrypoints)
* **Responsabilidad**: Definir la jerarquía de rutas del sitio web, los layouts estructurales estáticos y los puntos de entrada de peticiones API backend (Route Handlers).
* **Regla**: Solo debe contener controladores de ruta, configuraciones de metadatos SEO específicos de página y wrappers de inyección de contextos. La lógica interna de las páginas debe ser delegada a los componentes de `features/`.

### 2.2 `features/` (Módulos de Dominio)
* **Responsabilidad**: Alojar los dominios de negocio autocontenidos (ej. `experience-studio`, `catalog`, `checkout`, `orders`, `profile`).
* **Regla**: Cada subcarpeta de feature debe organizarse internamente con sus propias sub-capas (vistas, modelos, lógicas locales), encapsulando su comportamiento para evitar fugas relacionales.

### 2.3 `components/` (Shared UI Library)
* **Responsabilidad**: Alojar componentes visuales puros de interfaz que se reutilizan en múltiples áreas del sitio (ej. botones, modales, barras deslizantes, skeletons de precarga).
* **Regla**: Deben ser agnósticos a la lógica de negocio comercial (no conocen existencias de joyas ni datos de clientes; solo reciben propiedades y devuelven elementos visuales).

### 2.4 `hooks/` (Shared Interactions)
* **Responsabilidad**: Alojar lógica interactiva de comportamiento reutilizable (ej. detección de scroll de cabecera, control de temporizadores de búsquedas, animaciones de gestos táctiles).

### 2.5 `contexts/` (State Sync Providers)
* **Responsabilidad**: Alojar los proveedores de reactividad que distribuyen estados concurrentes (ej. sincronizar la lista del carrito con el badge de cabecera).

### 2.6 `services/` (Network Adapters)
* **Responsabilidad**: Alojar las clases y funciones de comunicación externa. Procesa peticiones HTTP, encapsula llamadas e hidrata datos JSON en tipos estructurados.

### 2.7 `lib/` (Infrastructure Libraries)
* **Responsabilidad**: Alojar los archivos de configuración y arranque de infraestructura serverless, bases de datos y herramientas de analíticas.

### 2.8 `config/` (Constants & Presets)
* **Responsabilidad**: Reunir parámetros constantes estáticos que no varían dinámicamente (ej. listados geográficos peruanos, umbrales de coste de envío, configuraciones de temas cromáticos preconfigurados).

### 2.9 `types/` (Domain Models Typings)
* **Responsabilidad**: Albergar los esquemas e interfaces de tipos puros de la lógica de negocio (ej. cómo se compone una orden de compra, un producto de catálogo o un perfil).

### 2.10 `utils/` (Helper Functions)
* **Responsabilidad**: Agrupar funciones de cálculo puras y matemáticas (ej. formateadores de divisas en PEN Soles, validadores de formatos de correo, sanitizadores de textos).

---

## 3. Flujo de Dependencias entre Carpetas (Regla Estricta)

* Un componente de `components/` **nunca** puede importar archivos desde `features/` o `app/`.
* Un archivo dentro de `features/` puede importar componentes de `components/`, hooks de `hooks/` y clases de `services/`.
* Los archivos dentro de `app/` orquestan e importan componentes desde `features/` e inicializadores desde `lib/`.
