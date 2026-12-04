import { NextResponse } from "next/server"
import { z } from "zod"
import { createClient } from "@/lib/supabase/server"
import { hasAdminArea, getCurrentUser } from "@/lib/admin-utils"

/*
 * The admin form speaks in `discount_type / discount_value / max_uses / is_active / current_uses`.
 * The `coupons` table (and the checkout that reads it) uses `type / amount / usage_limit / active / usage_count`.
 * This route is the only translation point between the two.
 */

type CouponRow = {
    id: string
    code: string
    type: "percentage" | "fixed"
    amount: number | string
    min_purchase: number | string | null
    usage_limit: number | null
    usage_count: number | null
    active: boolean | null
    expires_at: string | null
    created_at: string
}

function toAdminCoupon(row: CouponRow) {
    return {
        id: row.id,
        code: row.code,
        discount_type: row.type,
        discount_value: Number(row.amount),
        min_purchase: row.min_purchase === null ? undefined : Number(row.min_purchase),
        max_uses: row.usage_limit ?? undefined,
        current_uses: row.usage_count ?? 0,
        expires_at: row.expires_at ?? undefined,
        is_active: row.active ?? false,
        created_at: row.created_at,
    }
}

const optionalNumber = z.preprocess(
    (v) => (v === "" || v === null || v === undefined ? null : Number(v)),
    z.number().nonnegative("Los valores no pueden ser negativos").nullable()
)

const optionalInt = z.preprocess(
    (v) => (v === "" || v === null || v === undefined ? null : Number(v)),
    z.number().int("Los usos máximos deben ser un número entero").positive("Los usos máximos deben ser mayores a 0").nullable()
)

const couponSchema = z
    .object({
        code: z
            .string()
            .trim()
            .min(3, "El código debe tener al menos 3 caracteres")
            .max(40, "El código no puede exceder 40 caracteres")
            .regex(/^[A-Za-z0-9_-]+$/, "El código solo puede tener letras, números, guiones y guiones bajos"),
        discount_type: z.enum(["percentage", "fixed"], { message: "Tipo de descuento inválido" }),
        discount_value: z.preprocess(
            (v) => Number(v),
            z.number({ message: "El valor del descuento es requerido" }).positive("El valor del descuento debe ser mayor a 0")
        ),
        min_purchase: optionalNumber.optional(),
        max_uses: optionalInt.optional(),
        // The form sends a plain date (YYYY-MM-DD); it must stay valid until the end of that day in Lima.
        expires_at: z
            .string()
            .optional()
            .nullable()
            .refine((v) => !v || /^\d{4}-\d{2}-\d{2}/.test(v), "Fecha de expiración inválida"),
        is_active: z.boolean().optional(),
    })
    .refine((c) => c.discount_type !== "percentage" || c.discount_value <= 100, {
        message: "Un descuento porcentual no puede superar el 100%",
        path: ["discount_value"],
    })

function toExpiry(value: string | null | undefined): string | null {
    if (!value) return null
    return /^\d{4}-\d{2}-\d{2}$/.test(value) ? `${value}T23:59:59-05:00` : value
}

function firstError(error: z.ZodError): string {
    return error.errors[0]?.message || "Datos inválidos"
}

async function requireAdminClient() {
    const supabase = await createClient()
    const user = await getCurrentUser(supabase)
    if (!user) return { error: NextResponse.json({ error: "No autorizado" }, { status: 401 }) }
    const isAdmin = await hasAdminArea(supabase, "coupons")
    if (!isAdmin) return { error: NextResponse.json({ error: "Acceso denegado" }, { status: 403 }) }
    return { supabase, user }
}

// GET - Listar todos los cupones
export async function GET() {
    try {
        const auth = await requireAdminClient()
        if ("error" in auth) return auth.error

        const { data, error } = await auth.supabase
            .from("coupons")
            .select("*")
            .order("created_at", { ascending: false })

        if (error) {
            console.error("Error fetching coupons:", error.message)
            return NextResponse.json({ error: "No se pudieron cargar los cupones" }, { status: 500 })
        }

        return NextResponse.json({ coupons: (data as CouponRow[]).map(toAdminCoupon) })
    } catch (error) {
        console.error("Error fetching coupons:", error)
        return NextResponse.json({ error: "Error interno" }, { status: 500 })
    }
}

