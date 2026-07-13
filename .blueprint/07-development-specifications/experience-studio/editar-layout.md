# Feature: Editar Layout en Experience Studio

---

## Objetivo
Implementar la funcionalidad que permite a la administradora cambiar temas de color (variables HSL) y espaciados de maquetación del storefront de forma visual e inmediata.

---

## Contexto
Permite sintonizar la atmósfera cromática y el espaciado visual (márgenes y paddings) de la tienda con la colección vigente de joyas.

---

## Referencias
* Product Specification: [experience-studio.md](file:///c:/Users/Usuario/Desktop/nezus-website-main/.specs/02-product-specifications/experience-studio.md)
* Feature Specification: [editar-layout.md](file:///c:/Users/Usuario/Desktop/nezus-website-main/.specs/03-feature-specifications/experience-studio/editar-layout.md)
* Technical Design: [experience-studio.md](file:///c:/Users/Usuario/Desktop/nezus-website-main/.specs/05-technical-design/features/experience-studio.md)

---

## Alcance
* **Permitido**: Modificar la paleta cromática HSL (fondo, texto, acento) y los valores de espaciado general de secciones.
* **Fuera de Alcance**: Inyectar hojas de estilo CSS libres o scripts ajenos al sistema de temas de Nezus.

---

## Dependencias
* Zustand CMS Store (`F3`), Iframe Bridge (`F4`)

---

## Archivos involucrados
* `[MODIFICADO]` `features/admin/components/theme-editor.tsx` (Formulario selector de colores y espaciados)
* `[MODIFICADO]` `lib/store/editor-store.ts` (Acciones de tema y diseño)

---

## Flujo esperado
1. El Administrador abre "Ajustes de Diseño" en el editor.
2. Cambia el color de fondo a un beige suave usando el selector.
3. Se actualizan las variables HSL correspondientes en Zustand.
4. postMessage despacha el payload de diseño.
5. El iframe recibe el mensaje e inyecta dinámicamente las propiedades personalizadas de CSS en la etiqueta `:root` de su DOM.

---

## Casos exitosos
* Cambio cromático general renderizado instantáneamente en el canvas en menos de 20ms.

---

## Casos de error
* Formatos cromáticos inválidos ➔ sanitización automática al guardar.

---

## Estados
* **Success**: Variables CSS inyectadas con éxito.

---

## Validaciones
* Los valores de color HSL deben seguir la regex: `/^\d{1,3}\s\d{1,3}%\s\d{1,3}%$/`.

---

## Reglas de negocio
* Cumplimiento del principio de Lujo Pausado: colores curados, minimalistas y discretos. Prohibidos colores estridentes.

---

## Requisitos UX
* Transiciones suaves CSS de 300ms (`transition-colors`) en todos los elementos del storefront al mutar de tema para evitar destellos bruscos.

---

## Requisitos técnicos
* Inyección dinámica de CSS custom properties (`--background`, `--foreground`, etc.) en el DOM del iframe.

---

## Seguridad
* Verificación Origin Lock.

---

## Performance
* Cero recalculaciones de layout pesadas.

---

## Criterios de aceptación
* [ ] Las variables CSS se modifican en vivo en el Canvas del iframe.
* [ ] Se validan sintácticamente los formatos de color HSL en el cliente.

---

## Casos de prueba
* *TC-EL-01*: Validar que configurar `--background` a "30 20% 95%" actualice la cabecera e inyecte los estilos beige en vivo de forma correcta.

---

## Riesgos
* Fugas de estilos o colisiones cromáticas que afecten legibilidad. Se mitiga limitando la paleta a tonos curados por la guía de estilos.

---

## Rollback
* Deshacer cambio de tema con Ctrl+Z.

---

## Documentación que debe actualizarse
* `.specs/02-product-specifications/storefront.md`

---

## Estado
Ready
