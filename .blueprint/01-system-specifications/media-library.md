# Media Library

> **Estado 2026-09-23**: el módulo "Medios" se retiró de la barra del Experience Studio porque solo mostraba "Próximamente". La tabla `studio_media` se conserva. Las imágenes se suben desde el modal de productos (Cloudinary) y se referencian por URL en Hero y Promociones.

## Estado
No implementado / Solo Base de Datos (La tabla relacional `studio_media` y sus respectivas políticas de seguridad RLS están declaradas en el esquema SQL; sin embargo, el módulo carece de componentes React, Server Actions o integraciones en la interfaz visual del Experience Studio).

---

## Objetivo
Servir como un gestor de activos digitales unificado (imágenes de producto, videos de campaña, tipografías corporativas, vectores de interfaz), centralizando las cargas hacia servidores de almacenamiento y facilitando la reutilización de elementos multimedia en los banners del CMS.

---

## Descripción General
En su diseño de base de datos, Media Library está pensada para registrar y catalogar los archivos multimedia utilizados en el storefront. Permite asociar a cada archivo un tipo (imagen, video, svg, fuente tipográfica) y capturar sus dimensiones, tamaño y autor de carga. Su inactividad en la capa de aplicación de Next.js obliga a los administradores a copiar y pegar manualmente las URLs absolutas de Cloudinary en los campos de texto del editor para inyectar imágenes o videos.

---

## Usuarios
* **Administrador**: (Previsto) Sube, inspecciona y elimina archivos multimedia del catálogo digital.
* **Sistema (Supabase RLS)**: Restringe el registro e inserción de nuevos activos de medios a cuentas con rol de administrador verificado.

---

## Casos de Uso
* **Registrar Activo Multimedia (BD)**: Insertar registros detallando el nombre del archivo, URL, tipo y peso en la base de datos (operativo solo por SQL directo).
* **Eliminar Activo (BD)**: Borrar registros de medios del catálogo relacional.
* **Filtrar por Tipo de Activo (BD)**: Buscar registros en base a su tipo de archivo (`image`, `video`, `svg`, `font`).

---

## Flujo Funcional
1. Este módulo no dispone de flujo funcional en la interfaz de la aplicación actual.
2. El flujo latente a nivel de base de datos contempla:
   * El Administrador sube una imagen a un almacenamiento en la nube (ej. Cloudinary o Supabase Storage).
   * La aplicación ejecuta un insert en la tabla `studio_media` registrando la URL del archivo, el nombre, el peso en bytes, las dimensiones y el ID del cargador (`uploaded_by`).
   * El editor visual permite al administrador abrir esta lista de medios y seleccionar el archivo en un clic para inyectar su URL en los banners del Hero o diapositivas.

---

## Componentes
Este módulo no dispone de componentes visuales en la aplicación.

---

## Hooks
Este módulo no posee hooks específicos.

---

## Providers
No aplica.

---

## Contextos
No aplica.

---

## Flujo de Datos
Este módulo no tiene flujos de datos activos en la interfaz de la aplicación de Next.js.

---

## Base de Datos
* **`studio_media`** ([supabase/studio_schema.sql](file:///c:/Users/Usuario/Desktop/nezus-website-main/supabase/studio_schema.sql#L59)): Tabla origen:
  * `id`: UUID (Llave primaria).
  * `name`: VARCHAR.
  * `url`: TEXT (Enlace absoluto de almacenamiento).
  * `type`: VARCHAR DEFAULT 'image' (Valores restringidos: `'image'`, `'video'`, `'svg'`, `'font'`).
  * `size`: INTEGER (Peso del archivo en bytes).
  * `width` / `height`: INTEGER (Dimensiones físicas del activo).
  * `uploaded_by`: UUID (Referencia a `auth.users(id)`).
  * `created_at`: TIMESTAMP.
* **Índices**:
  * `idx_studio_media_type` indexa el tipo de archivo para búsquedas de filtrado rápidas.
  * `idx_studio_media_uploaded_by` indexa por el autor de carga.

---

## Endpoints
Este módulo no dispone de Route Handlers dedicados en la API del servidor.

---

## Dependencias
* **Módulos de los que depende**: `supabase/` (definición de esquema relacional).
* **Módulos que dependen de él**: Ninguno en la capa de aplicación actual.

---

## UX
No aplica (sin interfaz gráfica).

---

## Accesibilidad
No aplica.

---

## SEO
No aplica.

---

## Rendimiento
No aplica.

---

## Seguridad
* **Políticas RLS**: El esquema SQL declara la política de seguridad `"Admins can manage studio media"`. Restringe la ejecución de INSERT, UPDATE y DELETE de forma exclusiva a usuarios que tengan verificado el rol `admin` en la tabla `admin_roles`. Las lecturas (SELECT) están abiertas a todos los administradores.

---

## Limitaciones actuales
* Inexistencia de interfaz web o API para subir archivos.
* El administrador debe depender de herramientas de terceros para subir imágenes y copiar manualmente las URLs resultantes en campos de texto en el Experience Studio.

---

## Riesgos
* Fugas de almacenamiento si los administradores borran registros de la tabla `studio_media` pero los archivos físicos persisten huérfanos en la CDN externa.

---

## Oportunidades de mejora
* Diseñar e implementar un panel interactivo de Biblioteca de Medios (Media Gallery) en el Experience Studio, integrando el widget oficial de subida de imágenes de Cloudinary para automatizar el registro en `studio_media`.

---

## Archivos relacionados
* `supabase/studio_schema.sql`

---

## Dependencias técnicas
* Ninguna activa en la capa de frontend.

---

## Resumen Ejecutivo
El módulo Media Library de Nezus representa una característica latente y no implementada en la aplicación actual. Aunque posee su estructura relacional y políticas de seguridad RLS correctas a nivel de base de datos Postgres, la ausencia de componentes en la interfaz de Next.js obliga a la carga y copiado manual de URLs de imágenes externas. Desarrollar la galería de medios visual integrada en el CMS es la mayor oportunidad técnica para simplificar la gestión de contenidos.
