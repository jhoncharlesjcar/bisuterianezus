-- =============================================================================
-- SPRINT 4: ficha técnica de la pieza y empaque de regalo
-- Idempotente. Ejecutar completo en Supabase → SQL Editor.
--
-- - products.details: ficha técnica editable en el panel
--   { "material", "finish" (baño), "dimensions", "weight", "closure", "care" }
-- - orders.gift_wrap / gift_message / gift_wrap_price: empaque de regalo y mensaje para la
--   tarjeta, elegidos en el checkout y visibles en el pedido del panel.
-- - site_config.gift_wrap_enabled / gift_wrap_price: la tienda decide si lo ofrece y a
--   qué precio (Configuración → Envíos y pagos). Apagado por defecto.
-- =============================================================================

ALTER TABLE public.products
    ADD COLUMN IF NOT EXISTS details JSONB NOT NULL DEFAULT '{}'::jsonb;

DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'products_details_is_object') THEN
        ALTER TABLE public.products
            ADD CONSTRAINT products_details_is_object CHECK (jsonb_typeof(details) = 'object');
    END IF;
END $$;

ALTER TABLE public.orders
    ADD COLUMN IF NOT EXISTS gift_wrap BOOLEAN NOT NULL DEFAULT false,
    ADD COLUMN IF NOT EXISTS gift_message TEXT,
    ADD COLUMN IF NOT EXISTS gift_wrap_price NUMERIC(10, 2) NOT NULL DEFAULT 0;

ALTER TABLE public.site_config
    ADD COLUMN IF NOT EXISTS gift_wrap_enabled BOOLEAN NOT NULL DEFAULT false,
    ADD COLUMN IF NOT EXISTS gift_wrap_price NUMERIC(10, 2) NOT NULL DEFAULT 0;

DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'orders_gift_message_length') THEN
        ALTER TABLE public.orders
            ADD CONSTRAINT orders_gift_message_length CHECK (gift_message IS NULL OR char_length(gift_message) <= 200);
    END IF;
END $$;
