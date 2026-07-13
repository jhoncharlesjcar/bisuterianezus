# Lista de Verificación en Producción (04-production-checklist.md)

Este documento detalla los elementos de infraestructura, variables y certificados que deben estar activos en el entorno de producción de **Nezus Bisutería**.

---

## Criterios del Entorno de Producción

### 1. Variables de Entorno del Servidor
* `NEXT_PUBLIC_SUPABASE_URL` y `NEXT_PUBLIC_SUPABASE_ANON_KEY` configuradas y validadas con la base de datos de producción.
* `SUPABASE_SERVICE_ROLE_KEY` (clave secreta de bypass RLS) inyectada de forma estrictamente privada en el hosting del servidor, verificando la total ausencia del prefijo público `NEXT_PUBLIC_`.

### 2. Certificados y DNS
* Certificado SSL/TLS activo y forzando tráfico seguro HTTPS de forma global.
* Redirecciones DNS validadas del dominio principal.
