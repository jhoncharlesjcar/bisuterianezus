# Plan de Lanzamientos y Versiones (02-release-plan.md)

Este documento define la estrategia de integración, empaquetado de software, uso de flags de características (Feature Flags) y criterios de éxito de despliegue para cada incremento en la plataforma de **Nezus Bisutería**.

---

## 1. Calendario Estratégico de Lanzamientos

La progresión de despliegues asegura que las funcionalidades críticas de seguridad se integren en primer lugar, reduciendo el riesgo operacional a medida que incorporamos interactividad y herramientas CMS avanzadas.

| Versión | Denominación Comercial | Épicas Incluidas | Estrategia de Despliegue | Criterio de Éxito Comercial |
| :--- | :--- | :--- | :--- | :--- |
| **v2.1** | *Integrity & Security Core* | Epic 10 (Base), Seguridad API, RLS | Despliegue directo a producción tras tests automáticos. | Cero vulnerabilidades relacionales de datos. |
| **v2.2** | *Experience Studio Release* | Epic 1 (CMS), Epic 2 (Parcial) | Habilitado en entorno de desarrollo; producción bajo Feature Flag de administrador. | 100% de autonomía en la maquetación de banners estacionales. |
| **v2.3** | *Marketing & Promotion Engine* | Epic 9 (Campañas), Epic 5 (Parcial) | Canales beta para administradores; despliegue incremental. | Incremento proyectado de 15% en compras mediante cupones. |
| **v2.4** | *Cinematic Video Experience* | Epic 4 (Video Commerce) | Activación en páginas específicas; verificación de LCP en el Edge. | Reducción de tasa de rebote en móviles (Bounce Rate) en un 10%. |
| **v2.5** | *Organic Search SEO Pack* | Epic 6 (SEO Platform) | Crawl gradual de sitemaps. | Incremento de clics orgánicos en Google Search Console. |
| **v3.0** | *Luxury Commerce Platform* | Epic 2, 3, 5, 7, 8 (Consolidación) | Lanzamiento con redirección progresiva (Canary Release). | Embudo de compra fluido en menos de 15 segundos. |

---

## 2. Gestión de Feature Flags

Para desacoplar los despliegues de código de los lanzamientos funcionales y mitigar riesgos en producción, implementamos banderas de características (Feature Flags):

```
┌────────────────────────────────────────────────────────┐
│             Configuración del Servidor (.env)          │
├────────────────────────────────────────────────────────┤
│ FEATURE_FLAG_EXPERIENCE_STUDIO=true/false              │
│ FEATURE_FLAG_COUPONS=true/false                        │
│ FEATURE_FLAG_VIDEO_COMMERCE=true/false                 │
└────────────────────────────────────────────────────────┘
```

* **Experience Studio (CMS)**: Habilitado únicamente para cuentas de administración verificadas mediante middleware del servidor. La tienda del cliente público ignora la lógica de renderizado del constructor.
* **Cupones**: Mantener inactivo en el checkout de producción hasta completar la auditoría de concurrencia. La caja de introducción de código del checkout se oculta condicionalmente en el DOM.
* **Video Commerce**: El Lazy Video Player inyecta el video solo si la bandera correspondiente está activa en el archivo de entornos del servidor, sirviendo la imagen poster como fallback permanente en caso contrario.

---

## 3. Protocolo de Rollback (Retirada de Emergencia)

Si una versión introducida en producción causa degradación crítica de servicios, pérdida financiera o fallas de navegación:

1. **Gatillo de Rollback**:
   * Tasa de errores en APIs `/api/orders` > 1% en un intervalo de 5 minutos.
   * Caída de rendimiento de carga en móviles (LCP > 4 segundos).
   * Errores de renderizado del catálogo en vivo (500 Internal Server Error).
2. **Procedimiento de Reversión**:
   * Desactivación inmediata mediante Feature Flags (sin redespliegue de servidores) si la falla está confinada a una nueva funcionalidad.
   * Rollback inmediato del commit de despliegue en la plataforma Edge (Vercel/Netlify) a la última versión estable (v2.x.y) en menos de 2 minutos.
   * Reversión de migraciones de base de datos a través de scripts de migración reversa SQL documentados y almacenados en el repositorio de control.
3. **Análisis Post-Mortem**:
   * Todo rollback exige un informe técnico que detalle la causa raíz, las pruebas omitidas en desarrollo y la acción correctiva preventiva antes del siguiente intento de despliegue.
