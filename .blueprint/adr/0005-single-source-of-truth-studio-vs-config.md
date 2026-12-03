# ADR 0005: Una Sola Fuente por Dato entre Experience Studio y Configuración (0005-single-source-of-truth-studio-vs-config.md)

* **Estado**: Aprobado
* **Fecha**: 2026-09-23
* **Contexto**: El Hero, las Promociones, las categorías destacadas, el SEO y los datos de contacto se podían editar en dos lugares (tablas o APIs antiguas y el Experience Studio). En tiempo de ejecución una fuente pisaba a la otra sin avisar: por ejemplo, si `home_banners` tenía filas, los cambios del Hero en el Studio no se veían.

---

## Decisión de Arquitectura

Cada dato visible tiene un único dueño:

* **Experience Studio** es dueño de todo lo visual y editorial: tema, header, hero, categorías destacadas, promociones, secciones, animaciones, diseño del footer, SEO global, analíticas y páginas dinámicas.
* **Panel → Configuración** (`site_config`) es dueño de los datos del negocio: WhatsApp, email, dirección, redes, barra de anuncios, popup y textos legales.

Se eliminaron las rutas y los datos duplicados: `/api/admin/banners`, `/api/admin/promotions`, `lib/promotions-cms.json`, el `PUT` de categorías destacadas y los campos de SEO, logo, favicon y contacto duplicados.

---

## Justificación y Consecuencias

* **Ventajas (Pros)**:
  * Lo que la administradora edita es exactamente lo que ve el cliente; no hay prioridades ocultas entre fuentes.
  * Menos superficie de API y menos código que mantener.
* **Desventajas (Contras)**:
  * Las tablas `home_banners` y `home_promotions` quedan huérfanas hasta que se eliminen manualmente (el `DROP` está comentado en `20260923_production_readiness.sql`).
