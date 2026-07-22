-- Migration: Add shipping_email to orders table and update transactional RPC
-- Date: 2026-07-21

-- 1. Add shipping_email column if not exists
ALTER TABLE public.orders ADD COLUMN IF NOT EXISTS shipping_email VARCHAR(255);

-- 2. Re-create the create_order_transactional function with shipping_email support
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
    shipping_email, -- Added column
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
    order_payload->>'shipping_email', -- Added parameter mapping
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

  -- 2. Insert order items (this triggers decrement_stock_on_order for each item)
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
      (prod_price * item_quantity)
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
