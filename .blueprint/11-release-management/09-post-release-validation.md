# Validación Post-Lanzamiento (09-post-release-validation.md)

Este documento detalla el plan de verificación rápida en vivo que debe ejecutarse inmediatamente después de que el despliegue se reporte como exitoso en producción.

---

## Escenarios de Validación Inmediata

* **[ ] Acceso Público**: Carga de la página de inicio (Homepage), visualización del catálogo de la tienda y páginas de detalles de productos.
* **[ ] Compra en Vivo (Simulado)**: Ejecución de un checkout completo (One-Step Checkout) con una joya de prueba para validar que la transacción en Supabase reste stock y se guarde correctamente.
* **[ ] Visual Builder (Experience Studio)**: Inicio de sesión en `/admin/studio` e ingreso al constructor visual, realizando una micro-modificación temporal de color para validar el canal `postMessage` y el guardado de borradores.
* **[ ] SEO y Assets**: Carga del archivo `/sitemap.xml` y reproducción del bucle de video en la pasarela móvil.
* **[ ] Modos de Luz**: Conmutar de modo claro a oscuro en celular y verificar legibilidad.
