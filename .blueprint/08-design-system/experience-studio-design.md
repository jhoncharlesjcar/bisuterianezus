# Diseño del Experience Studio (experience-studio-design.md)

Este documento establece las directrices estéticas, funcionales y de interacción visual para la interfaz de administración del constructor de páginas **Experience Studio** de **Nezus Bisutería**.

---

## 1. Distribución Espacial de la Interfaz

El editor visual se divide en 4 zonas de control bien diferenciadas, rodeando al canvas interactivo:

```
┌──────────────────────────────────────────────────────────┐
│                     Barra de Herramientas                │
├──────────────┬────────────────────────────┬──────────────┤
│  Panel de    │                            │  Panel de    │
│  Navegación  │      Canvas Central        │  Edición     │
│  (Sidebar)   │    (Iframe de Tienda)      │  (Inspector) │
│              │                            │              │
└──────────────┴────────────────────────────┴──────────────┘
```

* **Barra de Herramientas (Toolbar - Superior)**: Fina (48px de alto), con fondo oscuro carbón. Contiene selectores de dispositivo (Móvil, Tablet, Desktop), botones de Historial (Deshacer/Rehacer), estado de guardado ("Borrador" / "Publicado") y el botón de acción principal "Publicar en Vivo".
* **Panel de Navegación Lateral (Sidebar - Izquierda)**: Panel estrecho (280px) en fondo beige suave. Muestra el árbol jerárquico de secciones de la página activa y el editor de páginas.
* **Canvas de Previsualización (Canvas - Central)**: El lienzo interactivo principal donde se renderiza el storefront dentro del iframe aislado.
* **Panel de Edición (Inspector - Derecha)**: Muestra los inputs del componente seleccionado (textos, selección de imágenes, videos y ajustes cromáticos HSL).

---

## 2. Experiencia de Edición y Componentes

### 2.1 Edición en Línea (Inline Editing) y Drag & Drop
* **Edición Directa**: Al hacer clic en un texto editable en el Canvas central, el Inspector de la derecha focaliza de forma inmediata el input de texto correspondiente de forma coordinada, abriendo los campos de personalización rápida.
* **Arrastre (Drag & Drop)**: El Sidebar izquierdo permite reordenar la secuencia vertical de las secciones arrastrando los tiradores. La previsualización en el Canvas se desplaza en vivo mediante animaciones fluidas a 60 FPS aceleradas por la GPU.

### 2.2 Consolas de Edición Especializadas
* **Editor SEO**: Panel dedicado que muestra una previsualización simulada del resultado en el buscador de Google (SERP Preview), con campos para optimizar títulos y descripciones cortas.
* **Editor de Campañas**: Formulario estructurado para definir cupones, porcentajes de descuento, fechas de vigencia UTC y vincularlos con banners dinámicos del Storefront.
* **Editor de Videos**: Biblioteca interactiva que lista los activos de Cloudinary, permitiendo seleccionar posters de portada y loops cinemáticos en bucle de forma rápida.
