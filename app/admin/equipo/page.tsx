"use client"

import { useCallback, useEffect, useMemo, useState } from "react"
import { Loader2, ShieldCheck, UserPlus, Info } from "lucide-react"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { useConfirm } from "@/components/admin/confirm-dialog"
import { useAdmin } from "@/lib/admin-context"
import { ADMIN_AREAS, type AdminArea, type AdminRoleName } from "@/lib/admin-access"
import { cn } from "@/lib/utils"

interface Member {
    user_id: string
    email: string | null
    full_name: string | null
    role: AdminRoleName
    permissions: AdminArea[]
}

interface Candidate {
    id: string
    email: string | null
    full_name: string | null
    role?: string
}

const sameSet = (a: string[], b: string[]) => a.length === b.length && a.every((x) => b.includes(x))

async function errorFrom(res: Response, fallback: string) {
    const data = await res.json().catch(() => ({}))
    return data.error || fallback
}

export default function TeamPage() {
    const { refresh } = useAdmin()
    const [team, setTeam] = useState<Member[]>([])
    const [drafts, setDrafts] = useState<Record<string, { role: AdminRoleName; permissions: AdminArea[] }>>({})
    const [me, setMe] = useState<string | null>(null)
    const [bootstrap, setBootstrap] = useState(false)
    const [loading, setLoading] = useState(true)
    const [busy, setBusy] = useState<string | null>(null)
    const [candidates, setCandidates] = useState<Candidate[]>([])
    const [newMember, setNewMember] = useState("")
    const [confirm, confirmDialog] = useConfirm()

    const load = useCallback(async () => {
        try {
            const res = await fetch("/api/admin/team", { cache: "no-store" })
            if (!res.ok) {
                toast.error(await errorFrom(res, "No se pudo cargar el equipo"))
                return
            }
            const data = await res.json()
            setTeam(data.team)
            setMe(data.me)
            setBootstrap(data.bootstrap)
            setDrafts({})
        } finally {
            setLoading(false)
        }
    }, [])

    useEffect(() => {
        load()
        fetch("/api/admin/users")
            .then((r) => (r.ok ? r.json() : { users: [] }))
            .then((d) => setCandidates(d.users ?? []))
            .catch(() => setCandidates([]))
    }, [load])

    const outsiders = useMemo(
        () => candidates.filter((c) => !team.some((m) => m.user_id === c.id)).sort((a, b) => (a.email ?? "").localeCompare(b.email ?? "")),
        [candidates, team],
    )

    const save = async (userId: string, role: AdminRoleName | null, permissions?: AdminArea[]) => {
        setBusy(userId)
        try {
            const res = await fetch("/api/admin/team", {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ user_id: userId, role, permissions }),
            })
            if (!res.ok) {
                toast.error(await errorFrom(res, "No se pudo guardar"))
                return false
            }
            await load()
            if (userId === me) await refresh()
            return true
        } catch {
            toast.error("Error de conexión")
            return false
        } finally {
            setBusy(null)
        }
    }

    const draftOf = (m: Member) => drafts[m.user_id] ?? { role: m.role, permissions: m.permissions }
    const setDraft = (m: Member, patch: Partial<{ role: AdminRoleName; permissions: AdminArea[] }>) =>
        setDrafts((prev) => ({ ...prev, [m.user_id]: { ...draftOf(m), ...patch } }))

    const saveMember = async (m: Member) => {
        const d = draftOf(m)
        const who = m.full_name || m.email || "este usuario"
        if (d.role === "super_admin" && m.role !== "super_admin") {
            const ok = await confirm({
                title: m.user_id === me ? "¿Nombrarte Super Admin?" : `¿Nombrar Super Admin a ${who}?`,
                description: "Un Super Admin entra a todas las secciones y gestiona el equipo. Desde ese momento, los administradores solo verán las secciones que les marques.",
                confirmLabel: "Nombrar Super Admin",
            })
            if (!ok) return
        }
        if (await save(m.user_id, d.role, d.permissions)) toast.success("Acceso actualizado")
    }

    const removeMember = async (m: Member) => {
        const who = m.full_name || m.email || "este usuario"
        const ok = await confirm({
            title: `¿Quitar el acceso al panel a ${who}?`,
            description: "Seguirá pudiendo comprar con su cuenta, pero ya no podrá entrar al panel. Puedes volver a añadirlo cuando quieras.",
            confirmLabel: "Quitar acceso",
            tone: "danger",
        })
        if (ok && (await save(m.user_id, null))) toast.success("Acceso retirado")
    }

    const addMember = async () => {
        if (!newMember) return
        if (await save(newMember, "admin", ["products", "orders"])) {
            toast.success("Añadido al equipo con Productos y Pedidos. Ajusta sus secciones abajo.")
            setNewMember("")
        }
    }

    return (
        <div className="space-y-10 admin-animate-in">
            <div>
                <h1 className="text-3xl font-serif font-light text-black uppercase tracking-tighter">
                    Equipo <span className="font-bold">del panel</span>
                </h1>
                <p className="text-[10px] text-black/60 uppercase tracking-[0.3em] font-bold mt-1">Quién entra al panel y a qué secciones</p>
            </div>

            {bootstrap && (
                <div className="flex gap-4 border border-amber-300 bg-amber-50 p-5 text-sm text-amber-950" role="status">
                    <Info className="h-5 w-5 shrink-0 mt-0.5" aria-hidden="true" />
                    <p className="leading-relaxed">
                        Todavía no hay ningún <strong>Super Admin</strong>, así que todos los administradores tienen acceso completo, como hasta ahora.
                        Nómbrate Super Admin (elige el rol en tu fila y guarda) para poder limitar lo que ve cada persona del equipo.
                    </p>
                </div>
            )}

            <section aria-labelledby="add-member" className="border border-black/10 p-6 space-y-4">
                <h2 id="add-member" className="text-[11px] uppercase tracking-[0.2em] font-bold">Añadir al equipo</h2>
                <p className="text-xs text-black/60">La persona debe tener una cuenta creada en la tienda. Empieza con Productos y Pedidos; luego ajustas sus secciones.</p>
                <div className="flex flex-col sm:flex-row gap-3">
                    <label htmlFor="new-member" className="sr-only">Cuenta a añadir</label>
                    <select
                        id="new-member"
                        value={newMember}
                        onChange={(e) => setNewMember(e.target.value)}
                        className="h-12 flex-1 bg-white border border-black/10 px-4 text-sm focus:border-black focus:outline-none"
                    >
                        <option value="">Elige una cuenta…</option>
                        {outsiders.map((c) => (
                            <option key={c.id} value={c.id}>
                                {c.email}{c.full_name ? ` — ${c.full_name}` : ""}
                            </option>
                        ))}
                    </select>
                    <Button onClick={addMember} disabled={!newMember || busy !== null} className="admin-btn-primary h-12 px-6 gap-2">
                        {busy === newMember && newMember ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : <UserPlus className="h-4 w-4" aria-hidden="true" />}
                        Añadir
                    </Button>
                </div>
            </section>

            <section aria-labelledby="team-list" className="space-y-4">
                <h2 id="team-list" className="text-[11px] uppercase tracking-[0.2em] font-bold">
                    Miembros {!loading && <span className="text-black/50">({team.length})</span>}
                </h2>
                {loading ? (
                    <div className="h-40 bg-black/5 animate-pulse" aria-label="Cargando equipo" />
                ) : (
                    <ul className="space-y-4">
                        {team.map((m) => {
                            const d = draftOf(m)
                            const dirty = d.role !== m.role || !sameSet(d.permissions, m.permissions)
                            const isMe = m.user_id === me
                            const roleLocked = isMe && !bootstrap
                            const rowId = `member-${m.user_id}`
                            return (
                                <li key={m.user_id} className="border border-black/10 p-6 space-y-5" aria-labelledby={`${rowId}-name`}>
                                    <div className="flex flex-wrap items-start justify-between gap-4">
                                        <div>
                                            <p id={`${rowId}-name`} className="text-sm font-bold flex items-center gap-2">
                                                {m.full_name || m.email || "Sin nombre"}
                                                {m.role === "super_admin" && <ShieldCheck className="h-4 w-4" aria-label="Super Admin" />}
                                                {isMe && <span className="text-[9px] uppercase tracking-widest text-black/50">(tú)</span>}
                                            </p>
                                            {m.full_name && <p className="text-xs text-black/60 mt-0.5">{m.email}</p>}
                                        </div>
                                        <div className="flex items-center gap-3">
                                            <label htmlFor={`${rowId}-role`} className="text-[10px] uppercase tracking-widest font-bold text-black/60">Rol</label>
                                            <select
                                                id={`${rowId}-role`}
                                                value={d.role}
                                                disabled={roleLocked || busy !== null}
                                                onChange={(e) => setDraft(m, { role: e.target.value as AdminRoleName })}
                                                className="h-10 bg-white border border-black/10 px-3 text-xs font-bold focus:border-black focus:outline-none disabled:opacity-60"
                                            >
                                                <option value="admin">Administrador</option>
                                                <option value="super_admin">Super Admin</option>
                                            </select>
                                        </div>
                                    </div>

                                    <fieldset disabled={d.role === "super_admin" || roleLocked || busy !== null}>
                                        <legend className="text-[10px] uppercase tracking-widest font-bold text-black/60 mb-3">
                                            Secciones {d.role === "super_admin" && <span className="normal-case tracking-normal font-normal">— un Super Admin entra a todas</span>}
                                        </legend>
                                        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-2">
                                            {ADMIN_AREAS.map((a) => {
                                                const checked = d.role === "super_admin" || d.permissions.includes(a.id)
                                                return (
                                                    <label
                                                        key={a.id}
                                                        className={cn(
                                                            "flex gap-3 items-start border p-3 cursor-pointer has-[:disabled]:cursor-default",
                                                            checked ? "border-black/40 bg-black/[0.03]" : "border-black/10",
                                                        )}
                                                    >
                                                        <input
                                                            type="checkbox"
                                                            checked={checked}
                                                            onChange={(e) =>
                                                                setDraft(m, {
                                                                    permissions: e.target.checked
                                                                        ? [...d.permissions, a.id]
                                                                        : d.permissions.filter((p) => p !== a.id),
                                                                })
                                                            }
                                                            className="h-4 w-4 mt-0.5 accent-black"
                                                        />
                                                        <span>
                                                            <span className="block text-xs font-bold">{a.label}</span>
                                                            <span className="block text-[11px] text-black/60 leading-snug">{a.description}</span>
                                                        </span>
                                                    </label>
                                                )
                                            })}
                                        </div>
                                    </fieldset>

                                    <div className="flex flex-wrap justify-between items-center gap-3">
                                        {roleLocked ? (
                                            <p className="text-[11px] text-black/60">No puedes cambiar tu propio acceso; pídeselo a otro Super Admin.</p>
                                        ) : (
                                            <button
                                                type="button"
                                                onClick={() => removeMember(m)}
                                                disabled={busy !== null || isMe}
                                                className="text-[10px] uppercase tracking-widest font-bold text-red-700 hover:underline underline-offset-4 disabled:opacity-40 disabled:no-underline"
                                            >
                                                Quitar acceso
                                            </button>
                                        )}
                                        <div className="flex gap-2">
                                            {dirty && (
                                                <Button
                                                    variant="ghost"
                                                    onClick={() => setDrafts((prev) => { const n = { ...prev }; delete n[m.user_id]; return n })}
                                                    className="h-10 rounded-none text-[10px] uppercase tracking-widest font-bold"
                                                >
                                                    Descartar
                                                </Button>
                                            )}
                                            <Button
                                                onClick={() => saveMember(m)}
                                                disabled={!dirty || busy !== null}
                                                className="admin-btn-primary h-10 px-5 gap-2"
                                            >
                                                {busy === m.user_id && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
                                                Guardar
                                            </Button>
                                        </div>
                                    </div>
                                </li>
                            )
                        })}
                    </ul>
                )}
            </section>
            {confirmDialog}
        </div>
    )
}
