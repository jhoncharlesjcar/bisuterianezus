# Arquitectura de la Información (02-information-architecture.md)

Este documento especifica la estructura y jerarquía de datos lógicos del Visual Commerce OS.

---

## 1. Jerarquía del Canvas y Datos

```
[Luxury Visual Commerce OS]
   │
   ├── [Configurador de Marca (Brand Studio)] ── Modifica CSS Tokens
   │
   ├── [Estructura del Sitio (Pages)]
   │      └── [Páginas Dinámicas]
   │             └── [Secciones]
   │                    └── [Bloques Editoriales]
   │
   ├── [Módulo de Video Commerce]
   │      └── [Videos] ── Relacionado con ── [Joyas (Products)]
   │
   └── [Configuración Global] (SEO, Analíticas, Publicaciones)
```

---

## 2. Relaciones de Datos y Dependencias

* **Páginas y Secciones**: Una página es un contenedor ordenado de secciones. Cada sección expone slots que el constructor interpreta visualmente.
* **Videos y Productos**: Un video se enlaza a un máximo de 5 productos. Si un producto se marca como "Agotado" en el módulo de Inventario, la etiqueta se propaga de inmediato a todos los overlays de videos relacionados sin intervención humana.
* **Brand Tokens**: Cualquier cambio en tipografías o colores en el módulo Brand Studio actualiza instantáneamente todos los bloques, secciones y landing pages sin causar desfases en el diseño (CLS).
