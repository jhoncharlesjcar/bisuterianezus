# Política de Parches Calientes - Hotfix Policy (13-hotfix-policy.md)

Un hotfix es una corrección excepcional fuera de ciclo de sprints diseñada para mitigar fallos graves y bloquear pérdidas operacionales en producción.

---

## Directrices de Hotfix

### 1. Criterios de Aplicación (Cuándo)
* Caída del checkout o pasarela que detenga las ventas del atelier de bisutería.
* Brecha de seguridad activa expuesta en la base de datos o APIs.
* Fuga de variables de entorno críticas en la consola del navegador.

### 2. Procedimiento de Despliegue y Validación
* **Rama Aislada**: El desarrollador crea una rama de emergencia a partir de la versión actualmente publicada en producción (ej. `hotfix/fix-checkout`).
* **Prueba Rápida**: Construcción local y validación del linter.
* **Fusión Directa**: Fusión directa a `main` tras aprobación del DevOps Lead.
* **Documentación**: Registrar el hotfix incrementando el dígito PATCH (ej: de `v2.1.0` a `v2.1.1`).
