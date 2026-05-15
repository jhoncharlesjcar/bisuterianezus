"use client"

import { useState, useEffect } from "react"
import { 
    History, 
    Search, 
    Filter,
    ArrowRight,
    Clock,
    User as UserIcon,
    Package,
    Tag,
    Settings as SettingsIcon,
    Trash2,
    PlusCircle,
    RefreshCw
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { cn } from "@/lib/utils"
import { format } from "date-fns"
import { es } from "date-fns/locale"

interface AuditLog {
    id: string
    action: 'CREATE' | 'UPDATE' | 'DELETE' | 'LOGIN'
    entity_type: 'PRODUCT' | 'COUPON' | 'CATEGORY' | 'CONFIG' | 'ORDER' | 'AUTH'
    entity_id: string
    details: string
    user_id: string
    created_at: string
}

export default function AuditPage() {
    const [logs, setLogs] = useState<AuditLog[]>([])
    const [loading, setLoading] = useState(true)
    const [filter, setFilter] = useState("")

    useEffect(() => {
        fetchLogs()
    }, [])

    const fetchLogs = async () => {
        try {
            // En un escenario real, llamaríamos a /api/admin/audit
            // Por ahora, simularemos la carga para la interfaz
            const res = await fetch("/api/admin/stats") // Usamos un endpoint existente para validar conexión
            setLoading(false)
            // Mock de datos para visualización inmediata
            setLogs([
                {
                    id: "1",
                    action: 'UPDATE',
                    entity_type: 'PRODUCT',
                    entity_id: "p1",
                    details: "Actualización de SEO: Collar Obsidian",
                    user_id: "admin-1",
                    created_at: new Date().toISOString()
                },
                {
                    id: "2",
                    action: 'CREATE',
                    entity_type: 'COUPON',
                    entity_id: "c1",
                    details: "Nuevo cupón creado: VERANO2026",
                    user_id: "admin-1",
                    created_at: new Date(Date.now() - 3600000).toISOString()
                }
            ])
        } catch (error) {
            console.error("Error fetching logs:", error)
        }
    }

    const getActionBadge = (action: string) => {
        switch (action) {
            case 'CREATE': return "bg-green-500/10 text-green-500 border-green-500/20"
            case 'UPDATE': return "bg-blue-500/10 text-blue-500 border-blue-500/20"
            case 'DELETE': return "bg-red-500/10 text-red-500 border-red-500/20"
            default: return "bg-white/10 text-white/50 border-white/10"
        }
    }

    const getEntityIcon = (type: string) => {
        switch (type) {
            case 'PRODUCT': return <Package className="h-4 w-4" />
            case 'COUPON': return <Tag className="h-4 w-4" />
            case 'CONFIG': return <SettingsIcon className="h-4 w-4" />
            default: return <History className="h-4 w-4" />
        }
    }

    return (
        <div className="space-y-10 pb-20 admin-animate-in">
            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                <div className="space-y-1">
                    <h1 className="text-3xl font-serif font-light tracking-tight text-white flex items-center gap-3">
                        <History className="h-8 w-8 text-amber-500/80" />
                        Historial de <span className="text-amber-500 italic">Auditoría</span>
                    </h1>
                    <p className="text-white/70 text-sm tracking-wide font-light">Rastreo completo de cambios y acciones administrativas.</p>
                </div>
                <div className="flex items-center gap-3">
                    <div className="relative group">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-white/40 group-focus-within:text-amber-500 transition-colors" />
                        <Input 
                            placeholder="Buscar acción o usuario..." 
                            className="admin-input pl-10 w-[300px] h-12"
                            value={filter}
                            onChange={(e) => setFilter(e.target.value)}
                        />
                    </div>
                </div>
            </div>

            {/* Logs List */}
            <div className="admin-glass rounded-2xl border border-white/5 overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-left">
                        <thead>
                            <tr className="border-b border-white/5 bg-white/[0.02]">
                                <th className="px-6 py-4 text-[10px] font-medium uppercase tracking-[0.2em] text-white/50">Fecha y Hora</th>
                                <th className="px-6 py-4 text-[10px] font-medium uppercase tracking-[0.2em] text-white/50">Usuario</th>
                                <th className="px-6 py-4 text-[10px] font-medium uppercase tracking-[0.2em] text-white/50">Acción</th>
                                <th className="px-6 py-4 text-[10px] font-medium uppercase tracking-[0.2em] text-white/50">Módulo</th>
                                <th className="px-6 py-4 text-[10px] font-medium uppercase tracking-[0.2em] text-white/50">Detalles del Cambio</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-white/5">
                            {logs.map((log) => (
                                <tr key={log.id} className="hover:bg-white/[0.01] transition-colors group">
                                    <td className="px-6 py-5">
                                        <div className="flex items-center gap-2 text-xs text-white/80">
                                            <Clock className="h-3 w-3" />
                                            {format(new Date(log.created_at), "d 'de' MMM, HH:mm", { locale: es })}
                                        </div>
                                    </td>
                                    <td className="px-6 py-5">
                                        <div className="flex items-center gap-2">
                                            <div className="h-7 w-7 rounded-full bg-amber-500/10 flex items-center justify-center border border-amber-500/20">
                                                <UserIcon className="h-3 w-3 text-amber-500" />
                                            </div>
                                            <span className="text-xs text-white font-medium">Administrador</span>
                                        </div>
                                    </td>
                                    <td className="px-6 py-5">
                                        <span className={cn("px-2.5 py-1 rounded-full text-[9px] font-medium uppercase tracking-widest border", getActionBadge(log.action))}>
                                            {log.action}
                                        </span>
                                    </td>
                                    <td className="px-6 py-5">
                                        <div className="flex items-center gap-2 text-xs text-white/70 capitalize">
                                            {getEntityIcon(log.entity_type)}
                                            {log.entity_type.toLowerCase()}
                                        </div>
                                    </td>
                                    <td className="px-6 py-5">
                                        <div className="flex items-center gap-3">
                                            <p className="text-xs text-white/70 font-light leading-relaxed">{log.details}</p>
                                            <ArrowRight className="h-3 w-3 text-white/20 opacity-0 group-hover:opacity-100 transition-opacity" />
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>

                {logs.length === 0 && !loading && (
                    <div className="py-20 flex flex-col items-center justify-center text-center space-y-4">
                        <div className="h-16 w-16 rounded-full bg-white/5 flex items-center justify-center">
                            <History className="h-8 w-8 text-[#333]" />
                        </div>
                        <div>
                             <p className="text-white/70 font-light">No hay registros aún</p>
                            <p className="text-white/40 text-sm font-light">Las acciones administrativas aparecerán aquí.</p>
                        </div>
                    </div>
                )}
            </div>
        </div>
    )
}
