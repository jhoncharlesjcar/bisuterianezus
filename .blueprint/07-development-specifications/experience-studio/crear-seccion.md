# Feature: Crear Sección en Experience Studio

---

## Objetivo
Implementar la funcionalidad que permite a la administradora agregar un nuevo slot o bloque de componente (Banner, Grid de Joyas, Carrusel de Campaña) a una página activa desde el CMS visual.

---

## Contexto
Permite modularizar la estructura de las páginas web de Nezus de forma dinámica e inyectar bloques con plantillas predefinidas.

---

## Referencias
* Product Specification: [experience-studio.md](file:///c:/Users/Usuario/Desktop/nezus-website-main/.specs/02-product-specifications/experience-studio.md)
* Feature Specification: [crear-seccion.md](file:///c:/Users/Usuario/Desktop/nezus-website-main/.specs/03-feature-specifications/experience-studio/crear-seccion.md)
* Technical Design: [experience-studio.md](file:///c:/Users/Usuario/Desktop/nezus-website-main/.specs/05-technical-design/features/experience-studio.md)

---

## Alcance
* **Permitido**: Seleccionar una plantilla de bloque, rellenar sus metadatos e insertarla al final de la secuencia de la página seleccionada.
* **Fuera de Alcance**: Arrastrar componentes pesados de terceros ajenos a la guía de estilos de Nezus.

---

## Dependencias
* Zustand CMS Store (`F3`), Iframe Bridge (`F4`)

---

## Archivos involucrados
* `[MODIFICADO]` `lib/store/editor-store.ts` (Actualización de los slots de la página seleccionada)
* `[MODIFICADO]` `features/admin/components/add-section-modal.tsx` (Componente selector de plantillas de sección)

---

## Flujo esperado
1. El Administrador clica "Agregar Sección" en el panel.
2. Selecciona la plantilla (ej: "Banner Editorial").
3. Se agrega el slot al final del JSON de Zustand.
4. Se despacha `postMessage` al iframe, el cual renderiza el nuevo bloque en caliente.

---

## Casos exitosos
* Selección y render de banner promocional con animación de entrada suave.

---

## Casos de error
* Límite máximo de secciones superado ➔ aviso en pantalla.

---

## Estados
* **Loading**: Deshabilitado momentáneo del botón.
* **Success**: Inserción inmediata.

---

## Validaciones
* El tipo de componente seleccionado debe existir en el diccionario de componentes permitidos en el frontend.

---

## Reglas de negocio
* Autonomía visual absoluta. Las secciones se autogestionan visualmente sin dependencias de código del storefront público.

---

## Requisitos UX
* Transiciones suaves de opacidad basadas en GPU. El bloque inyectado aparece de abajo hacia arriba de forma sutil.

---

## Requisitos técnicos
* Estructuras JSON validadas sintácticamente antes del despacho al iframe.

---

## Seguridad
* Origin Lock verificado.

---

## Performance
* Carga diferida de scripts complejos y placeholders skeleton loaders activos.

---

## Criterios de aceptación
* [ ] La sección se añade al final de la secuencia de Zustand.
* [ ] El iframe renderiza el bloque sin reiniciar o refrescar la página.

---

## Casos de prueba
* *TC-CS-01*: Validar que al clicar "Banner Editorial" se agregue un objeto con tipo "BANNER" y propiedades vacías por defecto en el JSON.

---

## Riesgos
* Fugas de memoria en render concurrente. Mitigado limpiando listeners del DOM.

---

## Rollback
* Utilizar la acción deshacer (Ctrl+Z) para retirar la sección.

---

## Documentación que debe actualizarse
* `.specs/03-feature-specifications/experience-studio/crear-seccion.md`

---

## Estado
Ready
