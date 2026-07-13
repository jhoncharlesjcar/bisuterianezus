# Ocultar Sección

## Objetivo
Permitir a la administradora desactivar temporalmente la visualización de una sección de la página sin necesidad de borrarla de forma definitiva, facilitando la alternancia rápida de contenidos promocionales estacionales.

---

## Problema que resuelve
Evita tener que eliminar y reconstruir desde cero un componente promocional (ej. el banner especial de Navidad) una vez finalizada la festividad, permitiendo apagar su visualización y encenderla al año siguiente en un solo clic.

---

## Valor para el negocio
Aumenta la velocidad y reactividad comercial de las campañas de Nezus. La administradora puede construir banners publicitarios con anticipación, mantenerlos apagados y encenderlos el día de lanzamiento en segundos.

---

## Usuario responsable
* Administradora.

---

## Actores involucrados
* Administradora, Sistema.

---

## Precondiciones
* La página activa en el editor del CMS debe contener al menos la sección que se desea ocultar.

---

## Flujo principal
1. En el sidebar izquierdo de secciones, la Administradora localiza el componente y visualiza un icono de "Ojo" (indicador de visibilidad).
2. El icono muestra el ojo abierto (indicador de visibilidad activa).
3. La Administradora clica sobre el icono de "Ojo" ➔ el ojo cambia a tachado y el texto de la capa se atenúa en color gris.
4. El lienzo de previsualización oculta de inmediato el componente correspondiente de la visualización de forma fluida.
5. El estado del editor pasa a borrador con cambios ("Dirty").
6. Al hacer clic en publicar, los cambios de visibilidad se consolidan en el storefront público.

---

## Flujos alternativos
* **Volver a Mostrar (Habilitar)**: Si la Administradora vuelve a clicar sobre el icono de ojo tachado ➔ el ojo vuelve a abrirse y la sección reaparece instantáneamente en el lienzo y storefront.

---

## Casos límite
* **Bloqueo en Cabecera y Pie de Página**: Los componentes `Header` y `Footer` no admiten ser ocultados bajo ninguna circunstancia para asegurar que los clientes siempre tengan acceso a los menús de navegación primarios y datos legales del e-commerce.

---

## Validaciones
* El sistema actualiza de forma interna el flag booleano de visibilidad del bloque (`active: true/false`).

---

## Restricciones
* Un componente oculto sigue existiendo en el borrador de configuración del CMS, pero se omite su inyección en el renderizado final del storefront.

---

## Permisos
* Restringido exclusivamente al Administrador.

---

## Estados posibles del Bloque
* **Visible (Active: true)**: El bloque se dibuja en el lienzo y storefront.
* **Oculto (Active: false)**: El bloque se omite en el renderizador, permaneciendo guardado como capa en el panel del editor.

---

## Reglas del negocio
* Ocultar una sección desactiva la descarga de sus imágenes o videos de fondo asociados en el storefront público del cliente final, optimizando el rendimiento de red al no descargar bytes invisibles.

---

## Mensajes para el usuario
* **Visibilidad Desactivada**: "Sección oculta en el storefront." (toast dorado).
* **Visibilidad Activada**: "Sección visible en el storefront." (toast dorado).

---

## Errores esperados
* Intentar ocultar cabeceras o pies de página (bloqueado por sistema).

---

## Acciones exitosas
* Remoción instantánea del bloque en el lienzo de diseño sin alterar la secuencia o configuración de los componentes vecinos.

---

## Acciones fallidas
* Fallo en la actualización del flag booleano en el borrador.

---

## Criterios de aceptación
* Clicar en el icono de ojo de la capa de sección debe ocultar o mostrar el componente en la previsualización del lienzo en menos de **32ms** de forma fluida.
* El sistema debe deshabilitar y bloquear la opción de ocultar para los componentes fijos `Header` y `Footer`.
* El storefront final no debe inyectar el código HTML ni descargar los activos multimedia de las secciones marcadas en estado oculto (`active: false`).

---

## Experiencia esperada
Una interacción sumamente simple y clara. El cambio del icono de ojo abierto a tachado y el atenuado en gris de la capa deben indicar de forma intuitiva a la administradora el estado del bloque, facilitando el control.

---

## Métricas de éxito
* Tiempo medio para apagar la visualización de una campaña promocional expirada: **Menos de 3 segundos**.

---

## Dependencias funcionales
* **Módulos Requeridos**: Inicializador de base del CMS, previsualizador iframe de Nezus Experience Studio.

---

## Riesgos
* Olvido de la administradora de reactivar secciones críticas de catálogo ocultas anteriormente, perjudicando las ventas. Se mitiga listándolas de forma clara en la barra lateral con indicadores de color atenuado.

---

## Futuras mejoras
* Integrar un temporizador de visibilidad automático para cada sección, permitiendo programar que un banner promocional se apague solo en una fecha y hora determinada sin intervención de la administradora (ej. desactivar banner de descuentos el lunes a las 00:00).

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
* **SEO**: Baja.
* **Conversión**: Alta.
* **Administración**: Alta.
