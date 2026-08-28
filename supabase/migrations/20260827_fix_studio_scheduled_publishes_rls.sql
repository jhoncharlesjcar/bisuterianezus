-- =====================================================
-- FIX: Restrict studio_scheduled_publishes RLS to admins
-- Previously, it allowed any authenticated user.
-- =====================================================

-- Drop permissive policies
DROP POLICY IF EXISTS "Permitir lectura a usuarios autenticados" ON studio_scheduled_publishes;
DROP POLICY IF EXISTS "Permitir insercion a usuarios autenticados" ON studio_scheduled_publishes;
DROP POLICY IF EXISTS "Permitir actualizacion a usuarios autenticados" ON studio_scheduled_publishes;
DROP POLICY IF EXISTS "Permitir borrado a usuarios autenticados" ON studio_scheduled_publishes;

-- Create secure policies relying on admin_roles
CREATE POLICY "Admins can read scheduled publishes" ON studio_scheduled_publishes
    FOR SELECT TO authenticated 
    USING (EXISTS (SELECT 1 FROM admin_roles WHERE user_id = auth.uid()));

CREATE POLICY "Admins can insert scheduled publishes" ON studio_scheduled_publishes
    FOR INSERT TO authenticated 
    WITH CHECK (EXISTS (SELECT 1 FROM admin_roles WHERE user_id = auth.uid()));

CREATE POLICY "Admins can update scheduled publishes" ON studio_scheduled_publishes
    FOR UPDATE TO authenticated 
    USING (EXISTS (SELECT 1 FROM admin_roles WHERE user_id = auth.uid()))
    WITH CHECK (EXISTS (SELECT 1 FROM admin_roles WHERE user_id = auth.uid()));

CREATE POLICY "Admins can delete scheduled publishes" ON studio_scheduled_publishes
    FOR DELETE TO authenticated 
    USING (EXISTS (SELECT 1 FROM admin_roles WHERE user_id = auth.uid()));
