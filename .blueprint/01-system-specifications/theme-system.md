# Theme System

## Estado
Implementado / Operativo (El motor de inyección de variables CSS HSL en cabecera y el mapeo de presets de tema Luxury Black, Rose Gold y Minimal están completamente funcionales en el storefront y editor canvas).

---

## Objetivo
Centralizar y parametrizar los tokens del sistema de diseño (colores primarios, secundarios, fondos, bordes y fuentes tipográficas) para permitir la personalización visual de la tienda en tiempo real sin requerir reconstrucciones de código ni re-despliegues de infraestructura.

---

## Descripción General
El módulo Theme System gestiona el estilo de Nezus. Trabaja vinculando los tokens visuales de la base de datos con variables de CSS Custom Properties inyectadas dinámicamente en el encabezado (`<head>`) del documento. Estas variables son consumidas por Tailwind CSS v4 para aplicar los colores OKLCH/HSL en todo el sitio, garantizando consistencia visual tanto en el editor de Experience Studio como en la carga estática pública de los clientes.

---

## Usuarios
* **Administrador**: Selecciona presets de tema, altera colores de texto y fondos, y redefine espaciados globales del CMS.
* **Cliente**: Visualiza la tienda pintada con el tema corporativo activo de forma coherente e instantánea.
* **Sistema (Next.js)**: Genera el bloque de estilos en tiempo de compilación del servidor e inyecta los tokens en la página.

---

## Casos de Uso
* **Aplicar Preset de Tema**: Seleccionar combinaciones de diseño (ej. Luxury Black, Rose Gold, Minimal) desde el CMS.
* **Personalizar Token de Color**: Ajustar el tono de color primario o secundario numéricamente.
* **Inyectar Estilos dinámicos**: Escribir las variables CSS de forma síncrona en el encabezado para evitar saltos visuales durante la carga de página.
* **Alternar Modo Claro/Oscuro**: Cambiar las clases de tema del navegador mediante `next-themes`.

---

## Flujo Funcional
1. Al procesar una página del storefront, Next.js recupera el JSON de configuración en `getPublishedConfig()`.
2. Se extrae el bloque de datos de tema (`config.theme`) y se pasa a la función de servidor `generateCSSVariables(theme)`.
3. Esta función compone una cadena de texto plana estructurando las variables CSS Custom Properties correspondientes (ej. `--background: 0 0% 100%;`, `--primary: 24 20% 50%;`).
4. El servidor inserta un tag `<style id="nezus-theme-tokens">` con esta cadena de texto directamente dentro del `<head>` del HTML antes de enviarlo al cliente.
5. El navegador descarga el HTML e interpreta las variables CSS de inmediato.
6. Al cargarse los estilos de Tailwind CSS, estos consumen las variables dinámicas de forma local (ej. `bg-[var(--background)]`).
7. Si el administrador modifica el tema en el editor, el iframe recibe el evento `NEZUS_STUDIO_UPDATE` y reemplaza el contenido del tag de estilos con el nuevo JSON de configuración recibido de manera instantánea.

---

