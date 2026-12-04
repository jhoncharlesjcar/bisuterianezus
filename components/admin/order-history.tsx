"use client"

// Historial del pedido (quién hizo qué y cuándo) y notas internas del equipo.
// Las notas no se muestran al cliente en ningún lugar.

import { useCallback, useEffect, useId, useState } from "react"
import { toast } from "sonner"
import { Loader2, StickyNote } from "lucide-react"
import { cn } from "@/lib/utils"
import { ORDER_NOTE_MAX, type TimelineItem } from "@/lib/order-timeline"

const DOT: Record<TimelineItem["kind"], string> = {
    created: "bg-black",
    status: "bg-black/60",
    payment: "bg-success",
    shipping: "bg-sand",
    archive: "bg-black/30",
    note: "bg-warning",
    event: "bg-black/30",
}

const formatWhen = (iso: string) =>
    new Date(iso).toLocaleString("es-PE", {
        timeZone: "America/Lima",
        day: "numeric",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
    })

export function OrderHistory({ orderId, refreshKey }: { orderId: string; refreshKey: string }) {
    const noteId = useId()
    const [items, setItems] = useState<TimelineItem[] | null>(null)
    const [loadError, setLoadError] = useState<string | null>(null)
    const [note, setNote] = useState("")
    const [saving, setSaving] = useState(false)

    const load = useCallback(async () => {
        setLoadError(null)
        try {
            const res = await fetch(`/api/admin/orders/${orderId}/history`, { cache: "no-store" })
            const data = await res.json().catch(() => ({}))
            if (!res.ok) throw new Error(data.error || "No se pudo cargar el historial")
            setItems(data.timeline ?? [])
        } catch (err) {
            setLoadError((err as Error).message)
        }
    }, [orderId])

    useEffect(() => {
        setItems(null)
        load()
    }, [load, refreshKey])

    const saveNote = async () => {
        if (!note.trim() || saving) return
        setSaving(true)
        try {
            const res = await fetch(`/api/admin/orders/${orderId}/history`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ note }),
            })
            const data = await res.json().catch(() => ({}))
            if (!res.ok) throw new Error(data.error || "No se pudo guardar la nota")
            setNote("")
            toast.success("Nota guardada")
            await load()
        } catch (err) {
            toast.error((err as Error).message)
        } finally {
            setSaving(false)
        }
    }

    return (
        <section aria-labelledby={`${noteId}-title`} className="border border-black/10 rounded-none p-8 space-y-6">
            <h3 id={`${noteId}-title`} className="text-[10px] font-bold uppercase tracking-[0.3em] text-black/60 border-l-2 border-black pl-4">
                Historial y notas internas
            </h3>

            {loadError ? (
                <p className="text-sm text-danger" role="alert">
                    {loadError}.{" "}
                    <button type="button" onClick={load} className="underline underline-offset-2">Reintentar</button>
                </p>
            ) : items === null ? (
                <p className="text-sm text-black/60 flex items-center gap-2">
                    <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> Cargando historial…
                </p>
            ) : (
                <ol className="relative space-y-4 before:absolute before:left-[5px] before:top-2 before:bottom-2 before:w-px before:bg-black/10">
                    {items.map((item) => (
                        <li key={item.id} className="relative pl-7">
                            <span className={cn("absolute left-0 top-1.5 h-[11px] w-[11px] rounded-full ring-4 ring-white", DOT[item.kind])} aria-hidden="true" />
                            <p className="text-sm text-black">
                                <span className="font-medium">{item.title}</span>
                                {item.kind !== "note" && item.detail && <span className="text-black/70"> · {item.detail}</span>}
                            </p>
                            {item.kind === "note" && item.detail && (
                                <p className="mt-1 text-sm text-black/80 whitespace-pre-line bg-warning/10 border-l-2 border-warning px-3 py-2">{item.detail}</p>
                            )}
                            <p className="mt-0.5 text-[11px] text-black/60">
                                <time dateTime={item.at}>{formatWhen(item.at)}</time>
                                {item.author && <> · {item.author}</>}
                            </p>
                        </li>
                    ))}
                </ol>
            )}

            <div className="space-y-2 pt-2 border-t border-black/5">
                <label htmlFor={noteId} className="flex items-center gap-2 text-[9px] font-bold uppercase tracking-[0.2em] text-black/60 pt-4">
                    <StickyNote className="h-3.5 w-3.5" aria-hidden="true" /> Nota interna
                </label>
                <textarea
                    id={noteId}
                    value={note}
                    maxLength={ORDER_NOTE_MAX}
                    rows={3}
                    onChange={(e) => setNote(e.target.value)}
                    onKeyDown={(e) => {
                        if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) {
                            e.preventDefault()
                            saveNote()
                        }
                    }}
                    aria-describedby={`${noteId}-hint`}
                    placeholder="Ej.: la clienta pidió entregar después de las 6 p. m."
                    className="admin-input w-full min-h-20 py-3 text-sm resize-y"
                />
                <div className="flex flex-wrap items-center justify-between gap-3">
                    <p id={`${noteId}-hint`} className="text-[11px] text-black/60">
                        Solo la ve el equipo. Queda con tu nombre y la hora, y no se puede editar. {note.length}/{ORDER_NOTE_MAX}
                    </p>
                    <button
                        type="button"
                        onClick={saveNote}
                        disabled={!note.trim() || saving}
                        className="h-10 px-5 bg-black text-white text-[10px] uppercase tracking-[0.2em] font-bold disabled:opacity-40 inline-flex items-center gap-2"
                    >
                        {saving && <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />}
                        Guardar nota
                    </button>
                </div>
            </div>
        </section>
    )
}
