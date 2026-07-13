# Editar Sección

## Objetivo
Permitir a la administradora personalizar los parámetros visuales, márgenes y contenidos de una sección específica agregada a la página de forma enteramente visual.

---

## Problema que resuelve
Elimina la necesidad de codificar estilos en línea o alterar hojas de estilos del servidor para cambiar la foto de fondo, textos descriptivos, enlace de un botón o margen de separación de una sección en la tienda.

---

## Valor para el negocio
Permite refinar de forma continua la estética y el mensaje comercial de la web. La administradora puede cambiar copys promocionales, alterar colores de fondo para fechas de descuento o regular espaciados visuales para mejorar la legibilidad y el embudo de conversión en clics.

---

## Usuario responsable
* Administradora.

---

## Actores involucrados
* Administradora, Sistema.

---

## Precondiciones
* La página activa en el editor del Experience Studio debe contener al menos una sección agregada.

---

## Flujo principal
1. En el sidebar de capas de secciones, la Administradora hace clic sobre el componente que desea editar (ej. "Section Lookbook").
2. El panel lateral izquierdo cambia para mostrar los controles editables exclusivos del componente seleccionado:
   * **Sección Texto**: Casilleros de texto para Título y Subtítulo.
   * **Sección Márgenes**: Deslizadores numéricos para "Padding Superior" y "Padding Inferior".
   * **Sección Fondo**: Selector de Color de Fondo (Claro, Oscuro, Neutro) o Carga de Imagen.
   * **Sección Botón**: Casilleros para texto y ruta del botón de acción (CTA).
3. La Administradora arrastra el deslizador de padding superior de `40px` a `80px`.
4. El lienzo de previsualización refleja el cambio de espaciado en tiempo real en la sección correspondiente de forma fluida.
5. La Administradora edita el título principal de la sección.
6. Clica en "Guardar Cambios" para consolidar los cambios en el borrador de trabajo.

---

## Flujos alternativos
* **Deshacer Ediciones**: Si la Administradora no está satisfecha con los cambios de espaciados o textos, clica en el botón "Deshacer" en la barra superior superior para restaurar la configuración inmediata anterior.

---

## Casos límite
* Si la Administradora borra por completo el texto de un botón de acción (CTA), el sistema debe ocultar de forma automática el botón en la previsualización y storefront final para evitar renderizar botones vacíos.

---

## Validaciones
* Las dimensiones de los espaciados (paddings) deben estar limitadas a valores lógicos en píxeles (mínimo `0px`, máximo `160px`) para impedir que la administradora introduzca márgenes deformes que arruinen el diseño del sitio.

---

## Restricciones
* No se admite el ingreso de clases de estilos de código (ej. escribir clases CSS o código en los inputs) para garantizar la inmunidad ante inyecciones de código.

---

## Permisos
* Restringido exclusivamente al Administrador.

---

## Estados posibles
* Modificaciones cargadas en el borrador activo ("Dirty").

---

## Reglas del negocio
* Alterar los parámetros de una sección en una página no modifica los parámetros de la misma sección agregada en páginas diferentes (aislamiento modular de componentes).

---

## Mensajes para el usuario
* **Advertencia**: "Límite de márgenes alcanzado." (al alcanzar límites de deslizador).
* **Éxito**: "Borrador de cambios guardado." (toast dorado).

---

## Errores esperados
* Intentos de cargar enlaces rotos en los campos de redirección de botones.

---

## Acciones exitosas
* Actualización inmediata en tiempo de tipeo de textos y márgenes en la previsualización interactiva del iframe.

---

## Acciones fallidas
* Bloqueo de campos con alerta de validación activa.

---

## Criterios de aceptación
* El arrastre del deslizador de paddings debe inyectar de forma inmediata el valor HSL de espaciado correspondiente en la previsualización en menos de **32ms**.
* Borrar el campo del enlace del botón CTA debe deshabilitar e impedir la visualización del botón en la previsualización de forma automatizada.
* La interfaz debe marcar el estado general del editor como "Borrador con cambios pendientes" al modificar cualquier parámetro.

---

## Experiencia esperada
Una interacción táctil y fluida. Los deslizadores de márgenes y selectores de color deben responder con agilidad, y la inyección en caliente de los textos en la previsualización del lienzo debe ocurrir de forma inmediata sin parpadeos de recarga del iframe.

---

## Métricas de éxito
* Tiempo medio para personalizar y ajustar los espaciados y textos de un bloque: **Menos de 30 segundos**.

---

## Dependencias funcionales
* **Módulos Requeridos**: Sistema de Temas y Estilos (para heredar variables de color HSL), previsualizador iframe del CMS.

---

## Riesgos
* Malas elecciones estéticas de espaciado por parte de la administradora que perjudiquen la legibilidad de la joya. Se mitiga limitando los rangos del deslizador a cotas pre-aprobadas de diseño de lujo.

---

## Futuras mejoras
* Incorporar sugerencias automáticas de textos y títulos de moda sugeridos por un asistente de redacción comercial dentro de los mismos inputs de texto.

---

## Prioridad
Alta.

---

## Complejidad
S.

---

## Impacto
* **Negocio**: Alta.
* **UX**: Alta.
* **SEO**: Media.
* **Conversión**: Alta.
* **Administración**: Alta.
