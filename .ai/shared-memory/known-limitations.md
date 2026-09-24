# known-limitations.md: Limitaciones Conocidas del Proyecto

Este documento describe las restricciones técnicas actuales del software.

---

## 🚧 Limitaciones de Ingeniería
* **Pila de Zustand**: No se pueden recuperar ediciones realizadas hace más de 20 interacciones de teclado a nivel local, requiriendo restaurar borradores previos.
* **Redirección WhatsApp**: Alta fricción transaccional por validación de pago humana (Yape/Plin). Requiere integraciones de pasarelas nativas en el mediano plazo.
* **Esquema de Base de Datos**: ~~La tabla `studio_pages` no posee un script SQL de creación~~. Resuelto el 2026-09-23 en `supabase/migrations/20260923_production_readiness.sql` (junto con `site_config`, `site_audit_logs` y `waitlist_signups`).

* **Publicaciones programadas**: el cron de Vercel corre una vez al día (00:00 UTC, plan Hobby); una publicación programada se aplica en esa ventana, no a la hora exacta.
* **Productos archivados**: no hay botón de restauración en el panel; se restauran desde Supabase.
* **Lista VIP**: se registra y se exporta a CSV desde el panel, pero el envío de avisos a los clientes es manual.
* **Pagos Izypay**: el flujo completo (retorno + IPN) requiere `IZYPAY_HMAC_KEY` y registrar la URL IPN en el Back Office; sin eso el pedido queda en `payment_status = pending`.
