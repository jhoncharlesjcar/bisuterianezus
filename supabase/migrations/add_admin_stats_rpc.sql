-- RPC function for admin dashboard stats
-- Replaces loading all orders into JS memory with SQL aggregation
CREATE OR REPLACE FUNCTION get_admin_dashboard_stats()
RETURNS json
LANGUAGE sql
SECURITY DEFINER
AS $$
  SELECT json_build_object(
    'total_sales', COALESCE(SUM(total), 0),
    'total_orders', COUNT(*),
    'pending_orders', COUNT(*) FILTER (WHERE status = 'pending'),
    'average_ticket', COALESCE(AVG(total), 0)
  )
  FROM orders
  WHERE status != 'cancelled';
$$;
