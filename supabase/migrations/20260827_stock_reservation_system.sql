-- =====================================================
-- FIX: Redesign inventory to use temporary reservations
-- instead of permanent deductions before payment.
-- =====================================================

-- 1. Add reserved_until to orders
ALTER TABLE orders ADD COLUMN IF NOT EXISTS reserved_until TIMESTAMP WITH TIME ZONE;

-- 2. Modify the trigger that deducts stock
-- Wait, the trigger is actually applied to order_items in Supabase.
-- Let's replace it with a function that just reserves stock for 30 minutes.

CREATE OR REPLACE FUNCTION handle_order_item_stock()
RETURNS TRIGGER AS $$
DECLARE
    v_order_status VARCHAR;
BEGIN
    -- Only handle reservations on INSERT
    IF (TG_OP = 'INSERT') THEN
        -- Check if the order is in pending status (which means it's unpaid)
        SELECT status INTO v_order_status FROM orders WHERE id = NEW.order_id;
        
        IF v_order_status = 'pending' THEN
            -- Deduct stock temporarily (we will add a cron job to release it if not paid)
            UPDATE products
            SET stock = stock - NEW.quantity
            WHERE id = NEW.product_id AND stock >= NEW.quantity;
            
            IF NOT FOUND THEN
                RAISE EXCEPTION 'Stock insuficiente para el producto %', NEW.product_id
                USING ERRCODE = '23514';
            END IF;
            
            -- Set the reservation timeout on the order (30 minutes)
            UPDATE orders 
            SET reserved_until = NOW() + INTERVAL '30 minutes'
            WHERE id = NEW.order_id;
        END IF;
    END IF;
    
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- 3. Create a function to release expired reservations
CREATE OR REPLACE FUNCTION release_expired_stock_reservations()
RETURNS void AS $$
DECLARE
    v_order RECORD;
    v_item RECORD;
BEGIN
    -- Find all pending orders where the reservation has expired
    FOR v_order IN 
        SELECT id FROM orders 
        WHERE status = 'pending' AND payment_status = 'pending' AND reserved_until < NOW()
    LOOP
        -- Revert stock for each item in the order
        FOR v_item IN SELECT product_id, quantity FROM order_items WHERE order_id = v_order.id
        LOOP
            UPDATE products
            SET stock = stock + v_item.quantity
            WHERE id = v_item.product_id;
        END LOOP;
        
        -- Mark the order as cancelled due to timeout
        UPDATE orders 
        SET status = 'cancelled', 
            reserved_until = NULL,
            notes = COALESCE(notes || CHR(10), '') || 'Cancelado automáticamente: tiempo de pago agotado.'
        WHERE id = v_order.id;
    END LOOP;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
