-- Secure get_admin_dashboard_stats RPC function
-- Re-defines the function to enforce admin role checks on the invoking user (auth.uid())

CREATE OR REPLACE FUNCTION get_admin_dashboard_stats()
RETURNS json
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  is_admin BOOLEAN;
BEGIN
  -- Check if caller is authenticated and exists in admin_roles
  SELECT EXISTS (
    SELECT 1 FROM public.admin_roles WHERE user_id = auth.uid()
  ) INTO is_admin;

  -- Fallback: Check profiles table role
  IF NOT COALESCE(is_admin, false) THEN
    SELECT (role = 'admin') FROM public.profiles WHERE id = auth.uid() INTO is_admin;
  END IF;

  -- Block unauthorized executions
  IF NOT COALESCE(is_admin, false) THEN
    RAISE EXCEPTION 'Not authorized' USING ERRCODE = '42501'; -- Insufficient Privilege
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
