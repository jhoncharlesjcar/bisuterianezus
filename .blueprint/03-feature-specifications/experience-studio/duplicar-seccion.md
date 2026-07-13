# Duplicar Sección

## Objetivo
Permitir a la administradora duplicar de forma instantánea una sección y todas sus configuraciones internas (paddings, imágenes de campaña, textos personalizados, botones) en un bloque idéntico dentro de la misma página, facilitando la maquetación repetitiva de banners.

---

## Problema que resuelve
Evita tener que reconfigurar manualmente desde cero un bloque de contenidos similar al que ya se ha personalizado (ej. si la administradora configuró un banner Lookbook de alta resolución con espaciados y overlays perfectos, y desea colocar otro banner idéntico abajo con diferente foto, duplicar le ahorra repetir toda la configuración).

---

## Valor para el negocio
Incrementa la eficiencia y velocidad en el diseño de páginas. Permite estructurar páginas de gran extensión con estilos visuales coherentes de forma modular.

---

## Usuario responsable
* Administradora.

---

## Actores involucrados
* Administradora, Sistema.

---

## Precondiciones
* La página activa en el editor debe contener al menos la sección origen que se desea duplicar.

---

## Flujo principal
1. En el sidebar izquierdo de secciones, la Administradora localiza el bloque origen y clica en el botón "Duplicar" (icono de copiar) ubicado en su menú de opciones.
2. El sistema lee la configuración actual del bloque de origen (márgenes, textos, fotos, enlaces).
3. Se crea una copia exacta de dicho bloque.
4. Se inyecta la nueva sección duplicada inmediatamente debajo del bloque de origen en la lista secuencial de la página.
5. El lienzo de previsualización se actualiza de inmediato para renderizar el nuevo componente clonado de forma fluida.
6. El estado del editor se marca como modificado ("Dirty").

---

## Flujos alternativos
No aplica.

---

## Casos límite
* Si al duplicar la sección se supera el límite máximo permitido para ese tipo de componente en la página activa ➔ el botón de duplicar se muestra deshabilitado y se advierte en un tooltip flotante: *"Límite de este componente alcanzado en la página"*.

---

## Validaciones
* El sistema asigna un nuevo identificador único autogenerado a la sección duplicada para evitar colisiones y asegurar la independencia de datos.

---

## Restricciones
* No es posible duplicar componentes estructurales globales únicos (como `Header` o `Footer`), ya que solo se permite una instancia de cada uno de ellos por diseño.

---

## Permisos
* Restringido exclusivamente al Administrador.

---

## Estados posibles
* Sección duplicada registrada en el borrador de edición activo.

---

## Reglas del negocio
* La duplicación debe ser una copia profunda independiente. Modificar cualquier texto, imagen o espaciado de la nueva sección duplicada no debe alterar en absoluto la sección origen de la cual fue copiada.

---

## Mensajes para el usuario
* **Éxito**: "Sección duplicada." (toast dorado).
* **Restricción**: "Este componente no admite múltiples instancias en una página." (tooltip flotante).

---

## Errores esperados
* Problemas de red momentáneos al guardar el nuevo borrador con el bloque duplicado.

---

## Acciones exitosas
* Renderizado inmediato del clon en el lienzo de diseño en su posición correspondiente.

---

## Acciones fallidas
* Bloqueo de la acción de copia e indicador visual en el panel.

---

## Criterios de aceptación
* El duplicador debe clonar la totalidad de textos, rutas, márgenes y configuraciones multimedia del bloque de origen de forma exacta.
* La nueva sección duplicada debe aparecer insertada de forma inmediata debajo de la sección de origen en la barra lateral del editor.
* Las modificaciones posteriores sobre la sección duplicada deben ser aisladas y no deben tener efectos sobre el bloque origen.

---

## Experiencia esperada
Un proceso instantáneo con retroalimentación visual directa. Al pulsar duplicar, la barra lateral debe refrescar la lista de capas mostrando el nuevo elemento y el lienzo central debe deslizar el scroll automáticamente para enfocar la posición del bloque clonado.

---

## Métricas de éxito
* Tiempo para duplicar y posicionar un bloque en la página: **Menos de 2 segundos**.

---

## Dependencias funcionales
* **Módulos Requeridos**: Inicializador de base del CMS, previsualizador iframe de Experience Studio.

---

## Riesgos
* Confusiones de la administradora al editar si existen dos bloques idénticos consecutivos. Se mitiga enfocando el scroll en el componente duplicado activo de forma automática.

---

## Futuras mejoras
* Permitir guardar secciones personalizadas completas en una biblioteca de "Favoritos de Diseño" de la administradora para poder insertarlas en otras páginas diferentes en el futuro.

---

## Prioridad
Media.

---

## Complejidad
S.

---

## Impacto
* **Negocio**: Media.
* **UX**: Alta.
* **SEO**: Baja.
* **Conversión**: Media.
* **Administración**: Alta.
