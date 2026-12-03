"use client"

import { useState } from "react"
import Link from "next/link"
import { Loader2, Printer } from "lucide-react"

type Provider = { businessName: string; ruc: string; address: string }

type Receipt = {
    complaint_number: string
    created_at: string
    response_due_date: string
}

const initialForm = {
    consumer_name: "",
    document_type: "DNI",
    document_number: "",
    address: "",
    phone: "",
    email: "",
    is_minor: false,
    guardian_name: "",
    item_type: "producto",
    order_number: "",
    amount: "",
    item_description: "",
    complaint_type: "reclamo",
    detail: "",
    consumer_request: "",
    accepted: false,
}

const inputClass =
    "w-full bg-white border border-black/15 px-4 h-12 text-sm font-light focus:outline-none focus:border-black transition-colors"
const labelClass = "block text-[11px] font-bold uppercase tracking-widest text-black/70 mb-2"

function formatLimaDate(value: string, withTime = false) {
    const date = value.length === 10 ? new Date(`${value}T12:00:00Z`) : new Date(value)
    return date.toLocaleString("es-PE", {
        timeZone: "America/Lima",
        day: "2-digit",
        month: "long",
        year: "numeric",
        ...(withTime ? { hour: "2-digit", minute: "2-digit" } : {}),
    })
}

