"use client"

import { useEffect, useState } from "react"
import { Button } from "@/components/ui/button"
import { Switch } from "@/components/ui/switch"
import { useConfirm } from "@/components/admin/confirm-dialog"
import Link from "next/link"
import { Search, Users, Mail, Phone, Calendar, Shield, UserCircle, SearchX } from "lucide-react"
import { toast } from "sonner"
import Image from "next/image"
import { cn } from "@/lib/utils"

interface User {
    id: string
    full_name?: string
    email?: string
    phone?: string
    avatar_url?: string
    role?: string
    is_active?: boolean
    created_at: string
}

export default function AdminUsersPage() {
    const [users, setUsers] = useState<User[]>([])
    const [search, setSearch] = useState("")
    const [loading, setLoading] = useState(true)
    const [canManageTeam, setCanManageTeam] = useState(false)
    const [confirm, confirmDialog] = useConfirm()

    useEffect(() => {
        fetchUsers()
    }, [])

    const fetchUsers = async () => {
        try {
            const response = await fetch("/api/admin/users")
            if (response.ok) {
                const data = await response.json()
                setUsers(data.users || [])
                setCanManageTeam(!!data.canManageTeam)
            }
        } catch (error) {
            console.error("Error fetching users:", error)
        } finally {
            setLoading(false)
        }
    }

    const toggleAdmin = async (user: User) => {
        const newRole = user.role === "admin" ? "customer" : "admin"
        const who = user.full_name || user.email || "este usuario"
        const ok = await confirm(
            newRole === "admin"
                ? {
                      title: `¿Dar acceso al panel a ${who}?`,
                      description: "Entrará con Productos y Pedidos. Puedes cambiar sus secciones en Equipo.",
                      confirmLabel: "Dar acceso",
                  }
                : {
                      title: `¿Quitar el acceso al panel a ${who}?`,
                      description: "Seguirá pudiendo comprar con su cuenta, pero no entrará al panel.",
                      confirmLabel: "Quitar acceso",
                      tone: "danger",
                  },
        )
        if (!ok) return

        try {
            const response = await fetch("/api/admin/users", {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ id: user.id, role: newRole }),
            })

            if (response.ok) {
                setUsers(
                    users.map((u) =>
                        u.id === user.id ? { ...u, role: newRole } : u
                    )
                )
                toast.success(newRole === "admin" ? "Acceso al panel concedido" : "Acceso al panel retirado")
            } else {
                const data = await response.json().catch(() => ({}))
                toast.error(data.error || "Error al actualizar")
            }
        } catch {
            toast.error("Error de conexión")
        }
    }

    const filteredUsers = users.filter(
        (u) =>
            u.full_name?.toLowerCase().includes(search.toLowerCase()) ||
            u.email?.toLowerCase().includes(search.toLowerCase())
    )

    return (
        <div className="space-y-8 admin-animate-in">
            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-serif font-light text-black uppercase tracking-tighter">Directorio <span className="font-bold">de Usuarios</span></h1>
                    <p className="text-[10px] text-black/40 uppercase tracking-[0.3em] font-bold mt-1">Control de acceso y perfiles de cliente</p>
                </div>
                <div className="bg-white border border-black/5 px-6 py-4 rounded-none shadow-sm flex items-center gap-3">
                    <Users className="h-4 w-4 text-black" />
                    <span className="text-xs font-bold text-black">{users.length}</span>
                    <span className="text-[9px] text-black/40 uppercase tracking-widest font-bold">Registrados</span>
                </div>
            </div>

            {/* Content Card */}
            <div className="bg-white border border-black/5 rounded-none shadow-sm overflow-hidden">
                <div className="p-8 border-b border-black/5 bg-[#F9FAFB]">
                    <div className="relative max-w-md">
                        <Search className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-black/40" />
                        <input
                            placeholder="Buscar por nombre o email..."
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            className="admin-input pl-12 h-14"
                        />
                    </div>
                </div>

                <div className="overflow-x-auto">
                    <table className="w-full">
                        <thead>
                            <tr className="bg-[#F9FAFB] border-b border-black/5">
                                <th className="px-6 py-5 text-left text-[9px] font-bold text-black/40 uppercase tracking-[0.2em]">Identidad</th>
                                <th className="px-6 py-5 text-left text-[9px] font-bold text-black/40 uppercase tracking-[0.2em]">Contacto</th>
                                <th className="px-6 py-5 text-left text-[9px] font-bold text-black/40 uppercase tracking-[0.2em]">Registro</th>
                                <th className="px-6 py-5 text-right text-[9px] font-bold text-black/40 uppercase tracking-[0.2em]">Privilegios</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-black/5">
                            {loading ? (
                                Array(5).fill(0).map((_, i) => (
                                    <tr key={i} className="animate-pulse">
                                        <td colSpan={4} className="px-6 py-8">
                                            <div className="h-10 bg-white/5 rounded-lg w-full" />
                                        </td>
                                    </tr>
                                ))
                            ) : filteredUsers.length === 0 ? (
                                <tr>
                                    <td colSpan={4} className="px-6 py-24 text-center">
                                        <SearchX className="h-14 w-14 text-black/5 mx-auto mb-6" strokeWidth={1} />
                                        <p className="text-[10px] text-black/40 uppercase tracking-[0.3em] font-bold">No se encontraron usuarios</p>
                                    </td>
                                </tr>
                            ) : (
                                filteredUsers.map((user) => (
                                    <tr key={user.id} className="admin-table-row group">
                                        <td className="px-6 py-6">
                                            <div className="flex items-center gap-5">
                                                <div className="relative h-14 w-14 rounded-full overflow-hidden bg-black/5 border border-black/5 group-hover:border-black/10 transition-all duration-500">
                                                    {user.avatar_url ? (
                                                        <Image src={user.avatar_url} alt="" fill className="object-cover transition-transform duration-500 group-hover:scale-110" sizes="56px" />
                                                    ) : (
                                                        <div className="h-full w-full flex items-center justify-center text-black/20 font-bold text-lg">
                                                            {user.full_name?.charAt(0)?.toUpperCase() || "?"}
                                                        </div>
                                                    )}
                                                </div>
                                                <div>
                                                    <p className="text-sm font-bold text-black uppercase tracking-tight">
                                                        {user.full_name || "Sin nombre configurado"}
                                                    </p>
                                                    <div className="flex items-center gap-3 mt-1">
                                                        {user.role === "admin" && (
                                                            <span className="bg-black text-white text-[7px] px-2 py-0.5 font-bold uppercase tracking-widest">ADMIN</span>
                                                        )}
                                                        <span className="text-[9px] text-black/40 uppercase tracking-[0.1em] font-bold">ID: {user.id.substring(0, 8)}</span>
                                                    </div>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-6 py-6">
                                            <div className="space-y-2">
                                                <div className="flex items-center gap-3 text-[11px] font-bold text-black/60 uppercase tracking-tight">
                                                    <Mail className="h-3.5 w-3.5 text-black/20" />
                                                    {user.email || "—"}
                                                </div>
                                                <div className="flex items-center gap-3 text-[11px] font-bold text-black/60 uppercase tracking-tight">
                                                    <Phone className="h-3.5 w-3.5 text-black/20" />
                                                    {user.phone || "—"}
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-6 py-6">
                                            <div className="flex items-center gap-2 text-[11px] font-bold text-black/40 uppercase tracking-tight">
                                                <Calendar className="h-3.5 w-3.5 text-black/20" />
                                                {new Date(user.created_at).toLocaleDateString("es-PE", { day: '2-digit', month: 'short', year: 'numeric' })}
                                            </div>
                                        </td>
                                        <td className="px-6 py-6 text-right">
                                            <div className="flex items-center justify-end gap-5">
                                                <div className="flex flex-col items-end gap-1">
                                                    <span className="text-[8px] font-bold text-black/40 uppercase tracking-[0.2em]">Acceso Admin</span>
                                                    <Switch
                                                        checked={user.role === "admin"}
                                                        disabled={!canManageTeam}
                                                        title={canManageTeam ? undefined : "Solo un Super Admin gestiona el acceso al panel"}
                                                        aria-label={`Acceso al panel de ${user.full_name || user.email}`}
                                                        onCheckedChange={() => toggleAdmin(user)}
                                                        className="data-[state=checked]:bg-black"
                                                    />
                                                </div>
                                                <div className="h-10 w-10 bg-black/5 flex items-center justify-center border border-black/5 rounded-none">
                                                    <Shield className={cn("h-4 w-4", user.role === "admin" ? "text-black" : "text-black/10")} strokeWidth={1.5} />
                                                </div>
                                            </div>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
            {canManageTeam && (
                <p className="text-xs text-black/60">
                    Las secciones que ve cada administrador se eligen en <Link href="/admin/equipo" className="underline underline-offset-4 text-black">Equipo</Link>.
                </p>
            )}
            {confirmDialog}
        </div>
    )
}

