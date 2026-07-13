# Duplicar Página

## Objetivo
Permitir a la administradora clonar la estructura completa de secciones, textos y configuraciones de una página existente en un nuevo borrador, agilizando la creación de landings comerciales similares.

---

## Problema que resuelve
Evita tener que reconstruir de forma manual toda la secuencia de banners, títulos, espaciados y carruseles destacados cuando se desea crear una página similar a una ya existente (ej. lanzar la campaña "Cyber Wow" a partir del diseño exitoso del "Black Friday").

---

## Valor para el negocio
Acelera el despliegue de promociones estacionales recurrentes. Permite testear variaciones de diseño (A/B testing manual) clonando una landing y alterando únicamente títulos o banners específicos en pocos minutos.

---

## Usuario responsable
* Administradora.

---

## Actores involucrados
* Administradora, Sistema.

---

## Precondiciones
* La página de origen a duplicar debe estar registrada en el sistema.
* Estar en la lista de páginas de Nezus Experience Studio.

---

## Flujo principal
1. La Administradora localiza la página origen en la lista y clica en "Duplicar" (icono de copiar).
2. Se abre un modal de confirmación solicitando el "Nuevo Nombre de la Página" y la "Nueva Ruta (Slug)".
3. La Administradora introduce el nombre (ej. "Navidad 2026").
4. El sistema propone automáticamente un slug formateado (ej. `navidad-2026`).
5. Clica en "Confirmar Duplicación".
6. El sistema crea una copia exacta de la configuración de bloques y configuraciones en un nuevo registro en estado borrador.
7. Se cierra el modal y se añade la nueva página al listado, redirigiendo a la Administradora al editor visual con el clon cargado.

---

## Flujos alternativos
* Si el slug ingresado está duplicado o en uso ➔ el sistema marca el campo en rojo y bloquea el botón de envío.

---

## Casos límite
* Duplicar la página de inicio principal (`/`): se debe permitir copiar su estructura, pero requiriendo obligatoriamente que la nueva página defina un slug no vacío (ej. `/home-backup`).

---

## Validaciones
* El nuevo slug debe ser alfanumérico en minúsculas y con guiones medios.
* No debe coincidir con rutas reservadas del sistema.

---

## Restricciones
* La longitud máxima del slug es de 60 caracteres.

---

## Permisos
* Restringido exclusivamente al Administrador.

---

## Estados posibles de la Nueva Página
* Creada inicialmente y de forma obligatoria en estado **Borrador (Draft)** para evitar publicar contenido clonado accidentalmente.

---

## Reglas del negocio
* La copia de la página debe duplicar todas las secciones internas, paddings, imágenes, videos y configuraciones asociadas en un nuevo identificador independiente. Modificaciones posteriores en la página clonada no deben afectar a la página de origen.

---

## Mensajes para el usuario
* **Éxito**: "Página duplicada con éxito. Redirigiendo..." (toast dorado).
* **Fallo**: "La ruta indicada ya está en uso." (aviso en modal).

---

## Errores esperados
* Fallo en la clonación de relaciones de bloques en base de datos.

---

## Acciones exitosas
* Creación de la copia y redirección inmediata al lienzo de previsualización.

---

## Acciones fallidas
* Modal bloqueado con indicación visual del error de validación.

---

## Criterios de aceptación
* El duplicador debe clonar la totalidad de secciones, configuraciones de paddings, textos e imágenes de la página origen.
* La página clonada debe generarse estrictamente en estado Borrador (Draft) sin importar el estado (Live/Draft) de la página origen.
* Modificar un componente en la página duplicada no debe alterar en absoluto la estructura de la página origen.

---

## Experiencia esperada
Un proceso instantáneo y de confirmación clara. El modal debe ser limpio y el cursor debe enfocarse de forma directa en el input del nombre de la nueva página. La transición de redirección debe ser fluida.

---

## Métricas de éxito
* Tiempo medio para duplicar una página e iniciar su edición: **Menos de 10 segundos**.

---

## Dependencias funcionales
* **Módulos Requeridos**: Autenticación de Cuentas, creador de páginas dinámicas del CMS.

---

## Risks
* Saturación de páginas duplicadas inactivas (basura digital) en el listado del panel administrativo.

---

## Futuras mejoras
* Permitir seleccionar de forma modular qué secciones clonar y cuáles omitir durante el proceso de duplicación mediante casillas de verificación.

---

## Prioridad
Media.

---

## Complejidad
S.

---

## Impacto
* **Negocio**: Alta.
* **UX**: Alta.
* **SEO**: Media.
* **Conversión**: Media.
* **Administración**: Alta.
