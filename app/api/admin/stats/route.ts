import { NextResponse } from "next/server"
import { createAdminClient } from "@/lib/supabase/admin"
import { serverCache, CACHE_KEYS, CACHE_TTL } from "@/lib/cache"
import { createClient } from "@/lib/supabase/server"
import { requireAdmin } from "@/lib/admin-utils"

const LIMA_TZ = "America/Lima"

/** Calendar day (YYYY-MM-DD) of a timestamp in Lima time — the store's business day. */
function limaDay(date: Date): string {
  return date.toLocaleDateString("en-CA", { timeZone: LIMA_TZ })
}

/** Sales of the last 7 Lima calendar days, oldest first. Cancelled orders must already be excluded. */
function buildSalesHistory(orders: { total: unknown; created_at: string }[]) {
  const days = Array.from({ length: 7 }, (_, i) => limaDay(new Date(Date.now() - i * 86_400_000))).reverse()
  const totals = new Map(days.map((d) => [d, 0]))
  for (const o of orders) {
    const key = limaDay(new Date(o.created_at))
    if (totals.has(key)) totals.set(key, (totals.get(key) || 0) + (Number(o.total) || 0))
  }
  return days.map((d) => ({
    day: new Date(`${d}T12:00:00-05:00`).toLocaleDateString("es-PE", { weekday: "short", timeZone: LIMA_TZ }),
    sales: totals.get(d) || 0,
  }))
}

/** Real operational counts that replace the old hard-coded "business health" figures. */
async function getOperationalAlerts(service: ReturnType<typeof createAdminClient>) {
  const [{ data: stockRows }, { count: pendingReviews }] = await Promise.all([
    service.from("products").select("stock_quantity, low_stock_threshold, in_stock").eq("is_deleted", false),
    service.from("reviews").select("id", { count: "exact", head: true }).eq("status", "pending"),
  ])
  const products = stockRows || []
  const outOfStock = products.filter((p) => !p.in_stock || (Number(p.stock_quantity) || 0) <= 0).length
  const lowStock = products.filter((p) => {
    const qty = Number(p.stock_quantity) || 0
    return p.in_stock && qty > 0 && qty <= (Number(p.low_stock_threshold) || 5)
  }).length
  return { activeProducts: products.length, outOfStock, lowStock, pendingReviews: pendingReviews || 0 }
}

export async function GET() {
  // A01: Verificar que el usuario es administrador ANTES de responder con estadísticas
  const supabase = await createClient()
  const { user, error: authError } = await requireAdmin(supabase)
  if (authError) {
    return NextResponse.json({ error: authError.message }, { status: authError.status })
  }

  // Revisar caché solo DESPUÉS de validar auth
  const cached = serverCache.get(CACHE_KEYS.ADMIN_STATS)
  if (cached) {
    return NextResponse.json({ stats: cached })
  }

  const supabaseService = createAdminClient()

  try {
    // 1. Ventas Totales, Ticket Promedio y Conteos — vía agregación SQL
    // The RPC checks admin_roles against auth.uid(), so it must run with the admin's own session
    const { data: statsResult, error: statsError } = await supabase
      .rpc("get_admin_dashboard_stats")

    if (statsError) {
      // Fallback: if RPC doesn't exist yet, use a simpler approach
      console.warn("RPC not available, using fallback query:", statsError.message)
      
      // Minimal fallback: only fetch aggregated columns, not full rows
      const { data: orderStats, error: fallbackError } = await supabaseService
        .from("orders")
        .select("total, status, created_at")
        .neq("status", "cancelled")

      if (fallbackError) throw fallbackError

      const orders = orderStats || []
      const totalSales = orders.reduce((acc, o) => acc + (Number(o.total) || 0), 0)
      const pendingOrders = orders.filter(o => o.status === "pending").length
      const totalOrdersCount = orders.length
      const averageTicket = totalOrdersCount > 0 ? totalSales / totalOrdersCount : 0

      const salesHistory = buildSalesHistory(orders)
      const alerts = await getOperationalAlerts(supabaseService)

      const fallbackStats = { totalSales, pendingOrders, averageTicket, totalOrders: totalOrdersCount, salesHistory, alerts }
      serverCache.set(CACHE_KEYS.ADMIN_STATS, fallbackStats, CACHE_TTL.ADMIN_STATS)

      return NextResponse.json({
        stats: fallbackStats
      })
    }

    // RPC available — use pre-computed stats
    const stats = statsResult

    // 2. Sales history for chart — only last 7 days
    const sevenDaysAgo = new Date(Date.now() - 8 * 86_400_000)

    const { data: recentOrders } = await supabaseService
      .from("orders")
      .select("total, created_at")
      .neq("status", "cancelled")
      .gte("created_at", sevenDaysAgo.toISOString())

    const salesHistory = buildSalesHistory(recentOrders || [])
    const alerts = await getOperationalAlerts(supabaseService)

    const computedStats = {
        totalSales: Number(stats.total_sales) || 0,
        pendingOrders: Number(stats.pending_orders) || 0,
        averageTicket: Number(stats.average_ticket) || 0,
        totalOrders: Number(stats.total_orders) || 0,
        salesHistory,
        alerts,
      }
    serverCache.set(CACHE_KEYS.ADMIN_STATS, computedStats, CACHE_TTL.ADMIN_STATS)

    return NextResponse.json({
      stats: computedStats
    })
  } catch (error: any) {
    console.error("[ADMIN_STATS] Error:", error?.message)
    return NextResponse.json({ error: "Error interno del servidor" }, { status: 500 })
  }
}

