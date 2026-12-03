# Especificación de Módulos (03-module-specifications.md)

Este documento detalla el comportamiento, las responsabilidades y los alcances de los 26 módulos que componen **Nezus Experience Studio 3.0**.

---

## Módulos del Sistema

### 01. Dashboard (Panel de Control Central)
* **Objetivo**: Proveer una vista unificada de la salud del negocio y los accesos rápidos de edición.
* **Responsabilidad**: Cargar métricas clave y atajos.
* **Permisos**: Solo Administrador y Super Administrador.
* **Información que administra**: Tasas de conversión, pedidos pendientes y accesos rápidos a borradores.
* **Interacciones**: Extrae datos de Analytics y Orders.

### 02. Brand Studio (Identidad de Marca)
* **Objetivo**: Centralizar las pautas de estilo corporativo de Nezus.
* **Responsabilidad**: Editar tokens de color, logos y tipografía.
* **Permisos**: Administrador.
* **Restricciones**: El cambio de tipografía se limita a la colección de lujo aprobada por la dirección artística.

### 03. Experience Studio (Editor Visual)
* **Objetivo**: Modificar layouts y el contenido de la web con previsualización en vivo.
* **Responsabilidad**: Canvas interactivo para arrastrar, duplicar y reordenar bloques.
* **Dependencias**: Módulos Theme System, Motion Studio y Media Library.

### 04. Pages (Gestión de Páginas)
* **Objetivo**: Crear, clonar y eliminar rutas en la tienda (Landings de campaña, etc.).
* **Responsabilidad**: Controlar la URL y el mapa del sitio de las landings.
* **Restricciones**: Las páginas nuevas heredan el diseño editorial general por defecto.

### 05. Products (Gestión de Joyas)
* **Objetivo**: Controlar el catálogo de joyas del atelier.
* **Responsabilidad**: Administrar precios, descripciones, tallas y niveles de stock.
* **Interacción**: Si el stock cae a 0, alerta automáticamente al AI Assistant y desactiva el botón de añadir al carro en los videos.

### 06. Categories (Categorías)
* **Objetivo**: Organizar el catálogo de joyas (Aretes, Anillos, Collares, etc.).
* **Responsabilidad**: Estructurar las relaciones y descripciones editoriales de categorías.

### 07. Collections (Colecciones Estacionales)
* **Objetivo**: Agrupar joyas bajo temáticas o temporadas (Ej. "Resplandor Estival").
* **Responsabilidad**: Controlar los banners de portada e imágenes de campaña de las colecciones.

### 08. Campaigns (Campañas Editoriales)
* **Objetivo**: Configurar lanzamientos especiales temporales.
* **Responsabilidad**: Administrar programaciones de portadas y banners vinculados a un evento.

### 09. Promotions (Promociones & Descuentos)
* **Objetivo**: Programar precios promocionales automatizados.
* **Responsabilidad**: Aplicar descuentos sobre el catálogo de joyas con vigencia controlada.

### 10. Video Commerce (Studio de Video)
* **Objetivo**: Administrar lookbooks dinámicos y videos integrados de campaña.
* **Responsabilidad**: Ingestar videos (TikTok, Reels, etc.) y vincular hasta 5 joyas.
* **Restricciones**: El reproductor no puede llevar enlaces externos que provoquen el abandono del sitio.

### 11. Media Library (Biblioteca de Medios) — retirado de la UI (2026-09-23)

> **Estado 2026-09-23**: el módulo "Medios" se retiró de la barra del Experience Studio porque solo mostraba "Próximamente". La tabla `studio_media` se conserva. Las imágenes se suben desde el modal de productos (Cloudinary) y se referencian por URL en Hero y Promociones.

* **Objetivo**: Centralizar todos los activos visuales (imágenes, WebP, videos).
* **Responsabilidad**: Redimensionar, comprimir y optimizar activos a formato WebP automáticamente tras su subida.

