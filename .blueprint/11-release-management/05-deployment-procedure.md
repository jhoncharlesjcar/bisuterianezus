# Procedimiento de Despliegue (05-deployment-procedure.md)

Este documento detalla el procedimiento técnico paso a paso para desplegar una nueva versión estable de **Nezus Bisutería** a producción.

---

## Procedimiento Paso a Paso

### Paso 1: Fusión y Construcción del Build
* El DevOps Lead aprueba el Pull Request en la rama principal (`main`).
* La integración continua (CI) dispara la construcción automática del build de producción para validar la compilación sin errores de TypeScript ni discrepancias de linter.

### Paso 2: Aplicación de Migraciones en Supabase
* Se ejecutan los scripts de base de datos (`.sql`) secuenciales de la carpeta `supabase/migrations` directamente sobre la instancia en la nube de producción.

### Paso 3: Promoción en Vercel/Hosting
* El hosting detecta el commit fusionado, genera el bundle final de Next.js y actualiza los punteros del enrutador perimetral de forma inmediata.
