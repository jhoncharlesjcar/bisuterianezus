-- =====================================================
-- FIX: Prevent role escalation via profiles.role
-- Users must NOT be able to change their own role column.
-- Authorization must come exclusively from admin_roles table.
-- =====================================================

-- 1. Drop the permissive update policy
DROP POLICY IF EXISTS "Users can update own profile" ON profiles;

-- 2. Create a strict update policy that prevents role changes
-- The WITH CHECK ensures the role value remains unchanged after update.
CREATE POLICY "Users can update own profile" ON profiles
  FOR UPDATE
  USING (auth.uid() = id)
  WITH CHECK (
    auth.uid() = id
    AND role IS NOT DISTINCT FROM (SELECT p.role FROM profiles p WHERE p.id = auth.uid())
  );

-- 3. Add a comment documenting the security decision
COMMENT ON COLUMN profiles.role IS 'DEPRECATED for authorization. Use admin_roles table exclusively. This column is locked via RLS WITH CHECK to prevent self-escalation.';
