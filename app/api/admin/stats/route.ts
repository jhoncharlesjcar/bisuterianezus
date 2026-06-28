import { NextResponse } from "next/server"
import { createClient as createSupabaseServiceClient } from "@supabase/supabase-js"
import { serverCache, CACHE_KEYS, CACHE_TTL } from "@/lib/cache"
import { createClient } from "@/lib/supabase/server"
import { requireAdmin } from "@/lib/admin-utils"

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

  const supabaseService = createSupabaseServiceClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!,
    { auth: { autoRefreshToken: false, persistSession: false } }
  )

  try {
    // 1. Ventas Totales, Ticket Promedio y Conteos — vía agregación SQL
    const { data: statsResult, error: statsError } = await supabaseService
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

      // Sales history — only fetch last 7 days
      const sevenDaysAgo = new Date()
      sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7)

      const last7Days = Array.from({ length: 7 }, (_, i) => {
        const d = new Date()
        d.setDate(d.getDate() - i)
        return d.toISOString().split("T")[0]
      }).reverse()

      const recentOrders = orders.filter(o => new Date(o.created_at) >= sevenDaysAgo)

      const salesHistory = last7Days.map(date => {
        const daySales = recentOrders
          .filter(o => o.created_at.startsWith(date))
          .reduce((acc, order) => acc + (Number(order.total) || 0), 0)
        
        const dayName = new Date(date).toLocaleDateString("es-ES", { weekday: "short" })
        return { day: dayName, sales: daySales }
      })

      const fallbackStats = { totalSales, pendingOrders, averageTicket, totalOrders: totalOrdersCount, salesHistory }
      serverCache.set(CACHE_KEYS.ADMIN_STATS, fallbackStats, CACHE_TTL.ADMIN_STATS)

      return NextResponse.json({
        stats: fallbackStats
      })
    }

    // RPC available — use pre-computed stats
    const stats = statsResult

    // 2. Sales history for chart — only last 7 days
    const sevenDaysAgo = new Date()
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7)

    const { data: recentOrders } = await supabaseService
      .from("orders")
      .select("total, created_at")
      .neq("status", "cancelled")
      .gte("created_at", sevenDaysAgo.toISOString())

    const last7Days = Array.from({ length: 7 }, (_, i) => {
      const d = new Date()
      d.setDate(d.getDate() - i)
      return d.toISOString().split("T")[0]
    }).reverse()

    const salesHistory = last7Days.map(date => {
      const daySales = (recentOrders || [])
        .filter(o => o.created_at.startsWith(date))
        .reduce((acc, order) => acc + (Number(order.total) || 0), 0)
      
      const dayName = new Date(date).toLocaleDateString("es-ES", { weekday: "short" })
      return { day: dayName, sales: daySales }
    })

    const computedStats = {
        totalSales: stats.total_sales,
        pendingOrders: stats.pending_orders,
        averageTicket: stats.average_ticket,
        totalOrders: stats.total_orders,
        salesHistory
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

