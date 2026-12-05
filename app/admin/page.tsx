"use client"

import { useState, useEffect } from "react"
import { 
    Package, 
    ShoppingCart, 
    Users, 
    TrendingUp, 
    ArrowUpRight, 
    ArrowDownRight,
    Calendar,
    Download,
    Eye,
    Clock,
    CheckCircle2,
    AlertCircle,
    ChevronRight,
    ShoppingBag,
    Loader2
} from "lucide-react"
import { 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer 
} from "recharts"
import { Button } from "@/components/ui/button"
import Link from "next/link"
import { cn } from "@/lib/utils"

interface DashboardStats {
    totalSales: number
    pendingOrders: number
    averageTicket: number
    totalOrders: number
    salesHistory: { day: string; sales: number }[]
    alerts?: {
        activeProducts: number
        outOfStock: number
        lowStock: number
        pendingReviews: number
    }
}

export default function AdminDashboard() {
    const [stats, setStats] = useState<DashboardStats | null>(null)
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        fetchStats()
    }, [])

    const fetchStats = async () => {
        try {
            const res = await fetch("/api/admin/stats")
            if (res.ok) {
                const data = await res.json()
                setStats(data.stats)
            }
        } catch (error) {
            console.error("Error fetching stats:", error)
        } finally {
            setLoading(false)
        }
    }

    if (loading) {
        return (
            <div className="flex h-[60vh] items-center justify-center">
                <Loader2 className="h-8 w-8 text-black animate-spin" />
            </div>
        )
    }

    const kpis = [
        { 
            label: "Ventas Totales", 
            value: `S/ ${(stats?.totalSales || 0).toLocaleString()}`, 
            icon: TrendingUp, 
            color: "text-emerald-500", 
            bg: "bg-emerald-500/10",
            trend: "Sin cancelados",
            trendUp: true
        },
        { 
            label: "Pedidos Pendientes", 
            value: stats?.pendingOrders || 0, 
            icon: Clock, 
            color: "text-black", 
            bg: "bg-black/5",
            trend: (stats?.pendingOrders || 0) > 0 ? "Por atender" : "Al día",
            trendUp: (stats?.pendingOrders || 0) === 0
        },
        { 
            label: "Ticket Promedio", 
            value: `S/ ${(stats?.averageTicket || 0).toFixed(2)}`, 
            icon: ShoppingBag, 
            color: "text-blue-500", 
            bg: "bg-blue-500/10",
            trend: "Por pedido",
            trendUp: true
        },
        { 
            label: "Total Pedidos", 
            value: stats?.totalOrders || 0, 
            icon: ShoppingCart, 
            color: "text-purple-500", 
            bg: "bg-purple-500/10",
            trend: "Histórico",
            trendUp: true
        },
    ]

    return (
        <div className="space-y-12 admin-animate-in">
            {/* Page Header */}
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
                <div className="space-y-2">
                    <h1 className="text-4xl font-serif font-light tracking-tight text-black uppercase">Resumen <span className="font-semibold italic">Operativo</span></h1>
                    <p className="text-black/60 text-sm max-w-lg font-light leading-relaxed">
                        Análisis en tiempo real de las finanzas y el movimiento comercial de Nezus.
                    </p>
                </div>
                <div className="flex items-center gap-3">
                    <Button asChild className="admin-btn-primary h-12">
                        <a href="/api/admin/orders/export" download>
                            <Download className="mr-2 h-4 w-4" /> Exportar pedidos (CSV)
                        </a>
                    </Button>
                </div>
            </div>

            {/* Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {kpis.map((stat, i) => (
                    <div key={i} className="bg-white border border-black/5 group p-8 rounded-none hover:border-black/20 transition-all duration-500 shadow-sm relative overflow-hidden">
                        <div className="flex items-start justify-between mb-6">
                            <div className={cn("h-12 w-12 rounded-none flex items-center justify-center transition-colors group-hover:bg-black group-hover:text-white", stat.bg, stat.color)}>
                                <stat.icon className="h-6 w-6" />
                            </div>
                            <div className={cn(
                                "flex items-center gap-1 text-[9px] font-bold px-2 py-1 uppercase tracking-widest",
                                stat.trendUp ? "bg-emerald-50 text-emerald-700" : "bg-black text-white"
                            )}>
                                {stat.trend}
                            </div>
                        </div>
                        <div>
                            <p className="text-[9px] font-bold uppercase tracking-[0.2em] text-black/60 mb-2">{stat.label}</p>
                            <h3 className="text-3xl font-serif font-light text-black transition-colors">
                                {stat.value}
                            </h3>
                        </div>
                    </div>
                ))}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Sales Chart */}
                <div className="lg:col-span-2 bg-white rounded-none border border-black/5 p-10 space-y-8 shadow-sm">
                    <div className="flex items-center justify-between">
                        <div>
                            <h3 className="text-xl font-serif font-light text-black uppercase tracking-wider">Rendimiento de Ventas</h3>
                            <p className="text-xs text-black/60 font-light">Ventas diarias de los últimos 7 días</p>
                        </div>
                        <div className="flex items-center gap-2">
                            <div className="w-3 h-3 bg-black" />
                            <span className="text-[10px] uppercase font-bold text-black/60">Ingresos</span>
                        </div>
                    </div>
                    
                    <div className="h-[350px] w-full mt-8">
                        <ResponsiveContainer width="100%" height="100%">
                            <AreaChart data={stats?.salesHistory}>
                                <defs>
                                    <linearGradient id="colorSales" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="5%" stopColor="#000000" stopOpacity={0.05}/>
                                        <stop offset="95%" stopColor="#000000" stopOpacity={0}/>
                                    </linearGradient>
                                </defs>
                                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#00000010" />
                                <XAxis 
                                    dataKey="day" 
                                    axisLine={false} 
                                    tickLine={false} 
                                    tick={{fill: '#00000060', fontSize: 10, fontWeight: 600}} 
                                    dy={15}
                                />
                                <YAxis hide />
                                <Tooltip 
                                    contentStyle={{ backgroundColor: '#ffffff', border: '1px solid #00000010', borderRadius: '0px', boxShadow: '0 4px 20px rgba(0,0,0,0.1)' }}
                                    itemStyle={{ color: '#000000', fontSize: '11px', textTransform: 'uppercase', fontWeight: 700 }}
                                    labelStyle={{ color: '#00000040', fontSize: '10px', marginBottom: '4px', fontWeight: 600 }}
                                />
                                <Area 
                                    type="monotone" 
                                    dataKey="sales" 
                                    stroke="#000000" 
                                    strokeWidth={2}
                                    fillOpacity={1} 
                                    fill="url(#colorSales)" 
                                />
                            </AreaChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                {/* Status Sidebar */}
                <div className="space-y-8">
                    <div className="bg-white p-10 rounded-none border border-black/5 space-y-10 shadow-sm">
                        <div className="flex items-center gap-3">
                            <div className="h-10 w-10 bg-black flex items-center justify-center text-white">
                                <CheckCircle2 className="h-5 w-5" strokeWidth={1.5} />
                            </div>
                            <h3 className="text-[11px] font-bold text-black uppercase tracking-[0.2em]">Alertas operativas</h3>
                        </div>

                        <ul className="space-y-5">
                            {[
                                { label: "Pedidos pendientes", value: stats?.pendingOrders ?? 0, href: "/admin/pedidos" },
                                { label: "Productos con stock bajo", value: stats?.alerts?.lowStock ?? 0, href: "/admin/productos" },
                                { label: "Productos agotados", value: stats?.alerts?.outOfStock ?? 0, href: "/admin/productos" },
                                { label: "Reseñas por moderar", value: stats?.alerts?.pendingReviews ?? 0, href: "/admin/resenas" },
                            ].map((alert) => (
                                <li key={alert.label}>
                                    <Link
                                        href={alert.href}
                                        className="flex items-center justify-between text-[10px] uppercase font-bold tracking-widest group/alert"
                                    >
                                        <span className="text-black/60 group-hover/alert:text-black transition-colors">{alert.label}</span>
                                        <span className={cn("tabular-nums", alert.value > 0 ? "text-black" : "text-black/60")}>
                                            {alert.value}
                                        </span>
                                    </Link>
                                </li>
                            ))}
                        </ul>

                        <div className="pt-10 border-t border-black/5">
                            <p className="text-[10px] text-black/60 leading-relaxed mb-8">
                                {stats?.alerts
                                    ? `${stats.alerts.activeProducts} productos activos en el catálogo.`
                                    : "No se pudieron cargar las alertas del catálogo."}
                            </p>
                            <Link href="/admin/config">
                                <Button className="admin-btn-outline w-full py-7">
                                    Configuración del Sistema
                                </Button>
                            </Link>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}

