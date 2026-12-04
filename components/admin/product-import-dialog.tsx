"use client"

// Price / stock import: pick a CSV, see exactly what would change, then apply.
// Nothing is written until "Aplicar"; the server recalculates against the live catalog.

import { useRef, useState } from "react"
import * as DialogPrimitive from "@radix-ui/react-dialog"
import { Download, FileUp, Loader2, X, AlertTriangle, CheckCircle2 } from "lucide-react"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import type { ImportPlan } from "@/lib/product-admin"

export function ProductImportDialog({
    open,
    onOpenChange,
    onApplied,
}: {
    open: boolean
    onOpenChange: (open: boolean) => void
    onApplied: () => void
}) {
    const [csv, setCsv] = useState<string | null>(null)
    const [fileName, setFileName] = useState("")
    const [plan, setPlan] = useState<ImportPlan | null>(null)
    const [busy, setBusy] = useState<"preview" | "apply" | null>(null)
    const [error, setError] = useState("")
    const inputRef = useRef<HTMLInputElement>(null)

    const reset = () => {
        setCsv(null)
        setFileName("")
        setPlan(null)
        setError("")
        if (inputRef.current) inputRef.current.value = ""
    }

    const send = async (text: string, apply: boolean) => {
        const res = await fetch("/api/admin/products/import", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ csv: text, apply }),
        })
        const data = await res.json().catch(() => ({}))
        if (!res.ok) throw new Error(data.error || "No se pudo leer el archivo")
        return data as { plan: ImportPlan; applied?: number; failed?: { line: number; message: string }[] }
    }

    const onFile = async (file: File | undefined) => {
        if (!file) return
        setError("")
        setPlan(null)
        if (file.size > 1_000_000) {
            setError("El archivo supera 1 MB.")
            return
        }
        const text = await file.text()
        setCsv(text)
        setFileName(file.name)
        setBusy("preview")
        try {
            setPlan((await send(text, false)).plan)
        } catch (e) {
            setError(e instanceof Error ? e.message : "No se pudo leer el archivo")
        } finally {
            setBusy(null)
        }
    }

    const apply = async () => {
        if (!csv) return
        setBusy("apply")
        try {
            const { applied = 0, failed = [] } = await send(csv, true)
            if (failed.length) toast.error(`${applied} actualizados, ${failed.length} con error`, { description: failed[0].message })
            else toast.success(`${applied} ${applied === 1 ? "producto actualizado" : "productos actualizados"}`)
            onApplied()
            reset()
            onOpenChange(false)
        } catch (e) {
            setError(e instanceof Error ? e.message : "No se pudo aplicar la importación")
        } finally {
            setBusy(null)
        }
    }

    return (
        <DialogPrimitive.Root
            open={open}
            onOpenChange={(o) => {
                if (busy === "apply") return
                if (!o) reset()
                onOpenChange(o)
            }}
        >
            <DialogPrimitive.Portal>
                <DialogPrimitive.Overlay className="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm" />
                <DialogPrimitive.Content className="fixed left-1/2 top-1/2 z-50 -translate-x-1/2 -translate-y-1/2 w-[calc(100%-2rem)] max-w-3xl max-h-[calc(100dvh-2rem)] overflow-y-auto bg-white border border-black/10 shadow-2xl p-8 outline-none">
                    <div className="flex items-start justify-between gap-6 mb-6">
                        <div>
                            <DialogPrimitive.Title className="text-xl font-serif font-light text-black uppercase tracking-tight">
                                Importar <span className="font-bold">precios y stock</span>
                            </DialogPrimitive.Title>
                            <DialogPrimitive.Description className="text-xs text-black/60 mt-2 leading-relaxed max-w-xl">
                                Descarga el catálogo, cambia las columnas <strong>Precio</strong>, <strong>Precio antes</strong>, <strong>Stock</strong> o <strong>Estado</strong> (Activo / Borrador) en Excel y vuelve a subirlo. Cada fila se reconoce por su ID o SKU; el resto de columnas no se toca. Verás los cambios antes de aplicarlos.
                            </DialogPrimitive.Description>
                        </div>
                        <DialogPrimitive.Close aria-label="Cerrar" className="h-10 w-10 flex items-center justify-center hover:bg-black/5 shrink-0">
                            <X className="h-5 w-5" aria-hidden="true" />
                        </DialogPrimitive.Close>
                    </div>

                    <div className="flex flex-wrap items-center gap-3 mb-6">
                        <Button asChild variant="outline" className="h-11 rounded-none gap-2 text-[10px] uppercase tracking-widest font-bold border-black/15">
                            <a href="/api/admin/products/export" download>
                                <Download className="h-4 w-4" aria-hidden="true" />
                                Descargar catálogo (CSV)
                            </a>
                        </Button>
                        <label className="inline-flex items-center gap-2 h-11 px-5 bg-black text-white text-[10px] uppercase tracking-widest font-bold cursor-pointer hover:bg-black/85 focus-within:ring-2 focus-within:ring-black focus-within:ring-offset-2">
                            <FileUp className="h-4 w-4" aria-hidden="true" />
                            {fileName ? "Elegir otro archivo" : "Subir CSV"}
                            <input
                                ref={inputRef}
                                type="file"
                                accept=".csv,text/csv"
                                className="sr-only"
                                onChange={(e) => onFile(e.target.files?.[0])}
                                disabled={busy !== null}
                            />
                        </label>
                        {fileName && <span className="text-xs text-black/60 truncate max-w-[16rem]">{fileName}</span>}
                    </div>

                    {busy === "preview" && (
                        <p className="flex items-center gap-2 text-sm text-black/70" role="status">
                            <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> Revisando el archivo…
                        </p>
                    )}
                    {error && (
                        <p className="border border-danger/30 bg-danger/5 text-danger text-sm p-4" role="alert">
                            {error}
                        </p>
                    )}

                    {plan && (
                        <div className="space-y-5" aria-live="polite">
                            <div className="grid grid-cols-3 gap-3 text-center">
                                <div className="border border-black/10 p-4">
                                    <p className="text-2xl font-serif">{plan.changes.length}</p>
                                    <p className="text-[10px] uppercase tracking-widest text-black/60 mt-1">Con cambios</p>
                                </div>
                                <div className="border border-black/10 p-4">
                                    <p className="text-2xl font-serif">{plan.unchanged}</p>
                                    <p className="text-[10px] uppercase tracking-widest text-black/60 mt-1">Sin cambios</p>
                                </div>
                                <div className={`border p-4 ${plan.errors.length ? "border-danger/40 text-danger" : "border-black/10"}`}>
                                    <p className="text-2xl font-serif">{plan.errors.length}</p>
                                    <p className="text-[10px] uppercase tracking-widest mt-1 opacity-80">Con errores (se omiten)</p>
                                </div>
                            </div>

                            {plan.errors.length > 0 && (
                                <ul className="border border-danger/30 bg-danger/5 p-4 space-y-1.5 text-xs text-danger max-h-40 overflow-y-auto">
                                    {plan.errors.slice(0, 50).map((e, i) => (
                                        <li key={i} className="flex gap-2">
                                            <AlertTriangle className="h-3.5 w-3.5 shrink-0 mt-0.5" aria-hidden="true" />
                                            <span>Fila {e.line}: {e.message}</span>
                                        </li>
                                    ))}
                                    {plan.errors.length > 50 && <li>… y {plan.errors.length - 50} más</li>}
                                </ul>
                            )}

                            {plan.changes.length > 0 && (
                                <div className="border border-black/10 max-h-72 overflow-y-auto">
                                    <table className="w-full text-xs">
                                        <caption className="sr-only">Cambios que se aplicarán</caption>
                                        <thead className="bg-[#F9FAFB] sticky top-0">
                                            <tr>
                                                <th scope="col" className="text-left px-4 py-3 font-bold uppercase tracking-widest text-[9px] text-black/60">Producto</th>
                                                <th scope="col" className="text-left px-4 py-3 font-bold uppercase tracking-widest text-[9px] text-black/60">Cambios</th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-black/5">
                                            {plan.changes.map((c) => (
                                                <tr key={c.id}>
                                                    <td className="px-4 py-3 font-medium text-black align-top">{c.name}</td>
                                                    <td className="px-4 py-3 text-black/80">
                                                        {c.changes.map((ch) => (
                                                            <span key={ch.field} className="block">
                                                                {ch.label}: <span className="line-through text-black/50">{ch.from}</span> → <strong>{ch.to}</strong>
                                                            </span>
                                                        ))}
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            )}

                            <div className="flex flex-wrap justify-end gap-3 pt-2">
                                <Button variant="ghost" onClick={reset} disabled={busy !== null} className="h-12 rounded-none text-[10px] uppercase tracking-widest font-bold">
                                    Cancelar
                                </Button>
                                <Button
                                    onClick={apply}
                                    disabled={busy !== null || plan.changes.length === 0}
                                    className="admin-btn-primary h-12 px-6 gap-2"
                                >
                                    {busy === "apply" ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : <CheckCircle2 className="h-4 w-4" aria-hidden="true" />}
                                    {plan.changes.length === 0
                                        ? "Nada que aplicar"
                                        : `Aplicar ${plan.changes.length} ${plan.changes.length === 1 ? "cambio" : "cambios"}`}
                                </Button>
                            </div>
                        </div>
                    )}
                </DialogPrimitive.Content>
            </DialogPrimitive.Portal>
        </DialogPrimitive.Root>
    )
}
