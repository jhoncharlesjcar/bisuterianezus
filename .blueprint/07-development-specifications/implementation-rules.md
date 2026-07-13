# Reglas Obligatorias de Implementación (implementation-rules.md)

Este documento establece las **Reglas de Oro** e instrucciones técnicas irrevocables para cualquier desarrollo, modificación o refactorización de código en **Nezus Bisutería**. Su cumplimiento es obligatorio sin excepciones.

---

## Las Reglas de Oro de Nezus

### Regla 1: Trazabilidad Absoluta y Especificaciones Primero
Ninguna línea de código de producción puede escribirse, modificarse o eliminarse sin contar previamente con una especificación de desarrollo aprobada y consolidada en `.specs/07-development-specifications/`.
* *Si el alcance o la lógica de negocio cambian durante el desarrollo, la especificación de desarrollo debe actualizarse y aprobarse antes de realizar el cambio físico en el código.*

### Regla 2: Aislamiento de Funcionalidades (Single Feature commits)
Está estrictamente prohibido mezclar múltiples características (Features) o correcciones no relacionadas dentro de un mismo commit o Pull Request.
* *Cada PR debe estar limitado a resolver exactamente una Historia de Usuario o Tarea Técnica específica del Backlog.*
* *Los cambios deben ser pequeños, limpios y sencillos de revisar en menos de 10 minutos por el Code Reviewer.*

### Regla 3: Preservar la Estética de Lujo Artesanal (Motion Identity)
El desarrollador debe alinearse de forma estricta con la Filosofía de Animación de Nezus definida en `AGENTS.md` y `.specs/05-technical-design/features/motion.md`.
* *Cualquier animación juguetona, rebote elástico (bounces), escalado indiscriminado o caída de framerate por debajo de los 60 FPS en transiciones móviles resultará en el rechazo inmediato del Pull Request.*

### Regla 4: Integridad Transaccional y de Seguridad
Queda estrictamente prohibido procesar cálculos financieros de joyas, descuentos de cupones o modificaciones de existencias de stock del lado del cliente.
* *Toda lógica de cálculo y modificación de inventario debe resolverse en el servidor Node.js/PostgreSQL de forma atómica y auditable.*
* *Toda nueva tabla en la base de datos Supabase debe contar con políticas RLS activas por defecto antes de fusionar el código.*

### Regla 5: Pruebas Obligatorias de Regresión
El desarrollador debe ejecutar localmente las pruebas unitarias e integrales (`npm run test`) antes de solicitar una revisión. Cualquier cambio que rompa un test existente o reduzca la cobertura por debajo del **80%** en componentes clave debe corregirse inmediatamente.
