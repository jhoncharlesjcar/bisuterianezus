-- =============================================================================
-- PRODUCTOS: SEO por producto + archivado (borrado lógico)
-- Idempotente. EJECUTAR ANTES de desplegar el código que lo usa.
-- =============================================================================

-- 1. Columnas que el panel ya enviaba pero no existían (el SEO generado con IA se perdía)
ALTER TABLE public.products
    ADD COLUMN IF NOT EXISTS meta_title VARCHAR(200),
    ADD COLUMN IF NOT EXISTS meta_description TEXT,
    ADD COLUMN IF NOT EXISTS is_deleted BOOLEAN NOT NULL DEFAULT false;

CREATE INDEX IF NOT EXISTS idx_products_active ON public.products(is_deleted) WHERE is_deleted = false;

-- 2. Los productos archivados desaparecen de la tienda en TODAS las consultas
--    (listados, búsqueda, joins de videos y favoritos) sin tocar cada query.
--    Los administradores los siguen viendo.
DROP POLICY IF EXISTS "Products are viewable by everyone" ON public.products;
DROP POLICY IF EXISTS "Active products are public, archived only for admins" ON public.products;
CREATE POLICY "Active products are public, archived only for admins" ON public.products
    FOR SELECT USING (
        is_deleted = false
        OR EXISTS (SELECT 1 FROM public.admin_roles WHERE user_id = auth.uid())
    );
