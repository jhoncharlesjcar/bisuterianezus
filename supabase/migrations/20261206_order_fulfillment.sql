-- =============================================================================
-- PEDIDOS: archivo en vez de borrado, transportista y fechas de envío/entrega
-- Idempotente. Ejecutar completo en Supabase → SQL Editor ANTES de desplegar.
--
-- - archived_at: el panel ya no borra pedidos (se pierde historial contable, de
--   reclamaciones y de stock); los archiva. Solo entregados o cancelados.
-- - carrier (ya existía en el esquema) / shipped_at / delivered_at: seguimiento visible.
-- - Las transiciones de estado se validan en el panel y también aquí, para que ningún
--   cliente de la API pueda, por ejemplo, reabrir un pedido cancelado (su stock ya
--   se devolvió) o cancelar uno ya enviado.
-- =============================================================================

ALTER TABLE public.orders
    ADD COLUMN IF NOT EXISTS archived_at TIMESTAMPTZ,
    ADD COLUMN IF NOT EXISTS carrier VARCHAR(100),
    ADD COLUMN IF NOT EXISTS shipped_at TIMESTAMPTZ,
    ADD COLUMN IF NOT EXISTS delivered_at TIMESTAMPTZ;

CREATE INDEX IF NOT EXISTS idx_orders_not_archived
    ON public.orders (created_at DESC) WHERE archived_at IS NULL;

CREATE OR REPLACE FUNCTION public.enforce_order_status_transition()
RETURNS TRIGGER
LANGUAGE plpgsql
SET search_path = public
AS $$
BEGIN
    IF NEW.status IS NOT DISTINCT FROM OLD.status THEN
        RETURN NEW;
    END IF;

    IF NOT (
        (OLD.status = 'pending'    AND NEW.status IN ('processing', 'cancelled')) OR
        (OLD.status = 'processing' AND NEW.status IN ('shipped', 'cancelled')) OR
        (OLD.status = 'shipped'    AND NEW.status = 'delivered') OR
        -- A card payment confirmed after the reservation expired: the payment flow
        -- reopens the order (with a note to check stock). Never from the panel.
        (OLD.status = 'cancelled'  AND NEW.status = 'processing'
            AND NEW.payment_status = 'paid' AND OLD.payment_status IS DISTINCT FROM 'paid')
    ) THEN
        RAISE EXCEPTION 'Cambio de estado no permitido: % → %', OLD.status, NEW.status
            USING ERRCODE = 'check_violation';
    END IF;

    IF NEW.status = 'shipped' AND NEW.shipped_at IS NULL THEN
        NEW.shipped_at := now();
    END IF;
    IF NEW.status = 'delivered' AND NEW.delivered_at IS NULL THEN
        NEW.delivered_at := now();
    END IF;

    RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS enforce_order_status_transition ON public.orders;
CREATE TRIGGER enforce_order_status_transition
    BEFORE UPDATE OF status ON public.orders
    FOR EACH ROW EXECUTE FUNCTION public.enforce_order_status_transition();
