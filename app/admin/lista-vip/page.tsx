"use client"

import { useCallback, useEffect, useState } from "react"
import { Download, Loader2, Mail, RefreshCw } from "lucide-react"
import { format } from "date-fns"
import { es } from "date-fns/locale"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

interface Signup {
    id: string
    email: string
    product_id: string
    product_name: string | null
    created_at: string
}

function toCsv(rows: Signup[]): string {
    const escape = (v: string) => `"${v.replace(/"/g, '""')}"`
    const lines = rows.map((r) =>
        [r.email, r.product_name || r.product_id, format(new Date(r.created_at), "yyyy-MM-dd HH:mm")].map(escape).join(","))
    return ["email,producto,fecha", ...lines].join("\n")
}

export default function ListaVipPage() {
    const [signups, setSignups] = useState<Signup[]>([])
    const [loading, setLoading] = useState(true)

    const fetchSignups = useCallback(async () => {
        setLoading(true)
        try {
            const res = await fetch("/api/admin/waitlist")
            const data = await res.json()
            if (!res.ok) throw new Error(data.error || "Error al cargar la lista")
            setSignups(data.signups || [])
        } catch (error) {
            toast.error(error instanceof Error ? error.message : "Error al cargar la lista")
        } finally {
            setLoading(false)
        }
    }, [])

    useEffect(() => {
        fetchSignups()
    }, [fetchSignups])

    const exportCsv = () => {
        const blob = new Blob(["﻿" + toCsv(signups)], { type: "text/csv;charset=utf-8" })
        const url = URL.createObjectURL(blob)
        const a = document.createElement("a")
        a.href = url
        a.download = `lista-vip-${format(new Date(), "yyyy-MM-dd")}.csv`
        a.click()
        URL.revokeObjectURL(url)
    }

    const byProduct = signups.reduce<Record<string, number>>((acc, s) => {
        const key = s.product_name || s.product_id
        acc[key] = (acc[key] || 0) + 1
        return acc
    }, {})

    return (
        <div className="space-y-10 pb-20 admin-animate-in">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 border-b border-black/5 pb-8">
                <div className="space-y-2">
                    <h1 className="text-4xl font-serif font-light tracking-tight text-black uppercase">
                        Lista <span className="font-semibold italic">VIP</span>
                    </h1>
                    <p className="text-black/60 text-xs font-bold uppercase tracking-[0.2em]">
                        Clientes que pidieron aviso de productos &quot;Próximamente&quot;.
                    </p>
                </div>
                <div className="flex items-center gap-3">
                    <Button variant="outline" className="h-12 rounded-none" onClick={fetchSignups} disabled={loading} aria-label="Actualizar">
                        <RefreshCw className={cn("h-4 w-4", loading && "animate-spin")} />
                    </Button>
                    <Button className="admin-btn-primary h-12 gap-2" onClick={exportCsv} disabled={signups.length === 0}>
                        <Download className="h-4 w-4" />
                        Exportar CSV
                    </Button>
                </div>
            </div>

            {Object.keys(byProduct).length > 0 && (
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                    {Object.entries(byProduct).map(([name, count]) => (
                        <div key={name} className="border border-black/5 bg-white p-5">
                            <p className="text-[9px] font-bold uppercase tracking-[0.2em] text-black/50 truncate">{name}</p>
                            <p className="text-3xl font-serif mt-2">{count}</p>
                        </div>
                    ))}
                </div>
            )}

            <div className="border border-black/5 bg-white overflow-x-auto">
                <table className="w-full text-left">
                    <thead>
                        <tr className="border-b border-black/5 bg-black/2">
                            {["Email", "Producto", "Fecha"].map((h) => (
                                <th key={h} className="px-6 py-4 text-[10px] font-bold uppercase tracking-[0.2em] text-black/50">{h}</th>
                            ))}
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-black/5">
                        {signups.map((s) => (
                            <tr key={s.id} className="hover:bg-black/1 transition-colors">
                                <td className="px-6 py-4 text-xs text-black">
                                    <a href={`mailto:${s.email}`} className="inline-flex items-center gap-2 hover:underline">
                                        <Mail className="h-3 w-3 text-black/40" />
                                        {s.email}
                                    </a>
                                </td>
                                <td className="px-6 py-4 text-xs text-black/70">{s.product_name || s.product_id}</td>
                                <td className="px-6 py-4 text-xs text-black/60 whitespace-nowrap">
                                    {format(new Date(s.created_at), "d 'de' MMM yyyy, HH:mm", { locale: es })}
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>

                {loading && signups.length === 0 && (
                    <div className="py-20 flex justify-center">
                        <Loader2 className="h-6 w-6 animate-spin text-black/40" />
                    </div>
                )}

                {!loading && signups.length === 0 && (
                    <div className="py-20 text-center space-y-2">
                        <p className="text-black/70 text-sm">Aún no hay registros</p>
                        <p className="text-black/40 text-xs">Aparecerán cuando un cliente pida aviso de un producto &quot;Próximamente&quot;.</p>
                    </div>
                )}
            </div>
        </div>
    )
}
