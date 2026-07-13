# Editar Página

## Objetivo
Permitir a la administradora cambiar los metadatos, nombres, rutas (slugs) y plantillas base de una página del CMS existente de forma enteramente visual.

---

## Problema que resuelve
Evita tener que regenerar o duplicar páginas para cambiar pequeños errores tipográficos en el nombre de la página, ajustar el slug o alternar su visibilidad en el storefront.

---

## Valor para el negocio
Facilita la evolución de contenidos de campañas (ej. cambiar una landing de "Día de la Madre" a "Descuentos de Mayo" simplemente modificando su título y metadatos en pocos clics).

---

## Usuario responsable
* Administradora.

---

## Actores involucrados
* Administradora, Sistema.

---

## Precondiciones
* La página a editar debe estar previamente creada en el sistema.
* Estar en la vista de lista de páginas en Nezus Experience Studio.

---

## Flujo principal
1. La Administradora localiza la página deseada en la lista del CMS y hace clic en "Configurar" (icono de engranaje).
2. Se abre un formulario lateral mostrando la información actual de la página.
3. La Administradora altera el campo "Nombre de la Página" o modifica el "Slug de Ruta".
4. Clica en "Guardar Cambios".
5. El sistema valida que el nuevo slug no colisione con páginas activas.
6. Se aplican los cambios, se actualiza el listado del panel y se muestra una confirmación tipo toast en pantalla.

---

## Flujos alternativos
* **Cambio de Ruta con Enlaces Activos**: Si la Administradora cambia el slug de una página publicada, el sistema muestra una advertencia destacada: *"¡Atención! Cambiar la ruta de esta página romperá los enlaces actuales en el menú y redes sociales. ¿Deseas continuar?"*. Se le da la opción de Cancelar o Confirmar Cambio.

---

## Casos límite
* Bloquear la alteración de la ruta si la página modificada está configurada como la página de inicio principal (`/`), ya que su slug debe ser estrictamente vacío.

---

## Validaciones
* El slug modificado debe cumplir con la nomenclatura alfanumérica en minúsculas y con guiones medios.
* No debe coincidir con palabras reservadas del sistema.

---

## Restricciones
* La longitud máxima del slug es de 60 caracteres.

---

## Permisos
* Restringido exclusivamente al Administrador.

---

## Estados posibles
* Borrador (Draft) o Publicada (Live).

---

## Reglas del negocio
* Modificar el nombre de la página en el CMS no altera el contenido interno de las secciones ya construidas en ella (solo modifica sus metadatos e identificación en menús).

---

## Mensajes para el usuario
* **Éxito**: "Configuración de página guardada con éxito." (toast dorado).
* **Advertencia**: "Cambiar la ruta puede invalidar enlaces actuales." (banner de alerta).

---

## Errores esperados
* Intento de guardar un slug duplicado.

---

## Acciones exitosas
* Persistencia de los nuevos metadatos y actualización inmediata de listados en el panel de control.

---

## Acciones fallidas
* Formulario bloqueado con indicación visual del error en el campo de texto.

---

## Criterios de aceptación
* El formulario debe validar que el nuevo slug no esté siendo utilizado por otra página.
* Si el slug es idéntico al actual, el botón "Guardar" no debe generar peticiones adicionales de red innecesarias.
* El aviso de cambio de ruta crítico debe aparecer obligatoriamente antes de confirmar modificaciones sobre páginas ya publicadas en vivo.

---

## Experiencia esperada
Una vista de formulario lateral fluida y de desplace rápido, con textos de ayuda explicativos claros que adviertan de los efectos de los cambios sobre el SEO del sitio de forma comprensible para personal no técnico.

---

## Métricas de éxito
* Tiempo medio para modificar los metadatos de una página: **Menos de 20 segundos**.

---

## Dependencias funcionales
* **Módulos Requeridos**: Autenticación de Cuentas, Enrutador general de Next.js (abstraído como gestor de rutas del e-commerce).

---

## Riesgos
* Pérdida de posicionamiento en Google si se modifica una ruta publicada sin redirigir de forma correcta. Se mitiga mediante advertencias claras en la interfaz de edición.

---

## Futuras mejoras
* Integrar un generador automático de redirecciones 301 en la base de datos para que el cambio de slug redirija de forma automática a los usuarios que accedan desde URLs viejas.

---

## Prioridad
Alta.

---

## Complejidad
S.

---

## Impacto
* **Negocio**: Alta.
* **UX**: Media.
* **SEO**: Alta.
* **Conversión**: Media.
* **Administración**: Alta.
