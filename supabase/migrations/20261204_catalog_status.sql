-- =============================================================================
-- CATÁLOGO: estado de publicación y campos que el storefront ya usa
-- Idempotente. Ejecutar completo en Supabase → SQL Editor ANTES de desplegar.
--
-- - status: 'active' (visible), 'draft' (borrador, oculto) o 'archived' (eliminado
--   del catálogo, recuperable). Es independiente del stock: un producto agotado
--   sigue activo y se muestra como "Agotado"; uno en borrador no se muestra.
-- - is_deleted se mantiene sincronizado (status = 'archived') para el código existente.
-- - short_description, video_url: el storefront ya los muestra, pero no existían.
-- - image_alt + gallery: texto alternativo y galería adicional [{ "url", "alt" }].
-- =============================================================================

ALTER TABLE public.products
    ADD COLUMN IF NOT EXISTS status TEXT NOT NULL DEFAULT 'active',
    ADD COLUMN IF NOT EXISTS short_description TEXT,
    ADD COLUMN IF NOT EXISTS video_url TEXT,
    ADD COLUMN IF NOT EXISTS image_alt TEXT,
    ADD COLUMN IF NOT EXISTS gallery JSONB NOT NULL DEFAULT '[]'::jsonb,
    ADD COLUMN IF NOT EXISTS compare_at_price NUMERIC(10, 2),
    ADD COLUMN IF NOT EXISTS sku TEXT,
    ADD COLUMN IF NOT EXISTS low_stock_threshold INTEGER NOT NULL DEFAULT 5;

DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'products_status_check') THEN
        ALTER TABLE public.products
            ADD CONSTRAINT products_status_check CHECK (status IN ('active', 'draft', 'archived'));
    END IF;
    IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'products_gallery_is_array') THEN
        ALTER TABLE public.products
            ADD CONSTRAINT products_gallery_is_array CHECK (jsonb_typeof(gallery) = 'array');
    END IF;
END $$;

-- Los ya archivados conservan su estado
UPDATE public.products SET status = 'archived' WHERE is_deleted = true AND status <> 'archived';

-- SKU único cuando existe (permite varios vacíos). Si hoy hay SKUs repetidos no se crea
-- el índice para no frenar la migración: el panel avisa igual al guardar uno repetido.
DO $$
BEGIN
    IF NOT EXISTS (
        SELECT lower(sku) FROM public.products
        WHERE sku IS NOT NULL AND sku <> '' AND status <> 'archived'
        GROUP BY lower(sku) HAVING count(*) > 1
    ) THEN
        CREATE UNIQUE INDEX IF NOT EXISTS idx_products_sku_unique
            ON public.products (lower(sku)) WHERE sku IS NOT NULL AND sku <> '' AND status <> 'archived';
    ELSE
        RAISE NOTICE 'Hay SKUs repetidos: corrígelos en el panel y vuelve a ejecutar este script para activar la unicidad.';
    END IF;
END $$;
CREATE INDEX IF NOT EXISTS idx_products_status ON public.products (status);

-- is_deleted sigue a status (las consultas antiguas filtran por is_deleted)
CREATE OR REPLACE FUNCTION public.sync_product_archive_flag()
RETURNS TRIGGER
LANGUAGE plpgsql
SET search_path = public
AS $$
BEGIN
    NEW.is_deleted := (NEW.status = 'archived');
    RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS sync_product_archive_flag ON public.products;
CREATE TRIGGER sync_product_archive_flag
    BEFORE INSERT OR UPDATE OF status ON public.products
    FOR EACH ROW EXECUTE FUNCTION public.sync_product_archive_flag();

-- La tienda solo ve productos activos; los administradores ven todos.
-- "Enable read access for all users" (USING true) se suma a cualquier otra política de
-- lectura y dejaba públicos incluso los archivados: se reemplaza por la de abajo.
DROP POLICY IF EXISTS "Enable read access for all users" ON public.products;
DROP POLICY IF EXISTS "Active products are public, archived only for admins" ON public.products;
DROP POLICY IF EXISTS "Only active products are public" ON public.products;
CREATE POLICY "Only active products are public" ON public.products
    FOR SELECT USING (
        status = 'active'
        OR EXISTS (SELECT 1 FROM public.admin_roles WHERE user_id = auth.uid())
    );
