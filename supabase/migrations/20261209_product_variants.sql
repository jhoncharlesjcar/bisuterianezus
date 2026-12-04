-- =============================================================================
-- SPRINT 8: variantes de producto (largo, talla, baño, color…)
-- Idempotente. Ejecutar completo en Supabase → SQL Editor.
--
-- - product_variants: cada opción de una pieza con su stock, su SKU y, si cambia,
--   su precio (vacío = el precio de la pieza).
-- - products.variant_label ("Largo", "Talla"…) y products.has_variants. Con variantes
--   activas, products.stock_quantity e in_stock pasan a ser la suma de sus variantes
--   (las listas, los filtros y los avisos de stock siguen funcionando igual).
-- - order_items.variant_id / variant_name: qué opción se compró.
-- - El pedido descuenta y devuelve stock de la variante elegida.
-- - create_order_transactional ahora también guarda shipping_email (la columna
--   existía pero la función nunca la llenaba) y suma el empaque de regalo al total
--   (antes quedaba fuera del total guardado).
-- =============================================================================

-- 1. Tabla de variantes ---------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.product_variants (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    product_id UUID NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
    name TEXT NOT NULL CHECK (char_length(btrim(name)) BETWEEN 1 AND 60),
    sku TEXT,
    price NUMERIC(10, 2) CHECK (price IS NULL OR price > 0),
    stock_quantity INTEGER NOT NULL DEFAULT 0 CHECK (stock_quantity >= 0),
    position INTEGER NOT NULL DEFAULT 0,
    is_active BOOLEAN NOT NULL DEFAULT true,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT product_variants_name_per_product UNIQUE (product_id, name)
);

CREATE INDEX IF NOT EXISTS idx_product_variants_product ON public.product_variants (product_id, position);
CREATE UNIQUE INDEX IF NOT EXISTS product_variants_sku_unique
    ON public.product_variants (lower(sku)) WHERE sku IS NOT NULL AND sku <> '';

ALTER TABLE public.products
    ADD COLUMN IF NOT EXISTS variant_label TEXT,
    ADD COLUMN IF NOT EXISTS has_variants BOOLEAN NOT NULL DEFAULT false;

ALTER TABLE public.order_items
    ADD COLUMN IF NOT EXISTS variant_id UUID REFERENCES public.product_variants(id) ON DELETE SET NULL,
    ADD COLUMN IF NOT EXISTS variant_name TEXT;

ALTER TABLE public.inventory_logs
    ADD COLUMN IF NOT EXISTS variant_id UUID;

-- 2. Acceso: la tienda lee las opciones activas; solo el panel las cambia ----------
ALTER TABLE public.product_variants ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Active variants are public" ON public.product_variants;
CREATE POLICY "Active variants are public" ON public.product_variants
    FOR SELECT USING (
        is_active
        OR EXISTS (SELECT 1 FROM public.admin_roles WHERE user_id = auth.uid())
    );

DROP POLICY IF EXISTS "Admins manage variants" ON public.product_variants;
CREATE POLICY "Admins manage variants" ON public.product_variants
    FOR ALL
    USING (EXISTS (SELECT 1 FROM public.admin_roles WHERE user_id = auth.uid()))
    WITH CHECK (EXISTS (SELECT 1 FROM public.admin_roles WHERE user_id = auth.uid()));

-- 3. El stock de la pieza es la suma de sus variantes activas ------------------------
CREATE OR REPLACE FUNCTION public.sync_product_variant_stock(p_product_id UUID)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
    v_count INTEGER;
    v_total INTEGER;
BEGIN
    SELECT COUNT(*), COALESCE(SUM(stock_quantity), 0)
    INTO v_count, v_total
    FROM public.product_variants
    WHERE product_id = p_product_id AND is_active;

    IF v_count > 0 THEN
        UPDATE public.products
        SET has_variants = true,
            stock_quantity = v_total,
            in_stock = v_total > 0,
            updated_at = NOW()
        WHERE id = p_product_id
          AND (has_variants IS DISTINCT FROM true OR stock_quantity IS DISTINCT FROM v_total OR in_stock IS DISTINCT FROM (v_total > 0));
    ELSE
        -- Sin variantes activas la pieza vuelve a llevar su propio stock (el último total)
        UPDATE public.products
        SET has_variants = false, updated_at = NOW()
        WHERE id = p_product_id AND has_variants;
    END IF;
END;
$$;

CREATE OR REPLACE FUNCTION public.on_product_variant_change()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
    IF TG_OP = 'DELETE' THEN
        PERFORM public.sync_product_variant_stock(OLD.product_id);
        RETURN OLD;
    END IF;
    IF TG_OP = 'UPDATE' AND NEW.product_id <> OLD.product_id THEN
        PERFORM public.sync_product_variant_stock(OLD.product_id);
    END IF;
    PERFORM public.sync_product_variant_stock(NEW.product_id);
    RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS product_variants_sync_stock ON public.product_variants;
