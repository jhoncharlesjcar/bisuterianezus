# Hooks Personalizados y Contextos (03-hooks-and-context.md)

Este documento describe la lógica de control del estado y ciclo de interacción del video encapsulado en hooks y contextos de React.

---

## 1. Hooks del Módulo

### `useVideoPlayer(videoId: string)`
* **Responsabilidad**: Controla el ciclo de interacción táctil del reproductor de video.
* **Retorna**:
  * `isPlaying`: Estado booleano de reproducción.
  * `togglePlay()`: Función para pausar o reproducir.
  * `isMuted`: Estado de silencio.
  * `toggleMute()`: Control de audio.

### `useTikTokLoader(tiktokId: string)`
* **Responsabilidad**: Orquesta el precargado y cacheado de la miniatura WebP y del script SDK en diferido para evitar bloqueos del hilo principal del navegador.

---

## 2. Contexto Global de Reproducción (`VideoPlaybackContext`)
* Contexto global opcional para silenciar de forma simultánea todos los videos en pantalla si el cliente decide reproducir uno en particular con audio.
