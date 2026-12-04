-- =============================================================================
-- SPRINT 11: permisos por sección también en la base de datos
-- Idempotente. Ejecutar completo en Supabase → SQL Editor.
--
-- Desde el Sprint 7 la API del panel comprueba la sección de cada administrador
-- (Productos, Pedidos, Cupones…), pero las políticas RLS dejaban a cualquier fila de
-- admin_roles leer y cambiar todo: con su sesión, un administrador de Pedidos podía
-- editar productos o el Studio llamando directo a Supabase. Ahora cada política pide
-- la sección que corresponde, con las mismas reglas que lib/admin-access.ts:
--   - super_admin: todas las secciones.
--   - Mientras no haya ningún super_admin, todo administrador conserva acceso
--     completo (modo de arranque: nadie se queda fuera).
--   - admin: solo las secciones de admin_roles.permissions ("users" = Clientes).
--
-- También: is_admin() ya no da acceso por profiles.role (obsoleto); solo admin_roles.
-- Las lecturas públicas (productos activos, opciones activas) no cambian.
-- =============================================================================

-- 1. ¿El usuario actual tiene esta sección? ------------------------------------------
CREATE OR REPLACE FUNCTION public.admin_has_area(p_area TEXT)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
    SELECT EXISTS (
        SELECT 1
        FROM public.admin_roles r
        WHERE r.user_id = auth.uid()
          AND (
              r.role = 'super_admin'
              OR NOT EXISTS (SELECT 1 FROM public.admin_roles s WHERE s.role = 'super_admin')
              OR p_area = ANY (COALESCE(r.permissions, '{}'))
              OR (p_area = 'customers' AND 'users' = ANY (COALESCE(r.permissions, '{}')))
          )
    );
$$;

-- Las políticas públicas (p. ej. productos activos) la evalúan también para visitantes
REVOKE ALL ON FUNCTION public.admin_has_area(TEXT) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.admin_has_area(TEXT) TO anon, authenticated, service_role;

-- 2. is_admin(): solo admin_roles ------------------------------------------------------
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
    SELECT EXISTS (SELECT 1 FROM public.admin_roles WHERE user_id = auth.uid());
$$;

-- 3. Productos: catálogo, categorías y opciones ------------------------------------------
DROP POLICY IF EXISTS "Admins can manage categories" ON public.categories;
CREATE POLICY "Admins can manage categories" ON public.categories
    FOR ALL
    USING ((SELECT public.admin_has_area('products')))
    WITH CHECK ((SELECT public.admin_has_area('products')));

DROP POLICY IF EXISTS "Only active products are public" ON public.products;
CREATE POLICY "Only active products are public" ON public.products
    FOR SELECT
    USING (status = 'active' OR (SELECT public.admin_has_area('products')));

DROP POLICY IF EXISTS "Admins can insert products" ON public.products;
CREATE POLICY "Admins can insert products" ON public.products
    FOR INSERT
    WITH CHECK ((SELECT public.admin_has_area('products')));

DROP POLICY IF EXISTS "Admins can update products" ON public.products;
CREATE POLICY "Admins can update products" ON public.products
    FOR UPDATE
    USING ((SELECT public.admin_has_area('products')))
    WITH CHECK ((SELECT public.admin_has_area('products')));

DROP POLICY IF EXISTS "Admins can delete products" ON public.products;
CREATE POLICY "Admins can delete products" ON public.products
    FOR DELETE
    USING ((SELECT public.admin_has_area('products')));

DROP POLICY IF EXISTS "Active variants are public" ON public.product_variants;
CREATE POLICY "Active variants are public" ON public.product_variants
    FOR SELECT
    USING (is_active OR (SELECT public.admin_has_area('products')));

DROP POLICY IF EXISTS "Admins manage variants" ON public.product_variants;
CREATE POLICY "Admins manage variants" ON public.product_variants
    FOR ALL
    USING ((SELECT public.admin_has_area('products')))
    WITH CHECK ((SELECT public.admin_has_area('products')));

-- 4. Pedidos ------------------------------------------------------------------------------
DROP POLICY IF EXISTS "Admins can view all orders" ON public.orders;
CREATE POLICY "Admins can view all orders" ON public.orders
    FOR SELECT
    USING ((SELECT public.admin_has_area('orders')));

DROP POLICY IF EXISTS "Admins can update orders" ON public.orders;
CREATE POLICY "Admins can update orders" ON public.orders
    FOR UPDATE
    USING ((SELECT public.admin_has_area('orders')))
    WITH CHECK ((SELECT public.admin_has_area('orders')));

DROP POLICY IF EXISTS "Admins can view all order items" ON public.order_items;
CREATE POLICY "Admins can view all order items" ON public.order_items
    FOR SELECT
    USING ((SELECT public.admin_has_area('orders')));

-- 5. Cupones ------------------------------------------------------------------------------
DROP POLICY IF EXISTS "Admins can manage coupons" ON public.coupons;
CREATE POLICY "Admins can manage coupons" ON public.coupons
    FOR ALL
    USING ((SELECT public.admin_has_area('coupons')))
    WITH CHECK ((SELECT public.admin_has_area('coupons')));

DROP POLICY IF EXISTS "Admins can view all coupon usage" ON public.coupon_usage;
CREATE POLICY "Admins can view all coupon usage" ON public.coupon_usage
    FOR SELECT
    USING ((SELECT public.admin_has_area('coupons')));

-- 6. Reseñas ------------------------------------------------------------------------------
DROP POLICY IF EXISTS "Admins can manage all reviews" ON public.reviews;
CREATE POLICY "Admins can manage all reviews" ON public.reviews
    FOR ALL
    USING ((SELECT public.admin_has_area('reviews')))
    WITH CHECK ((SELECT public.admin_has_area('reviews')));

