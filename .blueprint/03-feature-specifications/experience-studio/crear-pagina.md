# Crear Página

## Objetivo
Permitir a la administradora crear de forma visual nuevas páginas de aterrizaje (landings) o secciones de contenido complementarias en el sitio web de Nezus Bisutería, definiendo su nombre y ruta amigable.

---

## Problema que resuelve
Elimina la necesidad de contactar al desarrollador o modificar manualmente los archivos de rutas y código del servidor para incorporar nuevos contenidos estáticos o promocionales en la web.

---

## Valor para el negocio
Permite reaccionar rápidamente a oportunidades comerciales del mercado de la moda en Perú (lanzar una landing especial para el Día de la Madre en minutos), reduciendo costes de soporte y acelerando el tiempo de llegada al mercado (Time-to-Market).

---

## Usuario responsable
* Administradora.

---

## Actores involucrados
* Administradora, Sistema.

---

## Precondiciones
* La Administradora debe haber iniciado sesión con éxito en el panel administrativo.
* Estar ubicada en la sección "Páginas" de Nezus Experience Studio.

---

## Flujo principal
1. La Administradora clica en el botón "Nueva Página" en el panel de control de páginas.
2. El sistema despliega un formulario lateral limpio con los campos: "Nombre de la Página", "Ruta de Navegación (Slug)" y "Plantilla Base".
3. La Administradora digita el nombre de la página (ej. "Campamento Swarovski").
4. El sistema autocompleta el campo de ruta en minúsculas y con guiones (ej. `campamento-swarovski`).
5. La Administradora selecciona la plantilla "Por Defecto" (que incluye Header y Footer estándar de Nezus).
6. Clica en "Crear Página".
7. El sistema valida los datos y registra la página en estado borrador.
8. Se cierra el formulario lateral y se redirige automáticamente a la Administradora al lienzo de edición visual con la nueva página vacía cargada.

---

## Flujos alternativos
* **Conflicto de Ruta**: Si el slug sugerido ya está siendo utilizado por otra página existente, el sistema marca el campo de texto en rojo y muestra el mensaje: "Esta ruta ya está en uso. Por favor, elige una diferente". El botón de envío se mantiene deshabilitado.

---

## Casos límite
* **Rutas Reservadas del Sistema**: Si la Administradora introduce una ruta reservada obligatoria de Nezus (ej. `tienda`, `checkout`, `perfil`, `admin`, `login`), el sistema intercepta la acción, borra el campo e informa: "Esta ruta está reservada para el funcionamiento del e-commerce y no puede utilizarse".

---

## Validaciones
* El campo "Nombre de la Página" no puede estar vacío y requiere un mínimo de 3 caracteres.
* El campo "Ruta de Navegación" solo admite letras minúsculas de la 'a' a la 'z', números de '0' a '9' y guiones medios ('-'). No se permiten espacios ni caracteres especiales.

---

## Restricciones
* La longitud máxima de la ruta (slug) no puede superar los 60 caracteres.

---

## Permisos
* Operación restringida exclusivamente a usuarios con rol verificado de Administrador.

---

## Estados posibles de la Página
* **Borrador (Draft)**: Página creada y guardada en el sistema, pero invisible para los clientes en el storefront público.
* **Publicada (Live)**: Página activa y accesible públicamente por cualquier visitante en la web.

---

## Reglas del negocio
* Toda nueva página debe heredar de forma obligatoria las variables del tema visual activo global de la tienda para mantener la coherencia de marca.
* No se puede activar o publicar una página que no contenga al menos un bloque de contenido en su cuerpo.

---

## Mensajes para el usuario
* **Éxito**: "Página creada con éxito. Redirigiendo al editor..." (banner toast dorado).
* **Fallo**: "Error al guardar la página. Revisa los campos indicados." (banner destructivo rojo).

---

## Errores esperados
* Pérdida momentánea de conexión con los servidores de base de datos durante el envío del formulario.

---

## Acciones exitosas
* Creación del borrador de página y redirección fluida al lienzo del Experience Studio.

---

## Acciones fallidas
* Formulario bloqueado con indicador visual de error en el campo de texto conflictivo.

---

## Criterios de aceptación
* El formulario debe autogenerar slugs amigables en tiempo real a medida que se digita el nombre de la página.
* Intentar crear una página con rutas restringidas como `/checkout` debe bloquearse de forma obligatoria e inmediata en la interfaz.
* Confirmar la creación de la página debe añadir el elemento correspondiente a la lista de páginas del administrador de forma automática.

---

## Experiencia esperada
La creación debe ser un flujo rápido y sin recargas pesadas de pantalla. El formulario lateral debe deslizarse con elegancia y el autocompletado del slug debe sentirse ágil, reduciendo el esfuerzo cognitivo de la administradora.

---

## Métricas de éxito
* Tiempo medio para crear una página nueva e ingresar al editor: **Menos de 15 segundos**.
* Porcentaje de fallos o abandonos en el formulario de creación: **0%**.

---

## Dependencias funcionales
* **Módulos Requeridos**: Mapeo de Rutas del Storefront (para evitar sobreescrituras), Autenticación de Cuentas (para validar permisos de creación).

---

## Riesgos
* Creación de páginas desordenadas que confundan la navegación si la administradora abusa de la herramienta. Se mitiga listándolas de forma clara en el panel de control.

---

## Futuras mejoras
* Integrar un selector visual con previsualizaciones de miniaturas de plantillas de diseño prediseñadas (ej. Plantilla de Campaña Navideña, Plantilla de Colección Especial) para no iniciar con un lienzo vacío.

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
