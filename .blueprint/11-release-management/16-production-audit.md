# Auditoría de Producción (16-production-audit.md)

Este documento establece las pautas para realizar auditorías periódicas a la infraestructura y configuración del entorno de producción en **Nezus Bisutería**.

---

## Directrices de Auditoría

### 1. Auditoría de Seguridad de Datos (RLS)
* Verificar trimestralmente que las políticas Row Level Security (RLS) de Supabase no hayan sido alteradas o desactivadas de forma accidental durante actualizaciones de esquemas.
* Comprobar que no existan tablas desprotegidas en el esquema `public`.

### 2. Auditoría de Accesos y Variables
* Validar que solo los desarrolladores autorizados cuenten con acceso a los paneles administrativos de Vercel, Supabase y Cloudinary de producción.
* Comprobar que no haya claves privadas ni Service Role Keys en el historial de commits de Git (búsqueda de fugas).
