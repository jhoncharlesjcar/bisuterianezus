# Validación de Seguridad (08-security-validation.md)

Este documento detalla las directrices de auditoría de seguridad para blindar la base de datos, las APIs y las sesiones de usuario en **Nezus Bisutería**.

---

## Directrices de Verificación de Seguridad

### 1. Auditoría de Row Level Security (RLS) y RPCs
* Verificar que el 100% de las tablas relacionales de Supabase tengan políticas RLS activas.
* Auditar las funciones `SECURITY DEFINER` (como `get_admin_dashboard_stats()`), comprobando que validen de manera estricta el rol administrativo del llamador y no permitan filtraciones de información financiera.

### 2. Sanitización contra Inyección y XSS
* Verificar la sanitización automática en el endpoint `/api/search` eliminando caracteres especiales que puedan provocar inyección sintáctica en PostgREST.
* Comprobar que en `/api/reviews` y `/api/orders` los payloads entrantes pasen por escape de etiquetas HTML antes de persistir borradores o transacciones.
* Validar que se rechacen payloads con tamaños sospechosamente grandes (mayores a 256KB/512KB).