CREATE TRIGGER product_variants_sync_stock
    AFTER INSERT OR UPDATE OR DELETE ON public.product_variants
    FOR EACH ROW EXECUTE FUNCTION public.on_product_variant_change();

-- 4. Descontar stock al vender: de la variante si la hay ----------------------------
CREATE OR REPLACE FUNCTION public.decrement_stock_on_order()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
    current_stock INTEGER;
    prod_name TEXT;
    prod_has_variants BOOLEAN;
BEGIN
    IF NEW.variant_id IS NOT NULL THEN
        SELECT v.stock_quantity, p.name || ' — ' || v.name
        INTO current_stock, prod_name
        FROM public.product_variants v
        JOIN public.products p ON p.id = v.product_id
        WHERE v.id = NEW.variant_id AND v.product_id = NEW.product_id
        FOR UPDATE OF v;

        IF current_stock IS NULL THEN
            RAISE EXCEPTION 'La opción elegida ya no está disponible.' USING ERRCODE = 'P0002';
        END IF;
        IF current_stock < NEW.quantity THEN
            RAISE EXCEPTION 'Stock insuficiente para "%" (disponible: %, solicitado: %)',
                prod_name, current_stock, NEW.quantity
                USING ERRCODE = '23514';
        END IF;

        UPDATE public.product_variants
        SET stock_quantity = stock_quantity - NEW.quantity, updated_at = NOW()
        WHERE id = NEW.variant_id;

        INSERT INTO public.inventory_logs (product_id, variant_id, quantity_change, quantity_after, reason, notes)
        VALUES (NEW.product_id, NEW.variant_id, -NEW.quantity, current_stock - NEW.quantity, 'sale', 'Venta automatizada por checkout');
        RETURN NEW;
    END IF;

    SELECT stock_quantity, name, has_variants
    INTO current_stock, prod_name, prod_has_variants
    FROM public.products
    WHERE id = NEW.product_id
    FOR UPDATE;

    IF current_stock IS NULL THEN
        RAISE EXCEPTION 'Producto con ID % no encontrado en catálogo.', NEW.product_id USING ERRCODE = 'P0002';
    END IF;
    IF prod_has_variants THEN
        RAISE EXCEPTION 'Elige una opción de "%" antes de comprar.', prod_name USING ERRCODE = '23514';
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
    VALUES (NEW.product_id, -NEW.quantity, current_stock - NEW.quantity, 'sale', 'Venta automatizada por checkout');

    RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS decrement_stock ON public.order_items;
CREATE TRIGGER decrement_stock
    AFTER INSERT ON public.order_items
    FOR EACH ROW EXECUTE FUNCTION public.decrement_stock_on_order();

