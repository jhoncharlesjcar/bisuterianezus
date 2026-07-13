# Video Commerce

## Estado
Parcial / Integrado (No existe un canal de compras interactivo interactivo sobre video o live-stream; el soporte de video comercial se limita a la integración y bucles continuos de videos MP4 cinematográficos cargados desde Cloudinary en las diapositivas del carrusel Hero).

---

## Objetivo
Enriquecer la narrativa visual y el impacto emocional de las campañas de Nezus a través del formato de video de alta costura, emulando la estética de grandes revistas impresas de lujo y marcas de alta joyería en el storefront principal.

---

## Descripción General
El soporte de video se aloja dentro del banner promocional principal (`Hero`) en la página de inicio. El CMS permite configurar diapositivas (slides) cargando tanto imágenes estáticas de campaña como videos cinematográficos en formato MP4 almacenados en Cloudinary. El reproductor del storefront los expone de forma automática como bucles continuos de reproducción automática sin audio, aplicando filtros de opacidad regulados para garantizar la legibilidad del texto de título superpuesto.

---

## Usuarios
* **Cliente**: Explora la página principal y experimenta el ambiente dinámico que generan los bucles de video de fondo.
* **Administrador**: Carga el enlace del video, configura el brillo de fondo (opacidad) y define los textos y enlaces del botón CTA que se superpone al reproductor.
* **Sistema (Hero Component)**: Detecta si la URL del slide es un video y monta la etiqueta HTML5 correspondiente aplicando los parámetros de autoreproducción.

---

## Casos de Uso
* **Cargar Video en Diapositiva**: Configurar una URL de video en la lista de diapositivas del Hero en Experience Studio.
* **Reproducir Video de Fondo en Bucle**: Visualizar la autoreproducción continua del video sin controles de audio en el storefront.
* **Ajustar Brillo de Superposición (Overlay)**: Modificar el contraste del overlay negro que cubre el video para facilitar el contraste tipográfico del título.

---

## Flujo Funcional
1. Al cargar la página principal de la tienda, Next.js lee la configuración de diapositivas de la tabla `studio_config`.
2. Se procesa la lista de slides y se renderiza el componente `Hero` ([features/brand/hero.tsx](file:///c:/Users/Usuario/Desktop/nezus-website-main/features/brand/hero.tsx)).
3. Para cada slide, el componente evalúa la cadena del campo `image`:
   * Si la cadena finaliza en `.mp4` o contiene la carpeta de videos de Cloudinary (`/video/upload/`) ➔ se renderiza la etiqueta HTML5 `<video>` en lugar del tag `<img>`.
4. El navegador descarga el video e inicia la reproducción automática silenciosa (`autoPlay loop muted playsInline`).
5. Se aplica la clase de opacidad configurada sobre el contenedor superpuesto `.overlay` para mejorar el contraste de los textos.
6. El Cliente visualiza la secuencia de diapositivas que mezcla videos y fotos de forma fluida.

---

## Componentes
* **`Hero`** ([features/brand/hero.tsx](file:///c:/Users/Usuario/Desktop/nezus-website-main/features/brand/hero.tsx)): Slider interactivo principal que procesa la lógica de reproducción y etiquetas del video de fondo.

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
```
[ studio_config expone URLs de videos mp4 ]
                   ↓ (Server)
[Hero componente evalúa extensiones en las diapositivas]
                   ↓
[Renderiza etiqueta HTML5 <video> con autoPlay, loop, muted]
                   ↓ (Client)
[Navegador carga en bucle continuo el stream de video de Cloudinary]
```

---

## Base de Datos
* **`studio_config`**: Almacena en el objeto `hero.slides` las URLs y metadatos de los videos del slider principal.

---

## Endpoints
Este módulo no dispone de API Route Handlers. Las URLs de video se obtienen directamente en el prerenderizado del componente.

---

## Dependencias
* **Módulos de los que depende**: `lib/supabase/client` (para recuperar la configuración de diapositivas).
* **Módulos que dependen de él**: `RootLayout` / `app/page.tsx` (que aloja el slider Hero).

---

## UX
* **Visuales**: Videos recortados de forma responsiva con ajuste CSS `object-cover` para llenar por completo la cabecera en cualquier tamaño de pantalla. Opacidad oscura superpuesta que suaviza la luz del video para proteger el contraste de los textos en color blanco de la tipografía.
* **Audio**: Silenciado por completo de manera forzada (`muted`) para no violar las políticas de seguridad de reproducción automática del navegador y evitar ruidos invasivos para el usuario.

---

## Accesibilidad
* **Estado actual**: Deficiente. Las etiquetas de video carecen de descripciones alternativas mediante el atributo `aria-label` o textos transcriptivos ocultos para describir el contenido visual de la campaña cinematográfica.

---

## SEO
* **Impacto**: Neutro. Los videos se inyectan para enriquecimiento visual del storefront. No aportan rastreo directo de indexación al no contar con marcado estructurado de tipo `VideoObject`.

---

## Rendimiento
* **Optimización**: Los videos de campaña se alojan en la CDN de Cloudinary y aplican optimización automática de peso y codificación mediante parámetros de URL (`f_auto,q_auto`). Esto previene que la descarga del archivo de video consuma el ancho de banda del cliente o retrase la carga interactiva de la página.

---

## Seguridad
* Las etiquetas `<video>` restringen la reproducción de scripts externos configurando parámetros estrictos de Same-Origin y cargando las fuentes únicamente de la CDN oficial de Cloudinary.

---

## Limitaciones actuales
* No posee herramientas de interacción interactiva (ej. "Shoppable Video" que permita hacer clic en un collar que aparece en el video para agregarlo de forma directa a la bolsa sin salir del reproductor).
* No cuenta con un reproductor flotante en miniatura tipo Picture-in-Picture.

---

## Riesgos
* Cargar videos con pesos excesivos (sin optimizar en Cloudinary) puede comprometer la velocidad LCP (Largest Contentful Paint) del storefront.

---

## Oportunidades de mejora
* Agregar soporte para marcado estructurado Schema.org de tipo `VideoObject` para enriquecer la indexación en Google.
* Diseñar un reproductor modal interactivo que permita listar las joyas que aparecen en escena dentro del video (Shoppable Video).

---

## Archivos relacionados
* `features/brand/hero.tsx`
* `features/studio/lib/config-defaults.ts`

---

## Dependencias técnicas
* CDN de Cloudinary (distribución de video optimizada)

---

## Resumen Ejecutivo
El soporte de video de Nezus proporciona una landing page atractiva y sofisticada a través de bucles cinematográficos autoejecutables alojados de forma óptima en Cloudinary. Su integración con los controles de opacidad del CMS garantiza legibilidad en títulos. Implementar descripciones accesibles e incorporar interacciones tipo "Shoppable Video" representan las principales oportunidades para transformar el bucle pasivo actual en un canal de conversión interactiva.