## Componentes
* **`ThemeProvider`** ([components/theme-provider.tsx](file:///c:/Users/Usuario/Desktop/nezus-website-main/components/theme-provider.tsx)): Envoltura que integra la librería `next-themes` para gestionar clases oscuras e interactuar con preferencias del sistema del cliente.
* **`generateCSSVariables`**: Función helper que procesa el JSON de tema y lo transforma en variables CSS Custom Properties legibles por el navegador.

---

## Hooks
* **`useTheme`** (de `next-themes`): Hook utilizado para alternar y consultar el modo claro u oscuro activo en la interfaz del cliente.

---

## Providers
* **`ThemeProvider`**: Inyecta soporte de modo noche.
* **`StudioPreviewProvider`**: Monitoriza el postMessage del editor para inyectar nuevos tokens CSS en tiempo real sin recargar el iframe.

---

## Contextos
No aplica.

---

## Flujo de Datos
```
[JSON de tema en studio_config]
               ↓ (Server)
[generateCSSVariables() mapea tokens a variables CSS]
               ↓
[Inyecta tag <style> en el head del HTML]
               ↓ (Client - Interpretación instantánea)
[Tailwind CSS v4 consume las variables de color]
               ↓ (Edición en editor del CMS)
[postMessage envía nuevos tokens al iframe] ➔ [Actualiza tag <style> en tiempo real]
```

---

## Base de Datos
* **`studio_themes`**: Tabla que almacena los presets preconfigurados con sus valores HSL y fuentes.
* **`studio_config`**: Almacena el bloque `theme` del diseño de interfaz publicado.

---

## Endpoints
Este módulo no posee API endpoints dedicados. Los tokens de estilo se inyectan en tiempo de compilación de la página estática o se procesan mediante llamadas client-side en el editor.

---

## Dependencias
* **Módulos de los que depende**: `next-themes`, variables del sistema de Tailwind CSS v4.
* **Módulos que dependen de él**: Todos los componentes del storefront (Header, Footer, ProductCard, etc.), que dependen de las variables CSS de color para pintarse.

---

## UX
* **Consistencia**: Al inyectarse las variables directamente en el HTML de servidor, se elimina por completo el efecto de parpadeo de estilos no aplicados (Flash of Unstyled Content - FOUC) en el navegador del cliente.
* **Animaciones**: Los cambios de luz/oscuridad en el storefront utilizan transiciones CSS de opacidad de `150ms` para suavizar el cambio de contraste.

---

## Accesibilidad
* **Contraste**: Los presets (Rose Gold, Luxury Black, Minimal) están calibrados para cumplir con las pautas WCAG de contraste de colores para lectura de textos, aunque las personalizaciones manuales libres de color por parte del administrador no se validan automáticamente contra reglas de contraste accesibles en el panel del CMS.

---

## SEO
* **Impacto**: Reducir el Cumulative Layout Shift (CLS) a 0.0 mediante inyección síncrona de estilos en cabecera influye de forma positiva en las puntuaciones de rendimiento y posicionamiento SEO de Google.

---

## Rendimiento
* **Optimización**: Consumo de memoria e hilo de renderizado prácticamente nulo debido a que la inyección de variables CSS es resuelta de forma nativa por el motor de estilos del navegador sin lógica de JS en el cliente para el cálculo de colores.

---

## Seguridad
* **Sanitización**: Las variables numéricas de color HSL son validadas sintácticamente antes de inyectarse en el tag `<style>`, previniendo inyecciones de código CSS malicioso (CSS Injection) que pudieran alterar la visualización o capturar datos.

---

## Limitaciones actuales
* El administrador no puede importar fuentes tipográficas personalizadas de Google Fonts desde la interfaz (limitado a fuentes precargadas localmente en el repositorio como NovareseStd).

---

## Riesgos
* Parpadeos visuales de texto si la fuente tipográfica local tarda en cargarse y el navegador aplica una fuente sans-serif genérica de fallback durante los primeros milisegundos de renderizado.

---

## Oportunidades de mejora
* Implementar un validador de contraste de accesibilidad en tiempo real en los controles de color del CMS, advirtiendo al administrador si el color seleccionado compromete la lectura del sitio.

---

## Archivos relacionados
* `app/layout.tsx`
* `components/theme-provider.tsx`
* `features/studio/components/shell/studio-preview-provider.tsx`

---

## Dependencias técnicas
* `next-themes` (control de clases de luz/noche)
* Tailwind CSS v4 (motor de clases de estilo)

---

## Resumen Ejecutivo
El sistema de temas de Nezus provee un mecanismo de inyección de estilos síncrono e interactivo de alto rendimiento que elimina parpadeos visuales (FOUC) y permite alterar la apariencia de la tienda en tiempo real. Basado en variables CSS y Tailwind v4, cuenta con una arquitectura idónea para escalabilidad visual, requiriendo únicamente la adición de validadores de contraste accesibles en el CMS para alcanzar calidad Enterprise.
