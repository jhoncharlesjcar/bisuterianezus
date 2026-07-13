# Directrices de Seguridad (Security Guidelines)

Este documento establece las políticas de protección de datos, mitigación de vulnerabilidades de inyección y controles de autenticación aplicados sobre la plataforma Nezus.

---

## 1. Autenticación y Autorización de Sesiones

* **Aislamiento de Sesiones**:
  * La autenticación de clientes y administradores se basa en firmas JWT firmadas y enviadas en cabeceras cifradas del navegador de forma segura.
  * El middleware de red intercepta todas las peticiones a sub-rutas `/admin/*` y verifica de forma obligatoria la presencia de la firma y el rol `admin` de forma directa en el servidor. Si falla la verificación, redirige inmediatamente al login.
* **Row Level Security (RLS)**:
  * Todas las tablas de base de datos relacionales en la nube deben tener RLS habilitado.
  * Las políticas SQL deben validar de forma estricta que las lecturas y escrituras en tablas personales (ej. `wishlists`, `profiles`) coincidan estrictamente con el identificador del usuario autenticado en la sesión (`auth.uid() = user_id`).

---

## 2. Protección contra Vulnerabilidades Comunes

* **Sanitización contra Inyección y XSS**:
  * Todos los campos de texto del CMS editables por la administradora deben pasar de forma obligatoria por un analizador de escape que remueva etiquetas de script HTML (`<script>`, `onload`, etc.) antes de persistir los borradores en base de datos.
  * Las búsquedas en catálogo por texto libre de la API (`GET /api/search?q=value`) deben escapar caracteres especiales y parámetros para mitigar ataques de inyección SQL (SQL Injection).
* **Validación de Payloads en API**:
  * Los endpoints Route Handlers deben verificar los límites y estructuras de los payloads recibidos antes de procesarlos. Se rechazarán peticiones JSON de tamaño sospechoso o excedido.

---

## 3. Gestión de Claves Secretas y Variables de Entorno

* **Variables Confines de Servidor**:
  * La clave secreta de bypass de políticas RLS (`SUPABASE_SERVICE_ROLE_KEY`) y tokens de invalidación de caché (`REVALIDATE_SECRET`) deben declararse como variables de entorno de backend estrictamente privadas.
  * No deben incorporar el prefijo público del navegador para prevenir su fuga o visualización en la consola web de los clientes.
