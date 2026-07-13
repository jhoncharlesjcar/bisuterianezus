# Feature: Auditoría de Logs Administrativos

---

## Objetivo
Implementar la consola visual de auditoría de logs administrativos `/admin/audit` que expone los cambios en inventarios, cupones y configuraciones del CMS, permitiendo rastrear fechas, usuarios y acciones (CREATE, UPDATE, DELETE).

---

## Contexto
Proporciona transparencia y control operacional al taller, identificando qué usuario realizó modificaciones sobre el catálogo de joyas o campañas promocionales del atelier.

---

## Referencias
* Product Specification: [order-management.md](file:///c:/Users/Usuario/Desktop/nezus-website-main/.specs/02-product-specifications/order-management.md)
* Technical Design: [logging-monitoring.md](file:///c:/Users/Usuario/Desktop/nezus-website-main/.specs/05-technical-design/logging-monitoring.md)

---

## Alcance
* **Permitido**: Endpoint API de consulta de logs de auditoría, panel visual de lista con filtros por usuario o tipo de entidad (PRODUCT, COUPON, CONFIG) y paginación rápida.
* **Fuera de Alcance**: Envío de correos electrónicos automáticos masivos ante cada cambio administrativo.

---

## Dependencias
* Políticas de seguridad RLS del administrador y base de datos Supabase (`F1`).

---

## Archivos involucrados
* `[MODIFICADO]` `app/admin/audit/page.tsx` (Página visual de auditoría administrativa)
* `[NUEVO]` `app/api/admin/audit/route.ts` (API de consulta de bitácoras de auditoría)

---

## Flujo esperado
1. El Administrador accede a `/admin/audit`.
2. El sistema valida el rol de administrador.
3. Se cargan los últimos logs de base de datos de forma secuencial.
4. El Administrador aplica un filtro por entidad "COUPON" ➔ se actualiza la grilla.
5. Se muestra la marca temporal, el correo del usuario, la acción e información previa y nueva en formato JSON limpio.

---

## Casos exitosos
* Consulta e inspección rápida de un cambio de stock sobre un anillo.

---

## Casos de error
* Acceso denegado ➔ redirigir a la pantalla de login con advertencia de seguridad.

---

## Estados
* **Loading**: Esqueleto (Skeleton loaders) beige activo.
* **Empty**: Mensaje "No se encontraron logs en el periodo seleccionado".
* **Error**: Alerta descriptiva beige si falla la conexión de red.

---

## Validaciones
* El endpoint API requiere firma y rol verificado de administrador de forma obligatoria.

---

## Reglas de negocio
* El registro de logs de auditoría en la base de datos Supabase es inalterable (cero permisos de UPDATE o DELETE para cualquier rol, incluido el administrador).

---

## Requisitos UX
* Consola ejecutada en tonos oscuros o beige de alta fidelidad, con badges coloreados para cada acción y estructuración tabular limpia.

---

## Requisitos técnicos
* Peticiones del API limitadas y optimizadas utilizando paginación por cursor.

---

## Seguridad
* Validar el token de sesión JWT del administrador de forma obligatoria en el middleware del servidor.

---

## Performance
* Cero consumo de bundles de auditoría en la tienda pública de clientes; confinada estrictamente a la sección `/admin/`.

---

## Criterios de aceptación
* [ ] La tabla de logs se muestra ordenada por fecha de forma descendente.
* [ ] La API rechaza llamadas que carezcan del token JWT de administrador verificado.

---

## Casos de prueba
* *TC-AL-01*: Validar que al intentar acceder a la API `/api/admin/audit` sin autenticación se responda con status 401 Unauthorized de forma automática.

---

## Riesgos
* Crecimiento desmedido de la tabla de logs. Mitigado implementando un plan de limpieza semestral o archivado en frío en base de datos.

---

## Rollback
* Deshabilitar la ruta de administración `/admin/audit` desactivando su entrada en el menú.

---

## Documentación que debe actualizarse
* `.specs/05-technical-design/security-guidelines.md`

---

## Estado
Ready
