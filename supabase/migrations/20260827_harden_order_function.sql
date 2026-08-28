-- =========================================================================
-- FIX: Harden create_order_transactional RPC
-- 1. Use SET search_path = public
-- 2. REVOKE EXECUTE FROM PUBLIC
-- 3. Calculate subtotal and total inside the function securely
-- =========================================================================

-- Re-create the function with SET search_path and calculation logic
CREATE OR REPLACE FUNCTION create_order_transactional(
  order_payload jsonb,
  items_payload jsonb[]
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  new_order_id UUID;
  new_order_number VARCHAR(50);
  item_record jsonb;
  item_product_id UUID;
  item_quantity INTEGER;
  
  -- Price calculation variables
  prod_price DECIMAL(10, 2);
  prod_name VARCHAR(255);
  prod_image TEXT;
  
  calc_subtotal DECIMAL(10, 2) := 0;
  calc_discount DECIMAL(10, 2) := 0;
  calc_shipping DECIMAL(10, 2) := 0;
  calc_total DECIMAL(10, 2) := 0;

  resulting_order jsonb;
BEGIN
  -- We trust discount and shipping from the payload ONLY IF they were validated
  -- by the server-side API (since this is called via service role).
  -- But we MUST recalculate the subtotal by fetching real prices from DB.
  
  calc_discount := COALESCE((order_payload->>'discount_amount')::DECIMAL(10,2), 0);
  calc_shipping := COALESCE((order_payload->>'shipping_cost')::DECIMAL(10,2), 0);

  -- 1. Create the order record first (we will update subtotal and total later)
  INSERT INTO orders (
    user_id, order_number, status, 
    subtotal, discount_amount, shipping_cost, total, 
    shipping_full_name, shipping_phone, shipping_address_line1, shipping_address_line2, 
    shipping_city, shipping_state, shipping_postal_code, shipping_country, 
    payment_method, payment_status, notes, coupon_code
  ) VALUES (
    (order_payload->>'user_id')::UUID, order_payload->>'order_number', 'pending', 
    0, calc_discount, calc_shipping, 0, -- temporary 0s
    order_payload->>'shipping_full_name', order_payload->>'shipping_phone', 
    order_payload->>'shipping_address_line1', order_payload->>'shipping_address_line2', 
    order_payload->>'shipping_city', order_payload->>'shipping_state', 
    order_payload->>'shipping_postal_code', COALESCE(order_payload->>'shipping_country', 'Perú'), 
    order_payload->>'payment_method', 'pending', COALESCE(order_payload->>'notes', ''), 
    order_payload->>'coupon_code'
  )
  RETURNING id, order_number INTO new_order_id, new_order_number;

  -- 2. Insert items and sum up real prices
  FOREACH item_record IN ARRAY items_payload
  LOOP
    item_product_id := (item_record->>'product_id')::UUID;
    item_quantity := (item_record->>'quantity')::INTEGER;
    
    -- FETCH REAL PRICE FROM DB
    SELECT price, name, image_url INTO prod_price, prod_name, prod_image 
    FROM products WHERE id = item_product_id;
    
    IF prod_price IS NULL THEN
      RAISE EXCEPTION 'Producto % no encontrado', item_product_id;
    END IF;

    calc_subtotal := calc_subtotal + (prod_price * item_quantity);

    INSERT INTO order_items (
      order_id, product_id, product_name, product_image, quantity, unit_price, total_price
    ) VALUES (
      new_order_id, item_product_id, prod_name, prod_image, 
      item_quantity, prod_price, prod_price * item_quantity
    );
  END LOOP;

  -- 3. Calculate final total and update the order
  calc_total := GREATEST(0, calc_subtotal - calc_discount + calc_shipping);

  UPDATE orders 
  SET subtotal = calc_subtotal, total = calc_total
  WHERE id = new_order_id;

  -- 4. Return the resulting order identifiers
  SELECT json_build_object(
    'id', new_order_id,
    'order_number', new_order_number,
    'total', calc_total
  )::jsonb INTO resulting_order;

  RETURN resulting_order;
END;
$$;

-- REVOKE execute from everyone except service_role
REVOKE EXECUTE ON FUNCTION create_order_transactional FROM PUBLIC;
REVOKE EXECUTE ON FUNCTION create_order_transactional FROM anon;
REVOKE EXECUTE ON FUNCTION create_order_transactional FROM authenticated;
GRANT EXECUTE ON FUNCTION create_order_transactional TO service_role;
