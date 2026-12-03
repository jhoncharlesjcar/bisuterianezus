"use client"

import { useEffect, useMemo, useState } from "react"
import { BookOpen, AlertTriangle, Loader2 } from "lucide-react"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

type ComplaintStatus = "pendiente" | "en_proceso" | "respondido"

interface Complaint {
    id: string
    complaint_number: string
    created_at: string
    consumer_name: string
    document_type: string
    document_number: string
    address: string
    phone: string | null
    email: string
    is_minor: boolean
    guardian_name: string | null
    item_type: string
    order_number: string | null
    amount: number | null
    item_description: string
    complaint_type: "reclamo" | "queja"
    detail: string
    consumer_request: string
    status: ComplaintStatus
    response_due_date: string
    provider_response: string | null
    responded_at: string | null
}

const STATUS_LABELS: Record<ComplaintStatus, string> = {
    pendiente: "Pendiente",
    en_proceso: "En proceso",
    respondido: "Respondido",
}

function limaToday() {
    return new Date().toLocaleDateString("en-CA", { timeZone: "America/Lima" })
}

function formatDate(value: string, withTime = false) {
    const date = value.length === 10 ? new Date(`${value}T12:00:00Z`) : new Date(value)
    return date.toLocaleString("es-PE", {
        timeZone: "America/Lima",
        day: "2-digit",
        month: "short",
        year: "numeric",
        ...(withTime ? { hour: "2-digit", minute: "2-digit" } : {}),
    })
}

