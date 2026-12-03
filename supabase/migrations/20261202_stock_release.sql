-- =============================================================================
-- INVENTARIO: devolver stock de pedidos cancelados y liberar reservas vencidas
-- Idempotente. Ejecutar completo en Supabase → SQL Editor.
--
-- Antes: el trigger decrement_stock descontaba stock al crear cada pedido y nada
-- lo devolvía (la migración 20260827_stock_reservation_system usaba una columna
-- "stock" inexistente y su trigger nunca se instaló). Cada pago abandonado dejaba
-- piezas marcadas como agotadas para siempre.
--
-- Ahora:
--   1. Cancelar un pedido (desde el admin o automáticamente) devuelve su stock
--      una sola vez (orders.stock_released evita devolverlo dos veces).
--   2. Eliminar un pedido pendiente también devuelve su stock.
--   3. Los pedidos con tarjeta (Izypay) reservan stock 60 min; si no se pagan,
--      se cancelan solos y el stock vuelve.
--   4. Los pedidos por WhatsApp / Yape / Transferencia / Contra entrega NO caducan
--      solos (el pago se coordina a mano): al cancelarlos en el admin, el stock vuelve.
-- =============================================================================

-- 0. Limpieza de la versión rota anterior
DROP FUNCTION IF EXISTS public.handle_order_item_stock() CASCADE;
DROP FUNCTION IF EXISTS public.release_expired_stock_reservations();

-- 1. Columnas de control
ALTER TABLE public.orders ADD COLUMN IF NOT EXISTS reserved_until TIMESTAMPTZ;
ALTER TABLE public.orders ADD COLUMN IF NOT EXISTS stock_released BOOLEAN NOT NULL DEFAULT false;

CREATE INDEX IF NOT EXISTS idx_orders_expiring_reservations
    ON public.orders (reserved_until)
    WHERE status = 'pending' AND payment_status = 'pending' AND reserved_until IS NOT NULL;

-- 2. Devuelve al inventario las unidades de un pedido (una sola vez por pedido)
CREATE OR REPLACE FUNCTION public.restock_order_items(p_order_id UUID, p_note TEXT DEFAULT NULL)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
    v_item RECORD;
    v_after INTEGER;
BEGIN
    -- Marca atómica: si ya se devolvió, no hace nada
    UPDATE public.orders
    SET stock_released = true
    WHERE id = p_order_id AND stock_released = false;

    IF NOT FOUND THEN
        RETURN;
    END IF;

    FOR v_item IN
        SELECT product_id, SUM(quantity)::INTEGER AS quantity
        FROM public.order_items
        WHERE order_id = p_order_id AND product_id IS NOT NULL
        GROUP BY product_id
    LOOP
        UPDATE public.products
        SET stock_quantity = stock_quantity + v_item.quantity,
            -- Solo reactiva la venta si el producto se había agotado por ventas;
            -- respeta un producto que el admin desactivó a propósito con stock > 0.
            in_stock = CASE WHEN stock_quantity <= 0 THEN true ELSE in_stock END,
            updated_at = NOW()
        WHERE id = v_item.product_id
        RETURNING stock_quantity INTO v_after;

        IF v_after IS NOT NULL THEN
            INSERT INTO public.inventory_logs (product_id, quantity_change, quantity_after, reason, notes)
            VALUES (
                v_item.product_id,
                v_item.quantity,
                v_after,
                'restock',
                COALESCE(p_note, 'Stock devuelto por pedido cancelado')
            );
        END IF;
    END LOOP;
END;
$$;

REVOKE ALL ON FUNCTION public.restock_order_items(UUID, TEXT) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.restock_order_items(UUID, TEXT) TO service_role;

-- 3. Trigger: al pasar un pedido a "cancelled", devolver su stock
CREATE OR REPLACE FUNCTION public.restock_on_order_cancel()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
    IF NEW.status = 'cancelled' AND OLD.status IS DISTINCT FROM 'cancelled' THEN
        PERFORM public.restock_order_items(NEW.id, 'Stock devuelto: pedido ' || NEW.order_number || ' cancelado');
        NEW.reserved_until := NULL;
    END IF;
    RETURN NEW;
END;
$$;

-- BEFORE UPDATE para poder limpiar reserved_until en la misma fila
DROP TRIGGER IF EXISTS restock_on_order_cancel ON public.orders;
CREATE TRIGGER restock_on_order_cancel
    BEFORE UPDATE OF status ON public.orders
    FOR EACH ROW EXECUTE FUNCTION public.restock_on_order_cancel();

-- 4. Trigger: al eliminar un pedido que seguía pendiente, devolver su stock
--    (BEFORE DELETE: los order_items todavía existen; se borran luego en cascada)
CREATE OR REPLACE FUNCTION public.restock_on_pending_order_delete()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
    IF OLD.status = 'pending' THEN
        PERFORM public.restock_order_items(OLD.id, 'Stock devuelto: pedido ' || OLD.order_number || ' eliminado');
    END IF;
    RETURN OLD;
END;
$$;

DROP TRIGGER IF EXISTS restock_on_pending_order_delete ON public.orders;
CREATE TRIGGER restock_on_pending_order_delete
    BEFORE DELETE ON public.orders
    FOR EACH ROW EXECUTE FUNCTION public.restock_on_pending_order_delete();

-- 5. Trigger: los pedidos con tarjeta reservan stock 60 minutos
CREATE OR REPLACE FUNCTION public.set_card_payment_reservation()
RETURNS TRIGGER
LANGUAGE plpgsql
SET search_path = public
AS $$
BEGIN
    IF NEW.payment_method = 'izypay' AND COALESCE(NEW.payment_status, 'pending') = 'pending' THEN
        NEW.reserved_until := NOW() + INTERVAL '60 minutes';
    END IF;
    RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS set_card_payment_reservation ON public.orders;
CREATE TRIGGER set_card_payment_reservation
    BEFORE INSERT ON public.orders
    FOR EACH ROW EXECUTE FUNCTION public.set_card_payment_reservation();

-- 6. Cancela las reservas de tarjeta vencidas (el trigger del punto 3 devuelve el stock)
CREATE OR REPLACE FUNCTION public.release_expired_stock_reservations()
RETURNS INTEGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
    v_count INTEGER;
BEGIN
    WITH expired AS (
        SELECT id
        FROM public.orders
        WHERE status = 'pending'
          AND payment_status = 'pending'
          AND reserved_until IS NOT NULL
          AND reserved_until < NOW()
        FOR UPDATE SKIP LOCKED
    )
    UPDATE public.orders o
    SET status = 'cancelled',
        notes = COALESCE(NULLIF(o.notes, '') || E'\n', '') || 'Cancelado automáticamente: el pago con tarjeta no se completó a tiempo.'
    FROM expired
    WHERE o.id = expired.id;

    GET DIAGNOSTICS v_count = ROW_COUNT;
    RETURN v_count;
END;
$$;

REVOKE ALL ON FUNCTION public.release_expired_stock_reservations() FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.release_expired_stock_reservations() TO service_role;

-- 7. Ejecutar la liberación cada 10 minutos con pg_cron (incluido en Supabase).
--    La app también la ejecuta antes de crear cada pedido, como respaldo.
CREATE EXTENSION IF NOT EXISTS pg_cron WITH SCHEMA pg_catalog;

SELECT cron.unschedule(jobid) FROM cron.job WHERE jobname = 'nezus-release-expired-stock';
SELECT cron.schedule(
    'nezus-release-expired-stock',
    '*/10 * * * *',
    $$SELECT public.release_expired_stock_reservations()$$
);