-- 5. Devolver stock al cancelar: a la variante si la hay ----------------------------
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
        SELECT product_id, variant_id, SUM(quantity)::INTEGER AS quantity
        FROM public.order_items
        WHERE order_id = p_order_id AND product_id IS NOT NULL
        GROUP BY product_id, variant_id
    LOOP
        v_after := NULL;

        IF v_item.variant_id IS NOT NULL THEN
            UPDATE public.product_variants
            SET stock_quantity = stock_quantity + v_item.quantity, updated_at = NOW()
            WHERE id = v_item.variant_id
            RETURNING stock_quantity INTO v_after;
        END IF;

        IF v_after IS NULL THEN
            -- Sin variante (o la variante ya no existe): vuelve a la pieza
            UPDATE public.products
            SET stock_quantity = stock_quantity + v_item.quantity,
                -- Solo reactiva la venta si el producto se había agotado por ventas
                in_stock = CASE WHEN stock_quantity <= 0 THEN true ELSE in_stock END,
                updated_at = NOW()
            WHERE id = v_item.product_id AND NOT has_variants
            RETURNING stock_quantity INTO v_after;
        END IF;

        IF v_after IS NOT NULL THEN
            INSERT INTO public.inventory_logs (product_id, variant_id, quantity_change, quantity_after, reason, notes)
            VALUES (
                v_item.product_id,
                v_item.variant_id,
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

-- 6. Crear el pedido: precio real de la pieza o de la variante -----------------------
CREATE OR REPLACE FUNCTION public.create_order_transactional(
    order_payload JSONB,
    items_payload JSONB[]
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
    new_order_id UUID;
    new_order_number VARCHAR(50);
    item_record JSONB;
    item_product_id UUID;
    item_variant_id UUID;
    item_quantity INTEGER;

    prod_price NUMERIC(10, 2);
    prod_name TEXT;
    prod_image TEXT;
    var_name TEXT;
    var_price NUMERIC(10, 2);
    var_active BOOLEAN;

    calc_subtotal NUMERIC(10, 2) := 0;
    calc_discount NUMERIC(10, 2) := 0;
    calc_shipping NUMERIC(10, 2) := 0;
    calc_gift NUMERIC(10, 2) := 0;
    calc_total NUMERIC(10, 2) := 0;
BEGIN
    -- Descuento, envío y empaque ya los validó la API (se llama solo con service_role).
    -- El subtotal se recalcula siempre con los precios de la base.
    calc_discount := COALESCE((order_payload->>'discount_amount')::NUMERIC(10, 2), 0);
    calc_shipping := COALESCE((order_payload->>'shipping_cost')::NUMERIC(10, 2), 0);
    calc_gift := CASE WHEN COALESCE((order_payload->>'gift_wrap')::BOOLEAN, false)
                      THEN COALESCE((order_payload->>'gift_wrap_price')::NUMERIC(10, 2), 0)
                      ELSE 0 END;

    INSERT INTO public.orders (
        user_id, order_number, status,
        subtotal, discount_amount, shipping_cost, total,
        shipping_full_name, shipping_phone, shipping_email, shipping_address_line1, shipping_address_line2,
        shipping_city, shipping_state, shipping_postal_code, shipping_country,
        payment_method, payment_status, notes, coupon_code,
        gift_wrap, gift_message, gift_wrap_price
    ) VALUES (
        (order_payload->>'user_id')::UUID, order_payload->>'order_number', 'pending',
        0, calc_discount, calc_shipping, 0,
        order_payload->>'shipping_full_name', order_payload->>'shipping_phone', order_payload->>'shipping_email',
        order_payload->>'shipping_address_line1', order_payload->>'shipping_address_line2',
        order_payload->>'shipping_city', order_payload->>'shipping_state',
        order_payload->>'shipping_postal_code', COALESCE(order_payload->>'shipping_country', 'Perú'),
        order_payload->>'payment_method', 'pending', COALESCE(order_payload->>'notes', ''),
        order_payload->>'coupon_code',
        calc_gift > 0 OR COALESCE((order_payload->>'gift_wrap')::BOOLEAN, false),
        NULLIF(order_payload->>'gift_message', ''),
        calc_gift
    )
    RETURNING id, order_number INTO new_order_id, new_order_number;

    FOREACH item_record IN ARRAY items_payload
    LOOP
        item_product_id := (item_record->>'product_id')::UUID;
        item_variant_id := NULLIF(item_record->>'variant_id', '')::UUID;
        item_quantity := (item_record->>'quantity')::INTEGER;

        IF item_quantity IS NULL OR item_quantity < 1 THEN
            RAISE EXCEPTION 'Cantidad inválida';
        END IF;

        SELECT price, name, image_url INTO prod_price, prod_name, prod_image
        FROM public.products WHERE id = item_product_id;

        IF prod_price IS NULL THEN
            RAISE EXCEPTION 'Producto % no encontrado', item_product_id;
        END IF;

        var_name := NULL;
        IF item_variant_id IS NOT NULL THEN
            SELECT name, price, is_active INTO var_name, var_price, var_active
            FROM public.product_variants
            WHERE id = item_variant_id AND product_id = item_product_id;

            IF var_name IS NULL OR NOT var_active THEN
                RAISE EXCEPTION 'La opción elegida de "%" ya no está disponible.', prod_name USING ERRCODE = 'P0002';
            END IF;
            prod_price := COALESCE(var_price, prod_price);
        END IF;

        calc_subtotal := calc_subtotal + (prod_price * item_quantity);

        INSERT INTO public.order_items (
            order_id, product_id, variant_id, variant_name, product_name, product_image,
            quantity, unit_price, total_price
        ) VALUES (
            new_order_id, item_product_id, item_variant_id, var_name,
            CASE WHEN var_name IS NULL THEN prod_name ELSE prod_name || ' — ' || var_name END,
            prod_image, item_quantity, prod_price, prod_price * item_quantity
        );
    END LOOP;

    calc_total := GREATEST(0, calc_subtotal - calc_discount + calc_shipping + calc_gift);

    UPDATE public.orders
    SET subtotal = calc_subtotal, total = calc_total
    WHERE id = new_order_id;

    RETURN jsonb_build_object(
        'id', new_order_id,
        'order_number', new_order_number,
        'total', calc_total
    );
END;
$$;

REVOKE EXECUTE ON FUNCTION public.create_order_transactional(JSONB, JSONB[]) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.create_order_transactional(JSONB, JSONB[]) TO service_role;
