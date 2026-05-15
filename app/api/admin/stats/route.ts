import { NextResponse } from "next/server"
import { createServerClient } from "@supabase/ssr"
import { cookies } from "next/headers"

export async function GET() {
  const cookieStore = await cookies()
  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!, // Usamos service role para reporte total
    {
      cookies: {
        get(name: string) {
          return cookieStore.get(name)?.value
        },
      },
    }
  )

  try {
    // 1. Ventas Totales y Ticket Promedio
    const { data: allOrders, error: ordersError } = await supabase
      .from("orders")
      .select("total, status, created_at")
      .neq("status", "cancelled")

    if (ordersError) throw ordersError

    const totalSales = allOrders.reduce((acc, order) => acc + (Number(order.total) || 0), 0)
    const pendingOrders = allOrders.filter(o => o.status === "pending").length
    const totalOrdersCount = allOrders.length
    const averageTicket = totalOrdersCount > 0 ? totalSales / totalOrdersCount : 0

    // 2. Ventas de los últimos 7 días para el gráfico
    const last7Days = Array.from({ length: 7 }, (_, i) => {
      const d = new Date()
      d.setDate(d.getDate() - i)
      return d.toISOString().split("T")[0]
    }).reverse()

    const salesHistory = last7Days.map(date => {
      const daySales = allOrders
        .filter(o => o.created_at.startsWith(date))
        .reduce((acc, order) => acc + (Number(order.total) || 0), 0)
      
      const dayName = new Date(date).toLocaleDateString("es-ES", { weekday: "short" })
      return { day: dayName, sales: daySales }
    })

    // 3. Top Productos (esto requeriría join con order_items, pero hagamos un mock por ahora 
    // o consulta simple si tienes la tabla order_items)
    // Para no complicar, devolvemos las métricas principales primero.

    return NextResponse.json({
      stats: {
        totalSales,
        pendingOrders,
        averageTicket,
        totalOrders: totalOrdersCount,
        salesHistory
      }
    })
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}
