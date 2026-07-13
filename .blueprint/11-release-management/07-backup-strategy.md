# Estrategia de Copias de Seguridad - Backup Strategy (07-backup-strategy.md)

Este documento detalla el plan de respaldos preventivos para blindar la información del atelier contra pérdidas accidentales de datos.

---

## Estrategia de Copias de Seguridad

### 1. Respaldos de Base de Datos (Supabase)
* **Frecuencia**: Respaldos automáticos diarios gestionados directamente por la infraestructura de Supabase.
* **Retención**: Historial de copias de seguridad de hasta 30 días en producción.
* **Pre-Despliegue**: Antes de aplicar cualquier migración SQL mayor o de aplicar un release candidate, el DevOps Lead debe forzar un respaldo manual de la base de datos (Dump SQL completo).

### 2. Respaldos de Storage y Configuración
* **Storage (Activos)**: Sincronización diaria del almacenamiento de medios de Cloudinary y Supabase Buckets.
* **Variables de Entorno**: Registro de la configuración del entorno en bóvedas de secretos cifradas de Vercel/Hosting.
