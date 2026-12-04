"use client"

// Options of a piece (largo, talla, baño…) in the product modal. Each row has its own
// stock and SKU; the price is optional (empty = the piece's price).

import { ArrowDown, ArrowUp, Plus, Trash2 } from "lucide-react"
import { VARIANT_LABELS, MAX_VARIANTS } from "@/lib/variants"
import { cn } from "@/lib/utils"

export interface VariantRow {
    id?: string
    name: string
    sku: string
    price: string
    stock_quantity: string
    is_active: boolean
}

export const emptyVariantRow = (): VariantRow => ({ name: "", sku: "", price: "", stock_quantity: "0", is_active: true })

const cell = "admin-input h-11 text-sm"

export function VariantsEditor({
    label,
    rows,
    basePrice,
    onChange,
}: {
    label: string
    rows: VariantRow[]
    basePrice: string
    onChange: (next: { label: string; rows: VariantRow[] }) => void
}) {
    const setRow = (i: number, patch: Partial<VariantRow>) =>
        onChange({ label, rows: rows.map((r, j) => (j === i ? { ...r, ...patch } : r)) })
    const move = (i: number, dir: -1 | 1) => {
        const j = i + dir
        if (j < 0 || j >= rows.length) return
        const next = [...rows]
        ;[next[i], next[j]] = [next[j], next[i]]
        onChange({ label, rows: next })
    }
    const total = rows.filter((r) => r.is_active).reduce((sum, r) => sum + (parseInt(r.stock_quantity, 10) || 0), 0)
    const optionName = label.trim() || "Opción"

    return (
        <fieldset className="col-span-full min-w-0 border border-black/10 p-5 space-y-4">
            <legend className="px-2 text-[9px] uppercase tracking-[0.2em] text-black/60 font-bold">Variantes (opcional)</legend>
            <p className="text-[11px] text-black/60 leading-relaxed">
                Para piezas que se venden en varias opciones (largo del collar, talla del anillo, baño en oro o plata…). Cada opción lleva su propio stock;
                el stock de la pieza pasa a ser la suma. Deja el precio vacío si cuesta lo mismo que la pieza.
            </p>

            {rows.length > 0 && (
                <div className="space-y-2">
                    <label htmlFor="variant_label" className="text-[9px] uppercase tracking-[0.2em] text-black/60 font-bold">
                        ¿Qué cambia entre opciones?
                    </label>
                    <input
                        id="variant_label"
                        list="variant-label-suggestions"
                        value={label}
                        maxLength={30}
                        onChange={(e) => onChange({ label: e.target.value, rows })}
                        className="admin-input h-11 max-w-xs"
                        placeholder="Largo, Talla, Baño…"
                    />
                    <datalist id="variant-label-suggestions">
                        {VARIANT_LABELS.map((l) => <option key={l} value={l} />)}
                    </datalist>
                </div>
            )}

            {rows.length > 0 && (
                <div className="overflow-x-auto">
                    <table className="w-full text-left min-w-[640px]">
                        <caption className="sr-only">Opciones de la pieza</caption>
                        <thead>
                            <tr className="text-[9px] uppercase tracking-[0.15em] text-black/60">
                                <th scope="col" className="pb-2 pr-2 font-bold">{optionName}</th>
                                <th scope="col" className="pb-2 pr-2 font-bold w-28">Stock</th>
                                <th scope="col" className="pb-2 pr-2 font-bold w-32">Precio (S/)</th>
                                <th scope="col" className="pb-2 pr-2 font-bold w-36">SKU</th>
                                <th scope="col" className="pb-2 pr-2 font-bold w-20">Activa</th>
                                <th scope="col" className="pb-2 font-bold w-28"><span className="sr-only">Orden y quitar</span></th>
                            </tr>
                        </thead>
                        <tbody>
                            {rows.map((r, i) => {
                                const n = r.name.trim() || `opción ${i + 1}`
                                return (
                                    <tr key={r.id ?? `new-${i}`} className={cn("align-top", !r.is_active && "opacity-60")}>
                                        <td className="pr-2 pb-2">
                                            <input
                                                aria-label={`Nombre de la ${n}`}
                                                value={r.name}
                                                maxLength={60}
                                                onChange={(e) => setRow(i, { name: e.target.value })}
                                                className={cell}
                                                placeholder={i === 0 ? "Ej: 45 cm" : ""}
                                            />
                                        </td>
                                        <td className="pr-2 pb-2">
                                            <input
                                                aria-label={`Stock de ${n}`}
                                                type="number"
                                                min="0"
                                                step="1"
                                                value={r.stock_quantity}
                                                onChange={(e) => setRow(i, { stock_quantity: e.target.value })}
                                                className={cell}
                                            />
                                        </td>
                                        <td className="pr-2 pb-2">
                                            <input
                                                aria-label={`Precio de ${n}`}
                                                type="number"
                                                min="0"
                                                step="0.01"
                                                value={r.price}
                                                onChange={(e) => setRow(i, { price: e.target.value })}
                                                className={cell}
                                                placeholder={basePrice || "Igual"}
                                            />
                                        </td>
                                        <td className="pr-2 pb-2">
                                            <input
                                                aria-label={`SKU de ${n}`}
                                                value={r.sku}
                                                maxLength={64}
                                                onChange={(e) => setRow(i, { sku: e.target.value })}
                                                className={cn(cell, "uppercase text-xs")}
                                            />
                                        </td>
                                        <td className="pr-2 pb-2">
                                            <label className="h-11 flex items-center gap-2 text-xs cursor-pointer">
                                                <input
                                                    type="checkbox"
                                                    checked={r.is_active}
                                                    onChange={(e) => setRow(i, { is_active: e.target.checked })}
                                                    className="h-4 w-4 accent-black"
                                                />
                                                <span className="sr-only">Mostrar {n} en la tienda</span>
                                                <span aria-hidden="true">{r.is_active ? "Sí" : "No"}</span>
                                            </label>
                                        </td>
                                        <td className="pb-2">
                                            <div className="h-11 flex items-center gap-1">
                                                <button type="button" onClick={() => move(i, -1)} disabled={i === 0} aria-label={`Subir ${n}`} className="h-9 w-9 flex items-center justify-center hover:bg-black/5 disabled:opacity-30">
                                                    <ArrowUp className="h-4 w-4" aria-hidden="true" />
                                                </button>
                                                <button type="button" onClick={() => move(i, 1)} disabled={i === rows.length - 1} aria-label={`Bajar ${n}`} className="h-9 w-9 flex items-center justify-center hover:bg-black/5 disabled:opacity-30">
                                                    <ArrowDown className="h-4 w-4" aria-hidden="true" />
                                                </button>
                                                <button
                                                    type="button"
                                                    onClick={() => onChange({ label, rows: rows.filter((_, j) => j !== i) })}
                                                    aria-label={`Quitar ${n}`}
                                                    className="h-9 w-9 flex items-center justify-center text-red-700 hover:bg-red-50"
                                                >
                                                    <Trash2 className="h-4 w-4" aria-hidden="true" />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                )
                            })}
                        </tbody>
                    </table>
                </div>
            )}

            <div className="flex flex-wrap items-center justify-between gap-3">
                <button
                    type="button"
                    onClick={() => onChange({ label: label || (rows.length === 0 ? "Largo" : label), rows: [...rows, emptyVariantRow()] })}
                    disabled={rows.length >= MAX_VARIANTS}
                    className="inline-flex items-center gap-2 h-10 px-4 border border-black/15 hover:border-black text-[10px] uppercase tracking-widest font-bold disabled:opacity-40"
                >
                    <Plus className="h-4 w-4" aria-hidden="true" />
                    {rows.length === 0 ? "Añadir variantes" : "Añadir opción"}
                </button>
                {rows.length > 0 && (
                    <p className="text-[11px] text-black/70" aria-live="polite">
                        Stock total de la pieza: <strong>{total}</strong>
                    </p>
                )}
            </div>
        </fieldset>
    )
}
