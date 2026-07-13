# Hoja de Ruta de Prioridades (16-priority-roadmap.md)

Este documento estructura cronológicamente la resolución de los problemas identificados, clasificados por severidad e impacto.

---

## 1. Prioridad Crítica (Inmediata)

### A. Desbordamiento Horizontal en Dispositivos Móviles
* **Acción**: Ajustar la cuadrícula móvil del Footer a una columna simple.
* **Impacto**: Elimina la inestabilidad de scroll lateral en celulares.

### B. Ausencia de Indicador de Guardado en Experience Studio
* **Acción**: Inyectar indicador de guardado automático en Zustand.
* **Impacto**: Protege la experiencia de edición.

---

## 2. Prioridad Alta (Próximos Sprints)

### A. Carga Síncrona de Videos (Lazy Loading Faltante)
* **Acción**: Implementar Intersection Observer en `VideoGallery`.
* **Impacto**: Eleva drásticamente el FCP y reduce el ancho de banda desperdiciado.

### B. Incremento del Área Táctica de Tallas (Touch Targets)
* **Acción**: Aumentar el padding de botones a 44x44px.
* **Impacto**: Evita errores de compra en celulares.

---

## 3. Prioridad Media y Baja

### A. Estandarización de Border Radius en Sistema de Diseño
* **Acción**: Alinear la escala de radios a `rounded-none` en interactivos y `rounded-xl` en tarjetas.
* **Impacto**: Cohesión estilística premium.
