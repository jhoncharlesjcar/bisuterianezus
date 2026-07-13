# Feature: Crear Página en Experience Studio

---

## Objetivo
Implementar la funcionalidad que permite a la administradora crear una nueva página en el CMS visual (Experience Studio) con un título, slug e inyección de tema HSL por defecto.

---

## Contexto
Permite expandir el catálogo o storefront de Nezus con páginas promocionales (campañas stacionales, colecciones especiales) de manera autónoma y visual.

---

## Referencias
* Product Specification: [experience-studio.md](file:///c:/Users/Usuario/Desktop/nezus-website-main/.specs/02-product-specifications/experience-studio.md)
* Feature Specification: [crear-pagina.md](file:///c:/Users/Usuario/Desktop/nezus-website-main/.specs/03-feature-specifications/experience-studio/crear-pagina.md)
* Technical Design: [experience-studio.md](file:///c:/Users/Usuario/Desktop/nezus-website-main/.specs/05-technical-design/features/experience-studio.md)
* Implementation Plan: [00-master-roadmap.md](file:///c:/Users/Usuario/Desktop/nezus-website-main/.specs/06-implementation-plan/00-master-roadmap.md)

---

## Alcance
* **Permitido**: Crear páginas del CMS con título único, slug autogenerado (url-friendly) y selección del tema base HSL.
* **Fuera de Alcance**: Publicar en vivo de forma inmediata sin revisión (pasa por programador).

---

## Dependencias
* Zustand CMS Store (`F3`)

---

## Archivos involucrados
* `[NUEVO]` `app/api/admin/pages/route.ts` (API endpoint para insertar páginas)
* `[MODIFICADO]` `features/admin/pages-editor.tsx` (Componente de formulario de creación)

---

## Flujo esperado
1. El Administrador clica "Crear Página" en el panel.
2. Escribe el título ➔ se calcula dinámicamente el slug.
3. Clica "Guardar" ➔ se inserta la página en base de datos.
4. El iframe del canvas se recarga con la nueva ruta vacía.

---

## Casos exitosos
* Creación de página con título "Colección Otoño" y slug "coleccion-otono".

---

## Casos de error
* Título duplicado ➔ alerta indicando que ya existe.
* Caracteres inválidos en slug ➔ sanitización automática en frontend.

---

## Estados
* **Loading**: Deshabilitar botón de guardado y mostrar spinner discreto.
* **Success**: Toast beige indicando "Página creada con éxito".
* **Error**: Alerta roja de borde fino con el motivo.

---

## Validaciones
* Título obligatorio (entre 3 y 50 caracteres).
* Slug obligatorio con regex: `/^[a-z0-9-]+$/`.

---

## Reglas de negocio
* Cumplir con el Manifiesto del Producto: Autonomía absoluta del CMS sin dependencias de código.

---

## Requisitos UX
* Formulario beige de alto contraste, tipografía Outfit, transiciones suaves de opacidad de 150ms.

---

## Requisitos técnicos
* Inserción relacional en Supabase con política RLS verificada para rol 'admin'.

---

## Seguridad
* Origin Lock de `postMessage` activado en el Host.

---

## Performance
* Carga diferida de scripts complejos del editor.

---

## Criterios de aceptación
* [ ] El formulario valida el slug en tiempo de escritura.
* [ ] La llamada de API retorna status 201 en creación exitosa.
* [ ] Se registra la acción en la bitácora de auditoría.

---

## Casos de prueba
* *TC-CP-01*: Validar que escribir "Día de la Madre" genere "dia-de-la-madre" en minúsculas y sin acentos.

---

## Riesgos
* Colisiones de slugs existentes en la CDN perimetral. Se mitiga validando unicidad en base de datos.

---

## Rollback
* Desactivar el API handler o revertir la migración SQL de inserción.

---

## Documentación que debe actualizarse
* `.specs/02-product-specifications/experience-studio.md`

---

## Estado
Ready
