# Integración con Experience Studio (06-studio-integration.md)

Este documento detalla la integración técnica del módulo Video Commerce con el CMS visual y constructor de Nezus.

---

## 1. Integración en Zustand Store
Se agrega un slice de estado de video en `features/studio/store/studio-store.ts`:

* **Estado**:
  * `studioVideos`: Lista de videos en edición.
  * `activeVideoId`: Identificador del video seleccionado en el canvas.
* **Acciones**:
  * `addStudioVideo(url)`: Agrega y procesa URL en borrador.
  * `linkProductToVideo(videoId, productId)`: Crea la asociación.
  * `reorderVideos(startIndex, endIndex)`: Reordena prioridad de lookbook.

---

## 2. Canal postMessage Seguro
* La previsualización de videos en el iframe del editor visual utiliza un canal `postMessage` securizado.
* El enrutador de previsualización valida que el origen del mensaje (`e.origin`) coincida estrictamente con la URL administrativa configurada, bloqueando ataques de suplantación de identidad en el editor.