-- 7. Clientes -----------------------------------------------------------------------------
DROP POLICY IF EXISTS "Admins can view all profiles" ON public.profiles;
CREATE POLICY "Admins can view all profiles" ON public.profiles
    FOR SELECT
    USING ((SELECT public.admin_has_area('customers')));

-- 8. Reclamaciones ------------------------------------------------------------------------
DROP POLICY IF EXISTS "Admins read complaints" ON public.complaints;
CREATE POLICY "Admins read complaints" ON public.complaints
    FOR SELECT TO authenticated
    USING ((SELECT public.admin_has_area('claims')));

DROP POLICY IF EXISTS "Admins answer complaints" ON public.complaints;
CREATE POLICY "Admins answer complaints" ON public.complaints
    FOR UPDATE TO authenticated
    USING ((SELECT public.admin_has_area('claims')))
    WITH CHECK ((SELECT public.admin_has_area('claims')));

-- 9. Contenido: Configuración, Experience Studio, banners y Reels ---------------------------
DROP POLICY IF EXISTS "Admin All" ON public.site_config;
CREATE POLICY "Admin All" ON public.site_config
    FOR ALL
    USING ((SELECT public.admin_has_area('content')))
    WITH CHECK ((SELECT public.admin_has_area('content')));

DROP POLICY IF EXISTS "Admins Gestion Banners" ON public.home_banners;
CREATE POLICY "Admins Gestion Banners" ON public.home_banners
    FOR ALL
    USING ((SELECT public.admin_has_area('content')))
    WITH CHECK ((SELECT public.admin_has_area('content')));

DROP POLICY IF EXISTS "Admins can manage studio config" ON public.studio_config;
CREATE POLICY "Admins can manage studio config" ON public.studio_config
    FOR ALL
    USING ((SELECT public.admin_has_area('content')))
    WITH CHECK ((SELECT public.admin_has_area('content')));

DROP POLICY IF EXISTS "Admins can manage studio drafts" ON public.studio_drafts;
CREATE POLICY "Admins can manage studio drafts" ON public.studio_drafts
    FOR ALL
    USING ((SELECT public.admin_has_area('content')))
    WITH CHECK ((SELECT public.admin_has_area('content')));

DROP POLICY IF EXISTS "Admins can manage studio media" ON public.studio_media;
CREATE POLICY "Admins can manage studio media" ON public.studio_media
    FOR ALL
    USING ((SELECT public.admin_has_area('content')))
    WITH CHECK ((SELECT public.admin_has_area('content')));

DROP POLICY IF EXISTS "Admins can manage studio pages" ON public.studio_pages;
CREATE POLICY "Admins can manage studio pages" ON public.studio_pages
    FOR ALL
    USING ((SELECT public.admin_has_area('content')))
    WITH CHECK ((SELECT public.admin_has_area('content')));

DROP POLICY IF EXISTS "Admins can manage studio themes" ON public.studio_themes;
CREATE POLICY "Admins can manage studio themes" ON public.studio_themes
    FOR ALL
    USING ((SELECT public.admin_has_area('content')))
    WITH CHECK ((SELECT public.admin_has_area('content')));

DROP POLICY IF EXISTS "Admins can manage studio versions" ON public.studio_versions;
CREATE POLICY "Admins can manage studio versions" ON public.studio_versions
    FOR ALL
    USING ((SELECT public.admin_has_area('content')))
    WITH CHECK ((SELECT public.admin_has_area('content')));

DROP POLICY IF EXISTS "Admins can read scheduled publishes" ON public.studio_scheduled_publishes;
CREATE POLICY "Admins can read scheduled publishes" ON public.studio_scheduled_publishes
    FOR SELECT TO authenticated
    USING ((SELECT public.admin_has_area('content')));

DROP POLICY IF EXISTS "Admins can insert scheduled publishes" ON public.studio_scheduled_publishes;
CREATE POLICY "Admins can insert scheduled publishes" ON public.studio_scheduled_publishes
    FOR INSERT TO authenticated
    WITH CHECK ((SELECT public.admin_has_area('content')));

DROP POLICY IF EXISTS "Admins can update scheduled publishes" ON public.studio_scheduled_publishes;
CREATE POLICY "Admins can update scheduled publishes" ON public.studio_scheduled_publishes
    FOR UPDATE TO authenticated
    USING ((SELECT public.admin_has_area('content')))
    WITH CHECK ((SELECT public.admin_has_area('content')));

DROP POLICY IF EXISTS "Admins can delete scheduled publishes" ON public.studio_scheduled_publishes;
CREATE POLICY "Admins can delete scheduled publishes" ON public.studio_scheduled_publishes
    FOR DELETE TO authenticated
    USING ((SELECT public.admin_has_area('content')));

DROP POLICY IF EXISTS "Allow admin full access to videos" ON public.videos;
CREATE POLICY "Allow admin full access to videos" ON public.videos
    FOR ALL
    USING ((SELECT public.admin_has_area('content')))
    WITH CHECK ((SELECT public.admin_has_area('content')));

DROP POLICY IF EXISTS "Allow admin full access to video associations" ON public.video_products;
CREATE POLICY "Allow admin full access to video associations" ON public.video_products
    FOR ALL
    USING ((SELECT public.admin_has_area('content')))
    WITH CHECK ((SELECT public.admin_has_area('content')));

-- 10. admin_roles: dos políticas SELECT idénticas; queda una --------------------------------
DROP POLICY IF EXISTS "Users can view own admin role" ON public.admin_roles;
