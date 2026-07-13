# Plan Maestro de Lanzamientos y Guía Operativa (20-release-master.md)

Este plan consolidado resume y unifica todas las directrices, checklists y protocolos operativos definidos para el entorno de producción de **Nezus Bisutería**.

---

## 1. Estrategia Operativa y de Versiones
Nezus adopta la política de **Semantic Versioning (SemVer)** (MAJOR.MINOR.PATCH) y clasifica sus lanzamientos en Feature Releases planificados y Hotfixes/Lanzamientos de emergencia aislados. Cada actualización debe transitar obligatoriamente por los entornos de desarrollo, staging (congelación de código) y producción.

---

## 2. Garantías de Pase a Producción
* **Checklist Mandatorio**: Compilación exitosa, validaciones de linter, pruebas de no-regresión y políticas RLS/sanitización verificadas al 100%.
* **Respaldos (Backups)**: Respaldos preventivos diarios automáticos de Supabase y Cloudinary, con Dump SQL manual obligatorio antes de aplicar migraciones de base de datos en vivo.
* **Plan de Reversión (Rollback)**: Enrutado perimetral instantáneo en Vercel para restaurar el build estable previo en menos de 1 minuto ante incidentes críticos.

---

## 3. Soporte y Mejora Continua
El soporte se estructura en cuatro pasos (Recepción, Clasificación, Solución y Cierre). El monitoreo de KPIs de negocio (conversión, carritos abandonados < 25%) y técnicos (Uptime >= 99.9%, LCP < 2.5s) guiarán las decisiones de los sprints futuros, priorizando la estabilidad sobre el volumen de entrega.
