# Editar Layout

## Objetivo
Permitir a la administradora ajustar los parámetros estructurales globales de la tienda (anchos máximos de contenedores, márgenes laterales de página, espaciados entre secciones y visibilidad de rejillas divisorias) de forma enteramente visual.

---

## Problema que resuelve
Evita que la administradora deba recurrir a programadores para cambiar los márgenes generales de las vistas, ensanchar el catálogo de productos o ajustar la alineación estructural de la tienda en pantallas de gran tamaño.

---

## Valor para el negocio
Permite refinar y calibrar de forma continua la ergonomía y comodidad visual de la interfaz. Un layout bien proporcionado facilita la lectura de información comercial de las joyas y mejora la interacción táctil en celulares, impulsando la conversión.

---

## Usuario responsable
* Administradora.

---

## Actores involucrados
* Administradora, Sistema.

---

## Precondiciones
* La Administradora debe tener abierta la sección "Layout & Estructura" en Nezus Experience Studio.

---

## Flujo principal
1. La Administradora selecciona la pestaña "Layout & Estructura" en el panel del Studio.
2. Se despliegan deslizadores y selectores de control:
   * **Ancho de Contenedor**: Selector para definir anchos de grilla (Compacto, Estándar, Extendido).
   * **Márgenes Laterales**: Ajuste en píxeles del espaciado interior mínimo de los bordes de la pantalla.
   * **Espaciado de Grilla (Gaps)**: Distancia física de separación entre las tarjetas de producto en el catálogo.
3. La Administradora selecciona "Ancho Extendido" para la grilla de la tienda.
4. El lienzo de previsualización procesa la inyección del token del layout y ensancha la cuadrícula del catálogo de joyas en tiempo real de forma fluida.
5. Clica en "Guardar Cambios".
6. El borrador del CMS se actualiza y se marca como modificado ("Dirty").

---

## Flujos alternativos
* **Restaurar Valores por Defecto**: La Administradora clica en "Restablecer Layout" ➔ el sistema devuelve los márgenes y anchos de contenedores a los valores por defecto del manual de marca de Nezus.

---

## Casos límite
* Reducir los márgenes laterales a `0px` en pantallas móviles: el sistema debe forzar de forma obligatoria un margen lateral mínimo de `8px` para evitar que los textos y fotos de joyas colisionen físicamente con los bordes curvos de las pantallas físicas de los celulares.

---

## Validaciones
* El espaciado de grilla (Gaps) se limita a un rango numérico de entre `8px` y `40px` para evitar desproporciones estéticas.

---

## Restricciones
* No se admite la inserción de clases Tailwind CSS o reglas CSS en los campos de edición.

---

## Permisos
* Restringido exclusivamente al Administrador.

---

## Estados posibles
* Cambios estructurales cargados en el borrador de edición activo.

---

## Reglas del negocio
* Los anchos y márgenes de contenedor estructurales deben aplicarse de forma global a todas las grillas de catálogo de la tienda para garantizar consistencia visual en el recorrido de compra del cliente.

---

## Mensajes para el usuario
* **Éxito**: "Cambios de estructura guardados." (toast dorado).
* **Restricción**: "Margen mínimo de seguridad móvil aplicado de forma automática." (alerta informativa).

---

## Errores esperados
* Problemas de desbordes laterales si se inyectan anchos no compatibles con viewports antiguos.

---

## Acciones exitosas
* Ensanchamiento o reducción atómica inmediata de las grillas en el lienzo de previsualización sin saltos de Cumulative Layout Shift.

---

## Acciones fallidas
* Bloqueo de los deslizadores e indicador visual.

---

## Criterios de aceptación
* Cambiar las dimensiones en los controles del panel debe inyectar las variables estructurales en la previsualización del lienzo en menos de **32ms** de forma fluida.
* El sistema debe forzar de forma automática e inalterable el margen mínimo lateral de `8px` en la visualización del simulador móvil.
* Modificar cualquier cota del layout debe marcar el borrador actual en estado de edición pendiente ("Dirty").

---

## Experiencia esperada
Una respuesta interactiva fluida. La administradora debe poder arrastrar el deslizador de anchos y observar cómo la cuadrícula de joyas se expande o contrae en el acto con total suavidad, facilitando la composición estética de la tienda.

---

## Métricas de éxito
* Tiempo medio para ajustar las proporciones visuales de la grilla de catálogo: **Menos de 20 segundos**.

---

## Dependencias funcionales
* **Módulos Requeridos**: Sistema de Temas y Estilos (para coordinar tokens CSS de distribución), previsualizador iframe de Nezus Experience Studio.

---

## Riesgos
* Malas proporciones estructurales aplicadas por la administradora que arruinen la coherencia visual de la tienda. Se mitiga limitando los deslizadores a rangos pre-aprobados de diseño.

---

## Futuras mejoras
* Integrar un visualizador de líneas de grilla (rejilla constructiva) superpuesta sobre la previsualización para guiar a la administradora en la perfecta alineación de banners y bloques.

---

## Prioridad
Alta.

---

## Complejidad
S.

---

## Impacto
* **Negocio**: Media.
* **UX**: Alta.
* **SEO**: Baja.
* **Conversión**: Alta.
* **Administración**: Alta.
