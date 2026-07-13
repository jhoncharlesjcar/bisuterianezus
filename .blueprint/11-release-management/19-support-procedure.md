# Procedimiento de Soporte Técnico (19-support-procedure.md)

Este documento detalla el procedimiento oficial para atender, clasificar y resolver incidencias reportadas por los administradores o clientes de **Nezus Bisutería**.

---

## Flujo de Atención de Soporte

### 1. Recepción y Registro
* Los reportes de fallos técnicos ingresan vía correo electrónico del atelier o alertas automatizadas del sistema de monitoreo.

### 2. Clasificación y Severidad
* El encargado de soporte clasifica el ticket según su criticidad (Crítico, Alto, Medio, Bajo) de acuerdo con la matriz de incidentes de Nezus.

### 3. Diagnóstico e Implementación
* El desarrollador asignado reproduce el fallo en staging y redacta la solución. Si es crítico, se inicia el protocolo de **Hotfix**.

### 4. Validación, Cierre y Registro
* Se valida la solución en staging, se despliega a producción y se comprueba en vivo antes de cerrar formalmente el ticket y añadir las notas al Changelog.