export default function AdminReclamaciones() {
    const [complaints, setComplaints] = useState<Complaint[]>([])
    const [loading, setLoading] = useState(true)
    const [loadError, setLoadError] = useState<string | null>(null)
    const [selectedId, setSelectedId] = useState<string | null>(null)
    const [draft, setDraft] = useState<{ status: ComplaintStatus; provider_response: string }>({ status: "pendiente", provider_response: "" })
    const [saving, setSaving] = useState(false)

    const load = async () => {
        try {
            const res = await fetch("/api/admin/reclamaciones")
            const data = await res.json().catch(() => ({}))
            if (!res.ok) throw new Error(data.error || "No se pudieron cargar las reclamaciones")
            setComplaints(data.complaints || [])
            setLoadError(null)
        } catch (err) {
            setLoadError(err instanceof Error ? err.message : "No se pudieron cargar las reclamaciones")
        } finally {
            setLoading(false)
        }
    }

    useEffect(() => {
        load()
    }, [])

    const selected = useMemo(() => complaints.find((c) => c.id === selectedId) || null, [complaints, selectedId])
    const today = limaToday()
    const openCount = complaints.filter((c) => c.status !== "respondido").length
    const overdueCount = complaints.filter((c) => c.status !== "respondido" && c.response_due_date < today).length

    const select = (c: Complaint) => {
        setSelectedId(c.id)
        setDraft({ status: c.status, provider_response: c.provider_response || "" })
    }

    const save = async () => {
        if (!selected) return
        setSaving(true)
        try {
            const res = await fetch("/api/admin/reclamaciones", {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ id: selected.id, ...draft }),
            })
            const data = await res.json().catch(() => ({}))
            if (!res.ok) throw new Error(data.error || "No se pudo guardar")
            setComplaints((prev) => prev.map((c) => (c.id === selected.id ? data.complaint : c)))
            toast.success("Reclamación actualizada")
        } catch (err) {
            toast.error(err instanceof Error ? err.message : "No se pudo guardar")
        } finally {
            setSaving(false)
        }
    }

    return (
        <div className="space-y-8 admin-animate-in">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-light text-black uppercase tracking-tighter">
                        Libro de <span className="italic">Reclamaciones</span>
                    </h1>
                    <p className="text-[10px] text-black/60 uppercase tracking-[0.3em] font-light mt-1">
                        Respuesta obligatoria en 15 días hábiles · Ley 29571
                    </p>
                </div>
                <div className="flex gap-3 text-[11px] uppercase tracking-widest">
                    <span className="px-3 py-2 bg-white border border-black/10">{openCount} abiertas</span>
                    {overdueCount > 0 && (
                        <span className="px-3 py-2 bg-red-50 border border-red-200 text-red-700 inline-flex items-center gap-2">
                            <AlertTriangle className="w-3.5 h-3.5" /> {overdueCount} vencidas
                        </span>
                    )}
                </div>
            </div>

            {loading ? (
                <div className="flex items-center gap-3 text-sm text-black/50">
                    <Loader2 className="w-4 h-4 animate-spin" /> Cargando…
                </div>
            ) : loadError ? (
                <div role="alert" className="p-4 bg-red-50 border border-red-200 text-red-700 text-sm">{loadError}</div>
            ) : complaints.length === 0 ? (
                <div className="bg-white border border-black/5 p-12 text-center">
                    <BookOpen className="w-8 h-8 mx-auto text-black/20 mb-4" strokeWidth={1.5} />
                    <p className="text-sm text-black/60">Aún no hay hojas de reclamación registradas.</p>
                </div>
            ) : (
                <div className="grid lg:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)] gap-6 items-start">
                    <ul className="bg-white border border-black/5 divide-y divide-black/5">
                        {complaints.map((c) => {
                            const overdue = c.status !== "respondido" && c.response_due_date < today
                            return (
                                <li key={c.id}>
                                    <button
                                        type="button"
                                        onClick={() => select(c)}
                                        className={cn(
                                            "w-full text-left p-4 hover:bg-black/2 transition-colors",
                                            selectedId === c.id && "bg-black/4"
                                        )}
                                    >
                                        <div className="flex items-center justify-between gap-3">
                                            <span className="font-mono text-xs">{c.complaint_number}</span>
                                            <span
                                                className={cn(
                                                    "text-[10px] uppercase tracking-widest px-2 py-0.5 border",
                                                    c.status === "respondido" && "border-emerald-200 bg-emerald-50 text-emerald-700",
                                                    c.status !== "respondido" && !overdue && "border-amber-200 bg-amber-50 text-amber-800",
                                                    overdue && "border-red-200 bg-red-50 text-red-700"
                                                )}
                                            >
                                                {overdue ? "Vencida" : STATUS_LABELS[c.status]}
                                            </span>
                                        </div>
                                        <p className="text-sm mt-1">{c.consumer_name}</p>
                                        <p className="text-xs text-black/50 mt-0.5 capitalize">
                                            {c.complaint_type} · {formatDate(c.created_at)} · responder antes del {formatDate(c.response_due_date)}
                                        </p>
                                    </button>
                                </li>
                            )
                        })}
                    </ul>

                    {selected ? (
                        <section className="bg-white border border-black/5 p-6 space-y-6">
                            <div>
                                <h2 className="text-lg font-light">Hoja {selected.complaint_number}</h2>
                                <p className="text-xs text-black/50">Registrada el {formatDate(selected.created_at, true)}</p>
                            </div>
                            <dl className="grid sm:grid-cols-[150px_1fr] gap-x-4 gap-y-2 text-sm">
                                <dt className="text-black/50">Consumidor</dt>
                                <dd>{selected.consumer_name} · {selected.document_type} {selected.document_number}</dd>
                                {selected.is_minor && (
                                    <>
                                        <dt className="text-black/50">Apoderado</dt>
                                        <dd>{selected.guardian_name}</dd>
                                    </>
                                )}
                                <dt className="text-black/50">Contacto</dt>
                                <dd>
                                    <a className="underline" href={`mailto:${selected.email}`}>{selected.email}</a>
                                    {selected.phone && ` · ${selected.phone}`}
                                </dd>
                                <dt className="text-black/50">Domicilio</dt>
                                <dd>{selected.address}</dd>
                                <dt className="text-black/50">Bien</dt>
                                <dd className="capitalize">
                                    {selected.item_type}
                                    {selected.order_number && ` · ${selected.order_number}`}
                                    {selected.amount !== null && ` · S/ ${Number(selected.amount).toFixed(2)}`}
                                </dd>
                                <dt className="text-black/50">Descripción</dt>
                                <dd className="whitespace-pre-line">{selected.item_description}</dd>
                                <dt className="text-black/50 capitalize">{selected.complaint_type}</dt>
                                <dd className="whitespace-pre-line">{selected.detail}</dd>
                                <dt className="text-black/50">Solicita</dt>
                                <dd className="whitespace-pre-line">{selected.consumer_request}</dd>
                            </dl>

                            <div className="border-t border-black/5 pt-6 space-y-4">
                                <div>
                                    <label htmlFor="complaint-status" className="block text-[10px] uppercase tracking-widest text-black/60 mb-2">Estado</label>
                                    <select
                                        id="complaint-status"
                                        className="admin-input h-10 w-full"
                                        value={draft.status}
                                        onChange={(e) => setDraft((d) => ({ ...d, status: e.target.value as ComplaintStatus }))}
                                    >
                                        {Object.entries(STATUS_LABELS).map(([value, label]) => (
                                            <option key={value} value={value}>{label}</option>
                                        ))}
                                    </select>
                                </div>
                                <div>
                                    <label htmlFor="complaint-response" className="block text-[10px] uppercase tracking-widest text-black/60 mb-2">
                                        Observaciones y acciones del proveedor (respuesta enviada al consumidor)
                                    </label>
                                    <textarea
                                        id="complaint-response"
                                        rows={5}
                                        className="admin-input w-full py-3 resize-y"
                                        value={draft.provider_response}
                                        onChange={(e) => setDraft((d) => ({ ...d, provider_response: e.target.value }))}
                                    />
                                    <p className="text-[11px] text-black/40 mt-2">
                                        Envía la respuesta al correo del consumidor y registra aquí lo que respondiste.
                                    </p>
                                </div>
                                <Button onClick={save} disabled={saving} className="admin-btn-primary h-11 w-full">
                                    {saving ? "Guardando…" : "Guardar"}
                                </Button>
                            </div>
                        </section>
                    ) : (
                        <div className="bg-white border border-black/5 p-12 text-center text-sm text-black/50">
                            Selecciona una hoja para ver el detalle y registrar la respuesta.
                        </div>
                    )}
                </div>
            )}
        </div>
    )
}
