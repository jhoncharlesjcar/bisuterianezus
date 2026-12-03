-- =============================================================================
-- ENVÍOS Y PAGOS EN EL CMS (Panel → Configuración → Envíos y pagos)
-- Una sola fuente para el umbral de envío gratis y el costo de envío (checkout,
-- carrito, header, ficha de producto y validación del servidor), y para los datos
-- de Yape/Plin y transferencia que ve el cliente al elegir esos métodos.
-- Idempotente. Ejecutar completo en Supabase → SQL Editor.
-- =============================================================================

ALTER TABLE public.site_config
    ADD COLUMN IF NOT EXISTS free_shipping_threshold NUMERIC(10, 2) NOT NULL DEFAULT 100
        CHECK (free_shipping_threshold >= 0),
    ADD COLUMN IF NOT EXISTS shipping_cost NUMERIC(10, 2) NOT NULL DEFAULT 10
        CHECK (shipping_cost >= 0),
    ADD COLUMN IF NOT EXISTS yape_number TEXT,
    ADD COLUMN IF NOT EXISTS yape_holder TEXT,
    ADD COLUMN IF NOT EXISTS bank_transfer_details TEXT;

-- Garantiza que exista la fila única de configuración
INSERT INTO public.site_config (id)
SELECT gen_random_uuid()
WHERE NOT EXISTS (SELECT 1 FROM public.site_config);
