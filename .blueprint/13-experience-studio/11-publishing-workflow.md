# Flujo de Publicación (11-publishing-workflow.md)

Este documento define el ciclo de vida de los contenidos y los flujos de lanzamiento en Nezus Experience Studio 3.0.

---

## 1. Ciclo de Vida de los Estados

Todo activo de diseño (páginas, banners de campaña, colecciones, videos) transita secuencialmente por los siguientes estados lógicos:

```
┌─────────┐      ┌─────────┐      ┌───────────┐      ┌───────────┐
│ Draft   ├─────►│ Preview ├─────►│ Scheduled ├─────►│ Published │
│ (CMS)   │      │ (Iso)   │      │ (Future)  │      │ (Active)  │
└─────────┘      └─────────┘      └─────┬─────┘      └─────┬─────┘
                                        │                  │
                                        ▼                  ▼
                                  ┌───────────┐      ┌───────────┐
                                  │ Cancelled │      │ Archived  │
                                  └───────────┘      └───────────┘
```

* **Draft (Borrador)**: Cambios guardados en el espacio de trabajo de edición. Ocultos del público general.
* **Preview (Vista Previa)**: Genera un enlace secreto de previsualización para que la administradora pueda revisar el diseño en dispositivos reales antes de su lanzamiento.
* **Scheduled (Programado)**: El cambio se aprueba y se configura con una fecha y hora futura de activación. El sistema activará el contenido de forma automatizada al cumplirse el plazo.
* **Published (Publicado)**: Contenido activo y visible en el storefront.
* **Archived (Archivado)**: Contenidos pasados desactivados del catálogo público, preservando su metadata por si se requiere su reactivación en el futuro.

---

## 2. Previsualización Aislada
* Los enlaces de vista previa se ejecutan en un entorno seguro y aislado (Sandbox) y no afectan el almacenamiento en caché de los clientes que están navegando activamente en la tienda de producción.
