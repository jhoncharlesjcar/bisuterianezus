# 💎 Plan Maestro de Implementación: CMS Nezus Admin

Este documento detalla la hoja de ruta para la transformación total del panel administrativo de Nezus en un sistema de gestión de contenido (CMS) autónomo y profesional.

---

## 🛠️ Fase 1: Infraestructura y Brand Identity
**Objetivo**: Establecer el núcleo de configuración global y eliminar errores de navegación.

- [x] **Módulo de Configuración (`/admin/config`)**:
    - Creación de la página física y rutas API correspondientes.
    - Implementación de controles para:
        - **Identidad**: Subida de Logo (Header/Footer) y Favicon.
        - **Contacto**: Edición de número de WhatsApp, Email de soporte y dirección física.
        - **Redes Sociales**: Enlaces a Instagram, Facebook y TikTok.
- [x] **Editor de Textos Legales**:
    - Integración de un editor (Rich Text) para Políticas de Envío, Reembolsos y Términos.

## 🎨 Fase 2: Home CMS & Experience Builder
**Objetivo**: Controlar la estética de la tienda desde el panel.

- [x] **Hero Section Manager**:
    - Control de imagen de fondo, título principal, subtítulo y texto del botón.
- [x] **Categorías Destacadas**:
    - Selector dinámico para definir qué 3 categorías aparecen en la Home.
- [x] **Banners de Temporada**:
    - Sistema para activar/desactivar promociones visuales en la página principal y controlar cronómetros de cuenta regresiva.

## 📈 Fase 3: Analítica y Business Intelligence
**Objetivo**: Convertir datos en decisiones de negocio.

- [ ] **Dashboard de Métricas**:
    - Gráficos de ingresos (Chart.js / Recharts).
    - Reporte de pedidos por estado (Pendientes vs Completados).
- [ ] **Top Ventas**:
    - Ranking de productos más exitosos con fotos y total vendido.

## 🔍 Fase 4: SEO Suite & Marketing Avanzado
**Objetivo**: Mejorar el posicionamiento orgánico y ventas recurrentes.

- [ ] **SEO Centralizado**:
    - Campos `Meta Title` y `Meta Description` en la edición de cada producto.
    - Sitemap generator automático.
- [ ] **Gestión de Cupones Pro**:
    - Filtros por categoría, fecha de inicio/fin y uso único por cliente.
- [ ] **Pop-up Manager**:
    - Constructor de ventanas emergentes para suscripción al Newsletter.

## 🛡️ Fase 5: Seguridad y Auditoría de Inventario
**Objetivo**: Garantizar la integridad de los datos.

- [ ] **Audit Logs**:
    - Registro histórico de cambios de precios y stock.
- [ ] **Notificaciones Push Admin**:
    - Alertas internas para pedidos nuevos y stock bajo.

---

## 🏁 Requerimientos de Inicio
1. **Autorización del cliente** para proceder con la **Fase 1**.
2. **Revisión de esquemas de base de datos** para asegurar que las nuevas tablas de configuración soporten multilingüismo (opcional a futuro).

---
*Documento generado por el equipo de ingeniería senior.*
