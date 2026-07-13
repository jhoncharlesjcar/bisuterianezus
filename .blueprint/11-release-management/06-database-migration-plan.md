# Plan de Migración de Base de Datos (06-database-migration-plan.md)

Las migraciones de base de datos son de alta criticidad; cualquier alteración de esquema o datos puede comprometer la facturación e integridad de **Nezus Bisutería**.

---

## Directrices de Migración

### 1. Orden de Ejecución Idempotente
* Las migraciones deben ser idempotentes (`CREATE TABLE IF NOT EXISTS`, `CREATE OR REPLACE FUNCTION`).
* El orden de ejecución es secuencial cronológico por fecha en el nombre del archivo (ej. `20260710_atomic_stock_transactions.sql`).

### 2. Validación de Integridad
* Antes de aplicar una migración en producción, el script debe probarse en el entorno de staging local.
* Se debe verificar que no se rompan relaciones de llaves foráneas (`FOREIGN KEY`) ni se elimine información histórica de pedidos.
* Las funciones con elevación de privilegios (`SECURITY DEFINER`) deben validar obligatoriamente el rol `admin` de quien las invoca.
