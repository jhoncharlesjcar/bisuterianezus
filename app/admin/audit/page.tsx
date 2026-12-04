"use client"

import { useState, useEffect, useCallback } from "react"
import {
    History,
    Search,
    Clock,
    User as UserIcon,
    Package,
    Tag,
    Settings as SettingsIcon,
    RefreshCw,
    Loader2,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { cn } from "@/lib/utils"
import { format } from "date-fns"
import { es } from "date-fns/locale"
import { toast } from "sonner"

interface AuditLog {
    id: string
    action: 'CREATE' | 'UPDATE' | 'DELETE' | 'LOGIN' | 'NOTE'
    entity_type: 'PRODUCT' | 'COUPON' | 'CATEGORY' | 'CONFIG' | 'ORDER' | 'AUTH'
    entity_id: string | null
    details: string | null
    user_id: string | null
    user_name: string
    created_at: string
}

const ACTION_BADGE: Record<string, string> = {
    CREATE: "bg-green-50 text-green-700 border-green-200",
    UPDATE: "bg-blue-50 text-blue-700 border-blue-200",
    DELETE: "bg-red-50 text-red-700 border-red-200",
    NOTE: "bg-amber-50 text-amber-800 border-amber-200",
}

const ACTION_LABEL: Record<string, string> = {
    CREATE: "Creación",
    UPDATE: "Cambio",
    DELETE: "Eliminación",
    LOGIN: "Acceso",
    NOTE: "Nota interna",
}

function EntityIcon({ type }: { type: string }) {
    switch (type) {
        case 'PRODUCT': return <Package className="h-4 w-4" />
        case 'COUPON': return <Tag className="h-4 w-4" />
        case 'CONFIG': return <SettingsIcon className="h-4 w-4" />
        case 'AUTH': return <UserIcon className="h-4 w-4" />
        default: return <History className="h-4 w-4" />
    }
}

export default function AuditPage() {
    const [logs, setLogs] = useState<AuditLog[]>([])
    const [loading, setLoading] = useState(true)
    const [filter, setFilter] = useState("")

    const fetchLogs = useCallback(async () => {
        setLoading(true)
        try {
            const res = await fetch("/api/admin/audit")
            const data = await res.json()
            if (!res.ok) throw new Error(data.error || "Error al cargar la auditoría")
            setLogs(data.logs || [])
        } catch (error) {
            toast.error(error instanceof Error ? error.message : "Error al cargar la auditoría")
        } finally {
            setLoading(false)
        }
    }, [])

    useEffect(() => {
        fetchLogs()
    }, [fetchLogs])

    const q = filter.trim().toLowerCase()
    const visible = q
        ? logs.filter((l) =>
            [l.details, l.user_name, l.action, l.entity_type].some((v) => v?.toLowerCase().includes(q)))
        : logs

    return (
        <div className="space-y-10 pb-20 admin-animate-in">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 border-b border-black/5 pb-8">
                <div className="space-y-2">
                    <h1 className="text-4xl font-serif font-light tracking-tight text-black uppercase">
                        Historial de <span className="font-semibold italic">Auditoría</span>
                    </h1>
                    <p className="text-black/60 text-xs font-bold uppercase tracking-[0.2em]">
                        Cambios en productos, videos y permisos de usuarios.
                    </p>
                </div>
                <div className="flex items-center gap-3">
                    <div className="relative">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-black/40" />
                        <Input
                            placeholder="Buscar acción o usuario..."
                            className="admin-input pl-10 w-full md:w-72 h-12"
                            value={filter}
                            onChange={(e) => setFilter(e.target.value)}
                        />
                    </div>
                    <Button variant="outline" className="h-12 rounded-none" onClick={fetchLogs} disabled={loading} aria-label="Actualizar">
                        <RefreshCw className={cn("h-4 w-4", loading && "animate-spin")} />
                    </Button>
                </div>
            </div>

            <div className="border border-black/5 bg-white overflow-x-auto">
                <table className="w-full text-left">
                    <thead>
                        <tr className="border-b border-black/5 bg-black/2">
                            {["Fecha y Hora", "Usuario", "Acción", "Módulo", "Detalle"].map((h) => (
                                <th key={h} className="px-6 py-4 text-[10px] font-bold uppercase tracking-[0.2em] text-black/50">{h}</th>
                            ))}
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-black/5">
                        {visible.map((log) => (
                            <tr key={log.id} className="hover:bg-black/1 transition-colors">
                                <td className="px-6 py-5 whitespace-nowrap">
                                    <div className="flex items-center gap-2 text-xs text-black/70">
                                        <Clock className="h-3 w-3" />
                                        {format(new Date(log.created_at), "d 'de' MMM yyyy, HH:mm", { locale: es })}
                                    </div>
                                </td>
                                <td className="px-6 py-5 text-xs font-medium text-black">{log.user_name}</td>
                                <td className="px-6 py-5">
                                    <span className={cn("px-2.5 py-1 text-[9px] font-bold uppercase tracking-widest border", ACTION_BADGE[log.action] ?? "bg-black/5 text-black/60 border-black/10")}>
                                        {ACTION_LABEL[log.action] ?? log.action}
                                    </span>
                                </td>
                                <td className="px-6 py-5">
                                    <div className="flex items-center gap-2 text-xs text-black/70 capitalize">
                                        <EntityIcon type={log.entity_type} />
                                        {log.entity_type.toLowerCase()}
                                    </div>
                                </td>
                                <td className="px-6 py-5 text-xs text-black/70 leading-relaxed">{log.details || "—"}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>

                {loading && logs.length === 0 && (
                    <div className="py-20 flex justify-center">
                        <Loader2 className="h-6 w-6 animate-spin text-black/40" />
                    </div>
                )}

                {!loading && visible.length === 0 && (
                    <div className="py-20 flex flex-col items-center justify-center text-center space-y-2">
                        <History className="h-8 w-8 text-black/20" />
                        <p className="text-black/70 text-sm">{q ? "Sin resultados para tu búsqueda" : "No hay registros aún"}</p>
                        <p className="text-black/40 text-xs">Las acciones administrativas aparecerán aquí.</p>
                    </div>
                )}
            </div>
        </div>
    )
}
