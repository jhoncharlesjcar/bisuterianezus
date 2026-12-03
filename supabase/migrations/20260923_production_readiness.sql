-- =============================================================================
-- PRODUCTION READINESS — tablas usadas por la app que no estaban versionadas
-- Idempotente: se puede ejecutar sobre una base que ya tenga parte de esto.
-- Ejecutar en: Supabase Dashboard → SQL Editor (después de las migraciones previas)
-- =============================================================================

-- -----------------------------------------------------------------------------
-- 1. site_config — datos del negocio (Panel → Configuración). Una sola fila.
--    Lectura pública (header, footer, popup, WhatsApp); escritura solo vía
--    service role desde /api/admin/config.
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.site_config (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE public.site_config
    ADD COLUMN IF NOT EXISTS whatsapp_number TEXT,
    ADD COLUMN IF NOT EXISTS contact_email TEXT,
    ADD COLUMN IF NOT EXISTS instagram_url TEXT,
    ADD COLUMN IF NOT EXISTS facebook_url TEXT,
    ADD COLUMN IF NOT EXISTS tiktok_url TEXT,
    ADD COLUMN IF NOT EXISTS address TEXT,
    ADD COLUMN IF NOT EXISTS shipping_policy TEXT,
    ADD COLUMN IF NOT EXISTS return_policy TEXT,
    ADD COLUMN IF NOT EXISTS terms_conditions TEXT,
    ADD COLUMN IF NOT EXISTS popup_active BOOLEAN DEFAULT false,
    ADD COLUMN IF NOT EXISTS popup_title TEXT,
    ADD COLUMN IF NOT EXISTS popup_content TEXT,
    ADD COLUMN IF NOT EXISTS popup_image_url TEXT,
    ADD COLUMN IF NOT EXISTS popup_link TEXT,
    ADD COLUMN IF NOT EXISTS announcement_messages TEXT[] DEFAULT '{}';

ALTER TABLE public.site_config ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Site config is publicly readable" ON public.site_config;
CREATE POLICY "Site config is publicly readable" ON public.site_config
    FOR SELECT USING (true);

-- -----------------------------------------------------------------------------
-- 2. site_audit_logs — escrito y leído solo con service role (lib/audit-utils.ts,
--    /api/admin/audit). Sin políticas: anon/authenticated no tienen acceso.
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.site_audit_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    action VARCHAR(20) NOT NULL,
    entity_type VARCHAR(30) NOT NULL,
    entity_id TEXT,
    details TEXT,
    user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
    created_at TIMESTAMPTZ DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_site_audit_logs_created ON public.site_audit_logs(created_at DESC);
ALTER TABLE public.site_audit_logs ENABLE ROW LEVEL SECURITY;

-- -----------------------------------------------------------------------------
-- 3. studio_pages — páginas dinámicas de Experience Studio (/[slug]).
--    Público: solo publicadas. Admin: todo.
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.studio_pages (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    slug VARCHAR(120) UNIQUE NOT NULL,
    title VARCHAR(200) NOT NULL,
    template VARCHAR(30) NOT NULL DEFAULT 'campaign'
        CHECK (template IN ('collection', 'campaign', 'editorial', 'informational')),
    status VARCHAR(20) NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'published')),
    config JSONB NOT NULL DEFAULT '{}',
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE public.studio_pages ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Published studio pages are public" ON public.studio_pages;
CREATE POLICY "Published studio pages are public" ON public.studio_pages
    FOR SELECT USING (status = 'published');
DROP POLICY IF EXISTS "Admins can manage studio pages" ON public.studio_pages;
CREATE POLICY "Admins can manage studio pages" ON public.studio_pages
    FOR ALL USING (EXISTS (SELECT 1 FROM public.admin_roles WHERE user_id = auth.uid()))
    WITH CHECK (EXISTS (SELECT 1 FROM public.admin_roles WHERE user_id = auth.uid()));

-- -----------------------------------------------------------------------------
-- 4. get_admin_dashboard_stats — autorización solo por admin_roles
--    (profiles.role está deprecado y no debe conceder acceso).
-- -----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.get_admin_dashboard_stats()
RETURNS json
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM public.admin_roles WHERE user_id = auth.uid()) THEN
    RAISE EXCEPTION 'Not authorized' USING ERRCODE = '42501';
  END IF;

  RETURN (
    SELECT json_build_object(
      'total_sales', COALESCE(SUM(total), 0),
      'total_orders', COUNT(*),
      'pending_orders', COUNT(*) FILTER (WHERE status = 'pending'),
      'average_ticket', COALESCE(AVG(total), 0)
    )
    FROM public.orders
    WHERE status != 'cancelled'
  );
END;
$$;

REVOKE ALL ON FUNCTION public.get_admin_dashboard_stats() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.get_admin_dashboard_stats() TO authenticated;

-- -----------------------------------------------------------------------------
-- 5. Tablas legacy reemplazadas por Experience Studio (hero y promociones).
--    La app ya no las lee. Verifica que no tengan datos que quieras migrar y
--    luego descomenta para eliminarlas.
-- -----------------------------------------------------------------------------
-- DROP TABLE IF EXISTS public.home_banners;
-- DROP TABLE IF EXISTS public.home_promotions;

-- -----------------------------------------------------------------------------
-- 6. waitlist_signups — Lista VIP de productos "Próximamente" (/api/waitlist).
--    Solo service role; consultar desde Supabase o exportar para campañas.
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.waitlist_signups (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    email VARCHAR(255) NOT NULL,
    product_id VARCHAR(100) NOT NULL,
    product_name VARCHAR(255),
    created_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE (email, product_id)
);
ALTER TABLE public.waitlist_signups ENABLE ROW LEVEL SECURITY;

-- -----------------------------------------------------------------------------
-- 7. Perfiles automáticos. El insert desde el navegador tras signUp falla cuando
--    la confirmación de email está activa (aún no hay sesión), dejando usuarios
--    sin perfil. El trigger lo crea en la base; el backfill repara los existentes.
-- -----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.profiles (id, email, full_name)
  VALUES (NEW.id, NEW.email, NEW.raw_user_meta_data ->> 'full_name')
  ON CONFLICT (id) DO NOTHING;
  RETURN NEW;
EXCEPTION WHEN OTHERS THEN
  -- Nunca bloquear un registro por un problema al crear el perfil
  RAISE WARNING 'handle_new_user: no se pudo crear el perfil de %: %', NEW.id, SQLERRM;
  RETURN NEW;
END;
$$;

REVOKE ALL ON FUNCTION public.handle_new_user() FROM PUBLIC, anon, authenticated;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

INSERT INTO public.profiles (id, email, full_name)
SELECT u.id, u.email, u.raw_user_meta_data ->> 'full_name'
FROM auth.users u
ON CONFLICT (id) DO NOTHING;
