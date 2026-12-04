import type { ProductSpecs } from "@/lib/types"

/** Ficha técnica fields, in the order the product page lists them */
export const SPEC_FIELDS: { key: keyof ProductSpecs; label: string; placeholder: string; max: number }[] = [
    { key: "material", label: "Material", placeholder: "Ej. Cristal checo y aleación hipoalergénica", max: 160 },
    { key: "finish", label: "Baño", placeholder: "Ej. Baño de oro de 18 k", max: 120 },
    { key: "dimensions", label: "Medidas", placeholder: "Ej. 4,5 × 2 cm", max: 120 },
    { key: "weight", label: "Peso", placeholder: "Ej. 6 g por arete", max: 60 },
    { key: "closure", label: "Cierre", placeholder: "Ej. Gancho francés con tope de silicona", max: 120 },
    { key: "care", label: "Cuidados", placeholder: "Ej. Evita perfumes y agua; guárdalo en su bolsa", max: 600 },
]

/** Trims, drops empty values and unknown keys, and caps each field's length */
export function normalizeSpecs(input: unknown): ProductSpecs {
    const out: ProductSpecs = {}
    if (!input || typeof input !== "object" || Array.isArray(input)) return out
    const src = input as Record<string, unknown>
    for (const { key, max } of SPEC_FIELDS) {
        const v = src[key]
        if (typeof v === "string" && v.trim()) out[key] = v.trim().replace(/\s+\n/g, "\n").slice(0, max)
    }
    return out
}

/** The sheet rows to show (without care, which has its own section) */
export function specRows(details: ProductSpecs | null | undefined): { label: string; value: string }[] {
    const specs = normalizeSpecs(details)
    return SPEC_FIELDS.filter((f) => f.key !== "care" && specs[f.key]).map((f) => ({ label: f.label, value: specs[f.key]! }))
}
