# Lista de Verificación de Lanzamiento - Release Checklist (03-release-checklist.md)

Esta lista de comprobación debe validarse al 100% antes de promover cualquier candidato a lanzamiento (Release Candidate) al entorno de producción de **Nezus Bisutería**.

---

## Criterios de Aceptación Pre-Despliegue

* **[ ] Build de Producción**: Compilación exitosa sin warnings críticos (`next build`).
* **[ ] Verificación de Tipos**: Compilación de TypeScript limpia y sin errores de tipado.
* **[ ] Control de Calidad (QA)**: Reporte de QA en staging sin incidencias funcionales abiertas.
* **[ ] Diseño de Interfaz (UI)**: Consistencia del Design System y maquetación responsive verificados.
* **[ ] SEO Técnico**: Sitemap XML autogenerado correcto y archivo `robots.txt` en su sitio.
* **[ ] Seguridad**: Políticas RLS activas, RPCs validados y secrets declarados estrictamente en el backend de forma segura.
* **[ ] Base de Datos**: Migraciones SQL idempotentes listas y validadas con script de rollback.
* **[ ] Copias de Seguridad (Backups)**: Respaldos de base de datos y variables de entorno completados.
* **[ ] Monitoreo**: Alertas de errores configuradas.
