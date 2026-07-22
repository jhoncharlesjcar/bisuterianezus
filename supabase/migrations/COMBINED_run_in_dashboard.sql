-- =============================================================================
-- MIGRACIÓN COMBINADA: Transacciones Atómicas + Shipping Email
-- Ejecutar en: Supabase Dashboard → SQL Editor → New Query → Pegar y Run
-- =============================================================================

-- =========================================================================
-- 1. TRIGGER: Decrementar stock al insertar order_items
-- =========================================================================

CREATE OR REPLACE FUNCTION decrement_stock_on_order()
RETURNS TRIGGER AS $$
DECLARE
  current_stock INTEGER;
  prod_name VARCHAR(255);
BEGIN
  -- Lock the product row to prevent concurrent purchase race conditions
  SELECT stock_quantity, name INTO current_stock, prod_name
  FROM public.products
  WHERE id = NEW.product_id
  FOR UPDATE;

  IF current_stock IS NULL THEN
    RAISE EXCEPTION 'Producto con ID % no encontrado en catálogo.', NEW.product_id
      USING ERRCODE = 'P0002';
  END IF;

  IF current_stock < NEW.quantity THEN
    RAISE EXCEPTION 'Stock insuficiente para "%" (disponible: %, solicitado: %)', 
      prod_name, current_stock, NEW.quantity
      USING ERRCODE = '23514';
  END IF;

  UPDATE public.products
  SET stock_quantity = stock_quantity - NEW.quantity,
      in_stock = (stock_quantity - NEW.quantity > 0)
  WHERE id = NEW.product_id;

  INSERT INTO public.inventory_logs (product_id, quantity_change, quantity_after, reason, notes)
  VALUES (
    NEW.product_id,
    -NEW.quantity,
    current_stock - NEW.quantity,
    'sale',
    'Venta automatizada por checkout'
  );

  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS decrement_stock ON public.order_items;
CREATE TRIGGER decrement_stock 
  AFTER INSERT ON public.order_items
  FOR EACH ROW EXECUTE FUNCTION decrement_stock_on_order();


-- =========================================================================
-- 2. ADD COLUMN: shipping_email en orders
-- =========================================================================

ALTER TABLE public.orders ADD COLUMN IF NOT EXISTS shipping_email VARCHAR(255);


-- =========================================================================
-- 3. RPC: create_order_transactional (con soporte shipping_email)
-- =========================================================================

CREATE OR REPLACE FUNCTION create_order_transactional(
  order_payload jsonb,
  items_payload jsonb[]
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  new_order_id UUID;
  new_order_number VARCHAR(50);
  item_record jsonb;
  item_product_id UUID;
  item_quantity INTEGER;
  prod_price DECIMAL(10, 2);
  prod_name VARCHAR(255);
  prod_image TEXT;
  resulting_order jsonb;
BEGIN
  -- 1. Insert the primary order record
  INSERT INTO public.orders (
    user_id,
    order_number,
    status,
    subtotal,
    discount_amount,
    shipping_cost,
    total,
    shipping_full_name,
    shipping_phone,
    shipping_email,
    shipping_address_line1,
    shipping_address_line2,
    shipping_city,
    shipping_state,
    shipping_postal_code,
    shipping_country,
    payment_method,
    payment_status,
    notes,
    coupon_code
  ) VALUES (
    (order_payload->>'user_id')::UUID,
    order_payload->>'order_number',
    'pending',
    (order_payload->>'subtotal')::DECIMAL(10,2),
    COALESCE((order_payload->>'discount_amount')::DECIMAL(10,2), 0),
    COALESCE((order_payload->>'shipping_cost')::DECIMAL(10,2), 0),
    (order_payload->>'total')::DECIMAL(10,2),
    order_payload->>'shipping_full_name',
    order_payload->>'shipping_phone',
    order_payload->>'shipping_email',
    order_payload->>'shipping_address_line1',
    order_payload->>'shipping_address_line2',
    order_payload->>'shipping_city',
    order_payload->>'shipping_state',
    order_payload->>'shipping_postal_code',
    COALESCE(order_payload->>'shipping_country', 'Perú'),
    order_payload->>'payment_method',
    'pending',
    COALESCE(order_payload->>'notes', ''),
    order_payload->>'coupon_code'
  )
  RETURNING id, order_number INTO new_order_id, new_order_number;

  -- 2. Insert order items (triggers decrement_stock_on_order for each item)
  FOREACH item_record IN ARRAY items_payload
  LOOP
    item_product_id := (item_record->>'product_id')::UUID;
    item_quantity := (item_record->>'quantity')::INTEGER;
    prod_price := (item_record->>'unit_price')::DECIMAL(10,2);
    prod_name := item_record->>'product_name';
    prod_image := item_record->>'product_image';

    INSERT INTO public.order_items (
      order_id,
      product_id,
      product_name,
      product_image,
      quantity,
      unit_price,
      total_price
    ) VALUES (
      new_order_id,
      item_product_id,
      prod_name,
      prod_image,
      item_quantity,
      prod_price,
      prod_price * item_quantity
    );
  END LOOP;

  -- 3. Return success payload
  resulting_order := jsonb_build_object(
    'id', new_order_id,
    'order_number', new_order_number
  );

  RETURN resulting_order;
END;
$$;
