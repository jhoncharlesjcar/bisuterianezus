# Reordenar Secciones

## Objetivo
Permitir a la administradora alterar el orden de prioridad y secuencia de los bloques de contenido (secciones) de la página mediante controles visuales sencillos en el panel de control, reflejándose de forma instantánea en el lienzo del editor.

---

## Problema que resuelve
Evita tener que reconstruir y re-escribir códigos de maquetación HTML cuando se decide cambiar la disposición visual de una landing page (ej. si se desea subir la vitrina de productos destacados al inicio de la página y desplazar los testimonios hacia el pie de página).

---

## Valor para el negocio
Permite optimizar de forma continua las tasas de conversión (A/B testing visual rápido). Si se detecta que los clientes abandonan la web sin hacer scroll, la administradora puede subir el carrusel de joyas destacadas inmediatamente debajo del Hero de forma instantánea para forzar visualizaciones.

---

## Usuario responsable
* Administradora.

---

## Actores involucrados
* Administradora, Sistema.

---

## Precondiciones
* La página activa en el editor de Experience Studio debe contener al menos 2 secciones de contenido.

---

## Flujo principal
1. En el sidebar izquierdo del CMS, la Administradora visualiza la lista jerárquica vertical de secciones de la página.
2. Cada bloque de la lista incorpora controles interactivos de flechas hacia arriba (`▲`) y hacia abajo (`▼`), junto con un tirador de arrastre (drag handle).
3. La Administradora pulsa la flecha "Subir" (`▲`) del componente "Featured Products" que está en la posición 3.
4. El sistema desplaza el componente a la posición 2 de la lista del panel lateral de inmediato.
5. El lienzo de previsualización procesa la reordenación de slots y repinta el componente en su nueva ubicación en tiempo real sin recargar el iframe.
6. El estado del editor se marca como borrador con cambios ("Dirty").

---

## Flujos alternativos
* **Reordenar por Arrastre (Drag and Drop)**: La Administradora mantiene pulsado el clic del mouse sobre el tirador de arrastre de una sección, la desplaza verticalmente a lo largo de la lista y la suelta en la posición deseada ➔ el sistema aplica la reordenación atómica correspondiente.

---

## Casos límite
* **Bloqueo de Header y Footer**: Las secciones de cabecera (`Header`) y pie de página (`Footer`) están bloqueadas de forma forzada en la primera y última posición del listado respectivamente, impidiendo que la administradora las posicione en el centro de la página de forma accidentada.

---

## Validaciones
* El sistema recalcula y reescribe de forma secuencial los índices numéricos de orden de todas las secciones afectadas para evitar colisiones o vacíos en la indexación de base de datos.

---

## Restricciones
* No se admite desplazar componentes fuera de la página activa en el editor.

---

## Permisos
* Restringido exclusivamente al Administrador.

---

## Estados posibles
* Borrador actualizado con la nueva secuencia en el editor activo.

---

## Reglas del negocio
* La reordenación es de carácter local en la página editada; no afecta el ordenamiento de secciones configurado en otras páginas de la tienda.

---

## Mensajes para el usuario
* **Éxito**: "Orden de secciones actualizado." (toast dorado).

---

## Errores esperados
* Problemas de desfases visuales si el navegador móvil no procesa correctamente los eventos de arrastre. Se mitiga proveyendo los botones alternativos de flechas (`▲` / `▼`).

---

## Acciones exitosas
* Reposicionamiento del bloque en el listado del sidebar y actualización instantánea del lienzo de diseño.

---

## Acciones fallidas
* El bloque regresa a su posición original si el arrastre se interrumpe de forma conflictiva.

---

## Criterios de aceptación
* Pulsar las flechas de ordenación (`▲`/`▼`) o soltar un bloque arrastrado debe actualizar su posición en la previsualización del lienzo en menos de **32ms** de forma fluida.
* El sistema debe bloquear y deshabilitar por completo los tiradores de arrastre o flechas para los componentes estructurales fijos `Header` y `Footer`.
* El estado general del editor debe pasar a Borrador con cambios pendientes ("Dirty") inmediatamente después de alterarse el orden.

---

## Experiencia esperada
La interacción debe sentirse fluida y de respuesta inmediata. El arrastre de capas en el panel lateral izquierdo debe ser suave y el lienzo central debe reflejar el movimiento de los bloques sin saltos visuales ni parpadeos incómodos.

---

## Métricas de éxito
* Tiempo medio requerido para cambiar la prioridad visual de un bloque en la página: **Menos de 5 segundos**.

---

## Dependencias funcionales
* **Módulos Requeridos**: Inicializador de base del CMS, previsualizador iframe de Nezus Experience Studio.

---

## Riesgos
* Lentitud o desfases visuales al repintar el iframe si el lienzo de previsualización procesa la reordenación cargando imágenes muy pesadas. Se mitiga mediante optimizaciones de carga estática.

---

## Futuras mejoras
* Implementar arrastre directo de bloques tridimensional en el lienzo central de previsualización.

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
* **Administration**: Alta.