export function ComplaintForm({ provider }: { provider: Provider }) {
    const [form, setForm] = useState(initialForm)
    const [submitting, setSubmitting] = useState(false)
    const [error, setError] = useState<string | null>(null)
    const [receipt, setReceipt] = useState<Receipt | null>(null)

    const set = <K extends keyof typeof initialForm>(key: K, value: (typeof initialForm)[K]) =>
        setForm((prev) => ({ ...prev, [key]: value }))

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        setError(null)
        setSubmitting(true)
        try {
            const res = await fetch("/api/reclamaciones", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(form),
            })
            const data = await res.json().catch(() => ({}))
            if (!res.ok) throw new Error(data.error || "No pudimos registrar tu hoja. Inténtalo de nuevo.")
            setReceipt(data.complaint)
            window.scrollTo({ top: 0, behavior: "smooth" })
        } catch (err) {
            setError(err instanceof Error ? err.message : "No pudimos registrar tu hoja. Inténtalo de nuevo.")
        } finally {
            setSubmitting(false)
        }
    }

    if (receipt) {
        return (
            <section aria-live="polite" className="bg-white border border-black/10 p-6 md:p-8 space-y-6 print:border-0">
                <div>
                    <p className="text-[11px] font-bold uppercase tracking-widest text-emerald-700 mb-2">Hoja registrada</p>
                    <h2 className="text-2xl font-serif font-light">Hoja de reclamación N.º {receipt.complaint_number}</h2>
                    <p className="text-sm text-black/60 font-light mt-2">
                        Registrada el {formatLimaDate(receipt.created_at, true)}. Responderemos a <strong className="font-medium">{form.email}</strong> a
                        más tardar el <strong className="font-medium">{formatLimaDate(receipt.response_due_date)}</strong>.
                        Guarda o imprime esta constancia.
                    </p>
                </div>

                <dl className="grid sm:grid-cols-[180px_1fr] gap-x-4 gap-y-2 text-sm font-light border-t border-black/5 pt-6">
                    <dt className="text-black/50">Proveedor</dt>
                    <dd>{[provider.businessName, provider.ruc && `RUC ${provider.ruc}`].filter(Boolean).join(" · ") || "Nezus"}</dd>
                    <dt className="text-black/50">Consumidor</dt>
                    <dd>{form.consumer_name} · {form.document_type} {form.document_number}</dd>
                    {form.is_minor && (
                        <>
                            <dt className="text-black/50">Padre, madre o apoderado</dt>
                            <dd>{form.guardian_name}</dd>
                        </>
                    )}
                    <dt className="text-black/50">Domicilio</dt>
                    <dd>{form.address}</dd>
                    <dt className="text-black/50">Contacto</dt>
                    <dd>{[form.email, form.phone].filter(Boolean).join(" · ")}</dd>
                    <dt className="text-black/50">Bien contratado</dt>
                    <dd className="capitalize">
                        {form.item_type}
                        {form.order_number && ` · Pedido ${form.order_number.toUpperCase()}`}
                        {form.amount && ` · S/ ${Number(form.amount).toFixed(2)}`}
                    </dd>
                    <dt className="text-black/50">Descripción</dt>
                    <dd className="whitespace-pre-line">{form.item_description}</dd>
                    <dt className="text-black/50">Tipo</dt>
                    <dd className="capitalize">{form.complaint_type}</dd>
                    <dt className="text-black/50">Detalle</dt>
                    <dd className="whitespace-pre-line">{form.detail}</dd>
                    <dt className="text-black/50">Pedido del consumidor</dt>
                    <dd className="whitespace-pre-line">{form.consumer_request}</dd>
                </dl>

                <div className="flex flex-wrap gap-4 print:hidden">
                    <button
                        type="button"
                        onClick={() => window.print()}
                        className="inline-flex items-center gap-2 bg-black text-white h-12 px-6 text-xs uppercase tracking-widest hover:bg-black/80 transition-colors"
                    >
                        <Printer className="w-4 h-4" /> Imprimir o guardar PDF
                    </button>
                    <Link href="/" className="inline-flex items-center h-12 px-6 text-xs uppercase tracking-widest border border-black/15 hover:border-black transition-colors">
                        Volver a la tienda
                    </Link>
                </div>
            </section>
        )
    }

    return (
        <form onSubmit={handleSubmit} className="bg-white border border-black/5 p-6 md:p-8 space-y-10">
            <fieldset className="space-y-5">
                <legend className="text-xs font-bold uppercase tracking-widest text-black/80 border-b border-black/5 pb-3 mb-5 w-full">
                    1. Identificación del consumidor
                </legend>
                <div>
                    <label htmlFor="lr-name" className={labelClass}>Nombre completo *</label>
                    <input id="lr-name" required autoComplete="name" className={inputClass} value={form.consumer_name} onChange={(e) => set("consumer_name", e.target.value)} />
                </div>
                <div className="grid sm:grid-cols-[160px_1fr] gap-4">
                    <div>
                        <label htmlFor="lr-doc-type" className={labelClass}>Documento *</label>
                        <select id="lr-doc-type" className={inputClass} value={form.document_type} onChange={(e) => set("document_type", e.target.value)}>
                            <option value="DNI">DNI</option>
                            <option value="CE">Carné de extranjería</option>
                            <option value="Pasaporte">Pasaporte</option>
                            <option value="RUC">RUC</option>
                        </select>
                    </div>
                    <div>
                        <label htmlFor="lr-doc" className={labelClass}>Número de documento *</label>
                        <input id="lr-doc" required inputMode="numeric" className={inputClass} value={form.document_number} onChange={(e) => set("document_number", e.target.value)} />
                    </div>
                </div>
                <div>
                    <label htmlFor="lr-address" className={labelClass}>Domicilio *</label>
                    <input id="lr-address" required autoComplete="street-address" className={inputClass} value={form.address} onChange={(e) => set("address", e.target.value)} />
                </div>
                <div className="grid sm:grid-cols-2 gap-4">
                    <div>
                        <label htmlFor="lr-email" className={labelClass}>Correo electrónico *</label>
                        <input id="lr-email" type="email" required autoComplete="email" className={inputClass} value={form.email} onChange={(e) => set("email", e.target.value)} />
                    </div>
                    <div>
                        <label htmlFor="lr-phone" className={labelClass}>Teléfono</label>
                        <input id="lr-phone" type="tel" autoComplete="tel" className={inputClass} value={form.phone} onChange={(e) => set("phone", e.target.value)} />
                    </div>
                </div>
                <label className="flex items-center gap-3 text-sm font-light cursor-pointer">
                    <input type="checkbox" className="w-4 h-4 accent-black" checked={form.is_minor} onChange={(e) => set("is_minor", e.target.checked)} />
                    Soy menor de edad
                </label>
                {form.is_minor && (
                    <div>
                        <label htmlFor="lr-guardian" className={labelClass}>Nombre del padre, madre o apoderado *</label>
                        <input id="lr-guardian" required className={inputClass} value={form.guardian_name} onChange={(e) => set("guardian_name", e.target.value)} />
                    </div>
                )}
            </fieldset>

            <fieldset className="space-y-5">
                <legend className="text-xs font-bold uppercase tracking-widest text-black/80 border-b border-black/5 pb-3 mb-5 w-full">
                    2. Identificación del bien contratado
                </legend>
                <div className="flex gap-6 text-sm font-light">
                    {(["producto", "servicio"] as const).map((type) => (
                        <label key={type} className="flex items-center gap-2 cursor-pointer capitalize">
                            <input type="radio" name="item_type" className="accent-black" checked={form.item_type === type} onChange={() => set("item_type", type)} />
                            {type}
                        </label>
                    ))}
                </div>
                <div className="grid sm:grid-cols-2 gap-4">
                    <div>
                        <label htmlFor="lr-order" className={labelClass}>N.º de pedido (si lo tienes)</label>
                        <input id="lr-order" placeholder="NZ-20261202-1234" className={inputClass} value={form.order_number} onChange={(e) => set("order_number", e.target.value)} />
                    </div>
                    <div>
                        <label htmlFor="lr-amount" className={labelClass}>Monto reclamado (S/)</label>
                        <input id="lr-amount" type="number" min="0" step="0.01" inputMode="decimal" className={inputClass} value={form.amount} onChange={(e) => set("amount", e.target.value)} />
                    </div>
                </div>
                <div>
                    <label htmlFor="lr-item" className={labelClass}>Descripción del producto o servicio *</label>
                    <input id="lr-item" required className={inputClass} value={form.item_description} onChange={(e) => set("item_description", e.target.value)} />
                </div>
            </fieldset>

            <fieldset className="space-y-5">
                <legend className="text-xs font-bold uppercase tracking-widest text-black/80 border-b border-black/5 pb-3 mb-5 w-full">
                    3. Detalle de la reclamación
                </legend>
                <div className="flex gap-6 text-sm font-light">
                    {(["reclamo", "queja"] as const).map((type) => (
                        <label key={type} className="flex items-center gap-2 cursor-pointer capitalize">
                            <input type="radio" name="complaint_type" className="accent-black" checked={form.complaint_type === type} onChange={() => set("complaint_type", type)} />
                            {type}
                        </label>
                    ))}
                </div>
                <div>
                    <label htmlFor="lr-detail" className={labelClass}>Detalle *</label>
                    <textarea id="lr-detail" required minLength={10} rows={5} className={`${inputClass} h-auto py-3 resize-y`} value={form.detail} onChange={(e) => set("detail", e.target.value)} />
                </div>
                <div>
                    <label htmlFor="lr-request" className={labelClass}>¿Qué solicitas? *</label>
                    <textarea id="lr-request" required minLength={5} rows={3} className={`${inputClass} h-auto py-3 resize-y`} value={form.consumer_request} onChange={(e) => set("consumer_request", e.target.value)} />
                </div>
            </fieldset>

            <label className="flex items-start gap-3 text-sm font-light cursor-pointer">
                <input type="checkbox" required className="w-4 h-4 mt-0.5 accent-black" checked={form.accepted} onChange={(e) => set("accepted", e.target.checked)} />
                <span>
                    Declaro que los datos consignados son verdaderos y autorizo su uso para atender esta reclamación, según la{" "}
                    <Link href="/politica-privacidad" className="underline underline-offset-2">Política de Privacidad</Link>.
                </span>
            </label>

            {error && (
                <div role="alert" className="p-4 bg-red-50 border border-red-200 text-red-700 text-sm">
                    {error}
                </div>
            )}

            <button
                type="submit"
                disabled={submitting}
                className="w-full bg-black text-white h-14 text-xs uppercase tracking-widest hover:bg-black/80 disabled:opacity-60 transition-colors inline-flex items-center justify-center gap-3"
            >
                {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
                {submitting ? "Registrando..." : "Registrar hoja de reclamación"}
            </button>
        </form>
    )
}
