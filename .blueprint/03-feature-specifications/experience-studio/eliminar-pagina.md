# Eliminar Página

## Objetivo
Permitir a la administradora borrar de forma definitiva páginas del CMS obsoletas o inactivas del sistema, liberando rutas de navegación y manteniendo ordenado el panel de control de Experience Studio.

---

## Problema que resuelve
Evita la acumulación de borradores antiguos o páginas fuera de campaña que confundan en la administración y previene que clientes accedan de forma accidental a landings con precios expirados o promociones desactualizadas.

---

## Valor para el negocio
Mantiene la limpieza de la plataforma, garantiza consistencia y protege la credibilidad de marca evitando enlaces rotos u ofertas inactivas expuestas al público.

---

## Usuario responsable
* Administradora.

---

## Actores involucrados
* Administradora, Sistema.

---

## Precondiciones
* La página seleccionada debe existir en la base de datos de Nezus.
* Estar en el listado de páginas de Nezus Experience Studio.

---

## Flujo principal
1. La Administradora localiza la página en el listado del CMS y clica en "Eliminar" (icono de papelera).
2. Se despliega un diálogo de confirmación de seguridad crítico con el mensaje: *¿Estás seguro de que deseas eliminar permanentemente la página [Nombre]? Esta acción es irreversible."*
3. Para confirmar la eliminación de forma consciente, la Administradora debe escribir la palabra `"ELIMINAR"` en un casillero de confirmación de seguridad.
4. Clica en "Confirmar Eliminación".
5. El sistema purga la configuración de la página y borra el registro de la base de datos de manera definitiva.
6. El listado se actualiza en pantalla y se muestra un aviso tipo toast confirmando la eliminación de la página.

---

## Flujos alternativos
* Si la Administradora cierra el modal o no escribe la palabra exacta de confirmación ➔ el botón de borrado permanece bloqueado e inactivo y no se ejecuta ninguna operación.

---

## Casos límite
* **Bloqueo de Página de Inicio (`/`)**: El sistema debe bloquear y deshabilitar por completo la opción de borrado sobre la página raíz principal del storefront, ya que eliminarla dejaría la web de Nezus en blanco.

---

## Validaciones
* El input de confirmación de seguridad debe coincidir exactamente en mayúsculas con la palabra clave `"ELIMINAR"`.

---

## Restricciones
* No es posible recuperar una página ni su historial de bloques una vez confirmada su eliminación en el servidor.

---

## Permisos
* Restringido exclusivamente al Administrador.

---

## Estados posibles de la Página a borrar
* Borrador (Draft) o Publicada (Live).

---

## Reglas del negocio
* Si una página en estado "Publicada" es eliminada, el sistema debe purgar de inmediato la caché de Next.js (revalidar la ruta anterior) para que cualquier cliente que acceda reciba de inmediato un error `404` (página no encontrada) en lugar del contenido viejo.
* Eliminar una página no borra los productos ni categorías que estuvieran enlazados o mostrados en sus grillas destacadas.

---

## Mensajes para el usuario
* **Confirmación**: "¿Deseas eliminar permanentemente la página [Nombre]?" (modal de advertencia).
* **Éxito**: "Página eliminada con éxito." (toast dorado).

---

## Errores esperados
* Intentos de borrar páginas críticas reservadas del sistema.

---

## Acciones exitosas
* Remoción del registro, purga de caché y actualización de listas.

---

## Acciones fallidas
* Cierre del modal sin cambios o bloqueo del botón de borrado.

---

## Criterios de aceptación
* El sistema debe deshabilitar e impedir de forma forzada el borrado de la página raíz (`/`).
* Completar el borrado de una página publicada debe obligar al storefront a retornar un error `404` en esa URL en menos de **3 segundos**.
* El botón de borrado del modal debe habilitarse únicamente cuando el input coincida de forma exacta con la palabra `"ELIMINAR"`.

---

## Experiencia esperada
Un flujo de advertencia riguroso y claro de alto contraste (modal en tonos negros y dorados) que resalte el carácter destructivo e irreversible de la acción para evitar clics accidentales de la administradora.

---

## Métricas de éxito
* Porcentaje de eliminaciones accidentales de páginas críticas: **0%**.

---

## Dependencias funcionales
* **Módulos Requeridos**: Autenticación de Cuentas, invalidador de caché del storefront.

---

## Riesgos
* Enlaces rotos si existen menús de navegación que apunten a la ruta eliminada. Se mitiga mediante auditorías y revisiones en los componentes de menú.

---

## Futuras mejoras
* Implementar una papelera de reciclaje temporal que retenga las páginas eliminadas por 30 días antes de su purga definitiva, permitiendo restauraciones de emergencia.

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
