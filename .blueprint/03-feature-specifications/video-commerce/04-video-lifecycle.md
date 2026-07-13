# Ciclo de Vida del Video (04-video-lifecycle.md)

Este documento describe la secuencia técnica que atraviesa un recurso de video desde su ingesta hasta su desactivación o archivo en la base de datos de **Nezus Bisutería**.

---

## Fases del Ciclo de Vida

### 1. Ingesta y Registro
* La administradora introduce la URL de TikTok en el CMS. El backend valida la estructura de la URL y extrae el identificador del video.

### 2. Procesamiento y Caché
* El servidor de Nezus consulta las APIs autorizadas para extraer la miniatura y generar las cabeceras de metadatos del video. Se almacena el registro en la tabla `videos` con su título, descripción y metadatos asociados.

### 3. Publicación e Vinculación
* Se asocian las llaves primarias de las joyas en la tabla relacional intermedia `video_products`. El video pasa a estado `published` y se inyecta de forma inmediata en las grillas del storefront público.

### 4. Desactivación o Archivo
* Si una colección se agota por completo, el trigger relacional del stock actualiza el estado de las vinculaciones. La administradora puede cambiar el estado a `draft` o `archived` para ocultarlo del sitio sin perder los datos históricos.
