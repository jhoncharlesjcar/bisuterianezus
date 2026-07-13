# Feature: Reordenar Secciones en Experience Studio

---

## Objetivo
Implementar el reordenamiento interactivo y visual de los slots de componentes de una página activa utilizando arrastre táctil (drag and drop) de forma rápida y con previsualización en caliente en el iframe.

---

## Contexto
Permite a la administradora cambiar la jerarquía visual de la Home (ej: subir un carrusel de joyas y bajar un banner de video) según conveniencia de conversión de ventas.

---

## Referencias
* Product Specification: [experience-studio.md](file:///c:/Users/Usuario/Desktop/nezus-website-main/.specs/02-product-specifications/experience-studio.md)
* Feature Specification: [reordenar-secciones.md](file:///c:/Users/Usuario/Desktop/nezus-website-main/.specs/03-feature-specifications/experience-studio/reordenar-secciones.md)
* Technical Design: [experience-studio.md](file:///c:/Users/Usuario/Desktop/nezus-website-main/.specs/05-technical-design/features/experience-studio.md)

---

## Alcance
* **Permitido**: Arrastrar secciones verticalmente en el panel lateral, recalculando el array de orden y actualizando el canvas.
* **Fuera de Alcance**: Arrastre horizontal o anidamiento de componentes dentro de otros.

---

## Dependencias
* Zustand CMS Store (`F3`), Iframe Bridge (`F4`)

---

## Archivos involucrados
* `[MODIFICADO]` `features/admin/components/sections-drag-list.tsx` (Lista interactiva de arrastre lateral)
* `[MODIFICADO]` `lib/store/editor-store.ts` (Acción `reorderSections` de Zustand)

---

## Flujo esperado
1. El Administrador mantiene presionado el tirador lateral de una sección.
2. Arrastra verticalmente y suelta sobre otra posición.
3. Se actualizan las posiciones relativas en Zustand.
4. postMessage envía el nuevo array ordenado.
5. El iframe remapea el DOM sin recargas.

---

## Casos exitosos
* Intercambio rápido de posiciones de dos banners en menos de 30ms.

---

## Casos de error
* Arrastre cancelado a mitad de camino ➔ retornar a posición original.

---

## Estados
* **Disabled**: Durante el guardado persistente en base de datos.

---

## Validaciones
* El array de salida debe contener los mismos identificadores únicos iniciales, reordenados por índice secuencial.

---

## Reglas de negocio
* Autonomía CMS absoluta. Sin intervención de código fuente para reordenar bloques.

---

## Requisitos UX
* Animaciones fluidas a 60 FPS en el arrastre lateral utilizando transformaciones GPU.

---

## Requisitos técnicos
* Uso de la librería `@dnd-kit/core` o similar optimizada para evitar re-renders masivos.

---

## Seguridad
* Origin Lock verificado.

---

## Performance
* Carga diferida del bundle de arrastre de secciones.

---

## Criterios de aceptación
* [ ] Las secciones del iframe se desplazan en sintonía con el arrastre lateral.
* [ ] La pila de deshacer (Ctrl+Z) guarda el cambio de orden de forma correcta.

---

## Casos de prueba
* *TC-RO-01*: Validar que arrastrar el elemento 2 a la posición 0 resulte en la secuencia exacta `[2, 0, 1]` en el Zustand Store.

---

## Riesgos
* Caídas de frames en el render del Canvas. Mitigado usando transiciones CSS y aceleración GPU.

---

## Rollback
* Presionar "Deshacer" para restaurar el orden previo en Zustand.

---

## Documentación que debe actualizarse
* `.specs/03-feature-specifications/experience-studio/reordenar-secciones.md`

---

## Estado
Ready
