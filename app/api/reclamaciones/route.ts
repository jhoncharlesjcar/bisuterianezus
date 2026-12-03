import { NextRequest, NextResponse } from "next/server"
import { z } from "zod"
import { createAdminClient } from "@/lib/supabase/admin"
import { checkRateLimit, getClientIp } from "@/lib/rate-limit"
import { addBusinessDays, COMPLAINT_RESPONSE_BUSINESS_DAYS } from "@/lib/legal"

// Text is stored as typed and rendered by React (which escapes it), so no HTML escaping here.
const text = (min: number, max: number, label: string) =>
    z.string().trim().min(min, `${label} es obligatorio`).max(max, `${label} es demasiado largo`)

const complaintSchema = z
    .object({
        consumer_name: text(3, 120, "El nombre"),
        document_type: z.enum(["DNI", "CE", "Pasaporte", "RUC"], { message: "Tipo de documento inválido" }),
        document_number: z.string().trim().regex(/^[A-Za-z0-9-]{6,15}$/, "Número de documento inválido"),
        address: text(5, 200, "El domicilio"),
        phone: z.string().trim().max(20).optional().default(""),
        email: z.string().trim().email("Correo electrónico inválido").max(120),
        is_minor: z.boolean().optional().default(false),
        guardian_name: z.string().trim().max(120).optional().default(""),
        item_type: z.enum(["producto", "servicio"], { message: "Indica si es un producto o un servicio" }),
        order_number: z.string().trim().max(30).optional().default(""),
        amount: z.preprocess(
            (v) => (v === "" || v === null || v === undefined ? null : Number(v)),
            z.number().nonnegative("El monto no puede ser negativo").max(1000000).nullable()
        ),
        item_description: text(3, 500, "La descripción del producto o servicio"),
        complaint_type: z.enum(["reclamo", "queja"], { message: "Indica si es un reclamo o una queja" }),
        detail: text(10, 3000, "El detalle"),
        consumer_request: text(5, 2000, "Tu pedido"),
        accepted: z.literal(true, { errorMap: () => ({ message: "Debes confirmar que los datos son verdaderos" }) }),
    })
    .refine((c) => !c.is_minor || c.guardian_name.length >= 3, {
        message: "Si eres menor de edad, indica el nombre de tu padre, madre o apoderado",
        path: ["guardian_name"],
    })

// POST - Registra una hoja de reclamación (público)
export async function POST(req: NextRequest) {
    try {
        const rate = await checkRateLimit(`complaint:${getClientIp(req)}`, { maxRequests: 3, windowSeconds: 600 })
        if (!rate.success) {
            return NextResponse.json(
                { error: "Ya registraste varias hojas hace poco. Espera unos minutos o escríbenos por WhatsApp." },
                { status: 429 }
            )
        }

        const parsed = complaintSchema.safeParse(await req.json().catch(() => ({})))
        if (!parsed.success) {
            return NextResponse.json({ error: parsed.error.errors[0]?.message || "Datos inválidos" }, { status: 400 })
        }
        const { accepted: _accepted, ...c } = parsed.data

        const supabaseAdmin = createAdminClient()
        const { data, error } = await supabaseAdmin
            .from("complaints")
            .insert({
                ...c,
                phone: c.phone || null,
                guardian_name: c.is_minor ? c.guardian_name : null,
                order_number: c.order_number ? c.order_number.toUpperCase() : null,
                response_due_date: addBusinessDays(new Date(), COMPLAINT_RESPONSE_BUSINESS_DAYS),
            })
            .select("complaint_number, created_at, response_due_date")
            .single()

        if (error || !data) {
            console.error("[COMPLAINTS] Error al registrar:", error?.code, error?.message)
            return NextResponse.json(
                { error: "No pudimos registrar tu hoja. Inténtalo de nuevo o escríbenos por WhatsApp." },
                { status: 500 }
            )
        }

        return NextResponse.json({ complaint: data }, { status: 201 })
    } catch (error) {
        console.error("[COMPLAINTS] Error:", (error as Error).message)
        return NextResponse.json({ error: "Error interno del servidor" }, { status: 500 })
    }
}