### 12. Navigation (Navegación & Menúes)
* **Objetivo**: Estructurar la barra superior, enlaces de footer y menús móviles.
* **Responsabilidad**: Reordenar menús mediante interfaces drag & drop en menos de 30 segundos.

### 13. Theme System (Sistema de Temas)
* **Objetivo**: Administrar combinaciones estilísticas (Oscuro, Claro, Edición Navideña).
* **Responsabilidad**: Controlar los estilos de visualización globales aplicados en cascada.

### 14. Motion Studio (Editor de Movimiento)
* **Objetivo**: Regular la física de animaciones en la tienda.
* **Responsabilidad**: Habilitar efectos de revelado o parallax discretos.
* **Restricciones**: El sistema bloquea automáticamente animaciones violentas o "bouncy" (respetando la regla de Luxury Motion de Nezus).

### 15. SEO Studio (Asistente SEO)
* **Objetivo**: Garantizar el máximo posicionamiento web de forma 100% invisible para la administradora.
* **Responsabilidad**: Traducir tecnicismos a preguntas simples (ej. "¿Cómo quieres aparecer en Google?"), autogenerar metadatos avanzados (JSON-LD, canonicals, robots.txt, sitemaps) en segundo plano y alertar de incidencias de forma comprensible.

### 16. Analytics (Analíticas del Atelier)
* **Objetivo**: Evaluar las interacciones de los visitantes.
* **Responsabilidad**: Medir conversiones, reproducciones de videos y clics en joyas.

### 17. Customers (Clientes)
* **Objetivo**: Administrar registros del Club Nezus y cuentas de clientes.
* **Responsabilidad**: Visualizar historial de compras y preferencias de suscripción.

### 18. Orders (Pedidos)
* **Objetivo**: Gestionar las transacciones y despachos.
* **Responsabilidad**: Controlar estados de envío, reembolsos y verificar stock de seguridad.

### 19. Reviews (Reseñas)
* **Objetivo**: Moderar las opiniones de los clientes.
* **Responsabilidad**: Aprobar o rechazar valoraciones antes de ser publicadas en las fichas de producto.

### 20. Coupons (Cupones)
* **Objetivo**: Crear cupones de descuento (Ej. "WELCOME10").
* **Responsabilidad**: Establecer límites de usos, vigencias y mínimos de compra.

### 21. Notifications (Mensajería & WhatsApp)
* **Objetivo**: Notificar a los clientes sobre sus envíos y estados.
* **Responsabilidad**: Configurar plantillas de correo y mensajes transaccionales de WhatsApp.

### 22. Integrations (Conexiones Externas)
* **Objetivo**: Centralizar conexiones (Supabase, Cloudinary, pasarelas de pago).
* **Responsabilidad**: Controlar credenciales y monitorizar la salud de las conexiones externas.

### 23. Settings (Configuración General)
* **Objetivo**: Datos básicos de la empresa y políticas legales.
* **Responsabilidad**: Editar teléfonos, direcciones de almacén y textos de políticas de privacidad.

### 24. Publish Center (Centro de Publicaciones)
* **Objetivo**: Controlar cuándo los cambios se hacen públicos.
* **Responsabilidad**: Programar lanzamientos y previsualizar borradores de forma aislada.

### 25. Backup & Version History (Historial de Cambios)
* **Objetivo**: Prevenir pérdidas de información en el sitio.
* **Responsabilidad**: Generar respaldos y permitir la restauración de snapshots estables.

### 26. AI Assistant (Asistente Inteligente de Negocios)
* **Objetivo**: Proveer diagnósticos y optimización inteligente proactiva a nivel de negocio y contenido.
* **Responsabilidad**: Realizar inspecciones automáticas periódicas e implementar la acción "Optimización Inteligente" de un clic, guiando directamente a la administradora al elemento que requiere atención y sugiriendo redacciones.