// POST - Crear nuevo cupón
export async function POST(request: Request) {
    try {
        const auth = await requireAdminClient()
        if ("error" in auth) return auth.error

        const parsed = couponSchema.safeParse(await request.json())
        if (!parsed.success) {
            return NextResponse.json({ error: firstError(parsed.error) }, { status: 400 })
        }
        const c = parsed.data

        const { data, error } = await auth.supabase
            .from("coupons")
            .insert({
                code: c.code.toUpperCase(),
                type: c.discount_type,
                amount: c.discount_value,
                min_purchase: c.min_purchase ?? null,
                usage_limit: c.max_uses ?? null,
                usage_count: 0,
                expires_at: toExpiry(c.expires_at),
                active: c.is_active ?? true,
                created_by: auth.user.id,
            })
            .select()
            .single()

        if (error) {
            if (error.code === "23505") {
                return NextResponse.json({ error: "Ya existe un cupón con ese código" }, { status: 400 })
            }
            console.error("Error creating coupon:", error.message)
            return NextResponse.json({ error: "No se pudo crear el cupón" }, { status: 500 })
        }

        return NextResponse.json({ coupon: toAdminCoupon(data as CouponRow) }, { status: 201 })
    } catch (error) {
        console.error("Error creating coupon:", error)
        return NextResponse.json({ error: "Error interno" }, { status: 500 })
    }
}

// PUT - Actualizar cupón (edición completa o solo activar/desactivar)
export async function PUT(request: Request) {
    try {
        const auth = await requireAdminClient()
        if ("error" in auth) return auth.error

        const body = await request.json()
        const id = typeof body?.id === "string" ? body.id : ""
        if (!z.string().uuid().safeParse(id).success) {
            return NextResponse.json({ error: "ID requerido" }, { status: 400 })
        }

        const parsed = couponSchema.innerType().partial().safeParse(body)
        if (!parsed.success) {
            return NextResponse.json({ error: firstError(parsed.error) }, { status: 400 })
        }
        const c = parsed.data

        if (c.discount_type === "percentage" && c.discount_value !== undefined && c.discount_value > 100) {
            return NextResponse.json({ error: "Un descuento porcentual no puede superar el 100%" }, { status: 400 })
        }

        const updateData: Record<string, unknown> = { updated_at: new Date().toISOString() }
        if (c.code !== undefined) updateData.code = c.code.toUpperCase()
        if (c.discount_type !== undefined) updateData.type = c.discount_type
        if (c.discount_value !== undefined) updateData.amount = c.discount_value
        if (c.min_purchase !== undefined) updateData.min_purchase = c.min_purchase
        if (c.max_uses !== undefined) updateData.usage_limit = c.max_uses
        if (c.expires_at !== undefined) updateData.expires_at = toExpiry(c.expires_at)
        if (c.is_active !== undefined) updateData.active = c.is_active

        const { data, error } = await auth.supabase
            .from("coupons")
            .update(updateData)
            .eq("id", id)
            .select()
            .single()

        if (error) {
            if (error.code === "23505") {
                return NextResponse.json({ error: "Ya existe un cupón con ese código" }, { status: 400 })
            }
            console.error("Error updating coupon:", error.message)
            return NextResponse.json({ error: "No se pudo actualizar el cupón" }, { status: 500 })
        }

        return NextResponse.json({ coupon: toAdminCoupon(data as CouponRow) })
    } catch (error) {
        console.error("Error updating coupon:", error)
        return NextResponse.json({ error: "Error interno" }, { status: 500 })
    }
}

// DELETE - Eliminar cupón
export async function DELETE(request: Request) {
    try {
        const auth = await requireAdminClient()
        if ("error" in auth) return auth.error

        const id = new URL(request.url).searchParams.get("id")
        if (!id || !z.string().uuid().safeParse(id).success) {
            return NextResponse.json({ error: "ID requerido" }, { status: 400 })
        }

        const { error } = await auth.supabase.from("coupons").delete().eq("id", id)

        if (error) {
            console.error("Error deleting coupon:", error.message)
            return NextResponse.json({ error: "No se pudo eliminar el cupón" }, { status: 500 })
        }

        return NextResponse.json({ success: true })
    } catch (error) {
        console.error("Error deleting coupon:", error)
        return NextResponse.json({ error: "Error interno" }, { status: 500 })
    }
}
