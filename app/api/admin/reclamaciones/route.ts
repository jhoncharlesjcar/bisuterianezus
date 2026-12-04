import { NextResponse } from "next/server"
import { z } from "zod"
import { createClient } from "@/lib/supabase/server"
import { requireAdmin } from "@/lib/admin-utils"

export const dynamic = "force-dynamic"

// GET - Lista las hojas de reclamación (más recientes primero)
export async function GET() {
    const supabase = await createClient()
    const { error: authError } = await requireAdmin(supabase, "claims")
    if (authError) return NextResponse.json({ error: authError.message }, { status: authError.status })

    const { data, error } = await supabase
        .from("complaints")
        .select("*")
        .order("created_at", { ascending: false })

    if (error) {
        console.error("[ADMIN_COMPLAINTS] Error:", error.code, error.message)
        const missing = error.code === "42P01" || error.code === "PGRST205"
        return NextResponse.json(
            {
                error: missing
                    ? "Falta crear la tabla del Libro de Reclamaciones: ejecuta la migración 20261202_libro_reclamaciones.sql en Supabase."
                    : "No se pudieron cargar las reclamaciones",
            },
            { status: 500 }
        )
    }

    return NextResponse.json({ complaints: data || [] })
}

const updateSchema = z.object({
    id: z.string().uuid(),
    status: z.enum(["pendiente", "en_proceso", "respondido"]),
    provider_response: z.string().trim().max(4000).optional().default(""),
})

// PUT - Registra la respuesta o el avance de una hoja
export async function PUT(request: Request) {
    const supabase = await createClient()
    const { user, error: authError } = await requireAdmin(supabase, "claims")
    if (authError || !user) {
        return NextResponse.json({ error: authError?.message || "No autorizado" }, { status: authError?.status || 401 })
    }

    const parsed = updateSchema.safeParse(await request.json().catch(() => ({})))
    if (!parsed.success) {
        return NextResponse.json({ error: parsed.error.errors[0]?.message || "Datos inválidos" }, { status: 400 })
    }
    const { id, status, provider_response } = parsed.data

    if (status === "respondido" && provider_response.length < 10) {
        return NextResponse.json(
            { error: "Escribe la respuesta enviada al consumidor antes de marcarla como respondida" },
            { status: 400 }
        )
    }

    const { data, error } = await supabase
        .from("complaints")
        .update({
            status,
            provider_response: provider_response || null,
            responded_at: status === "respondido" ? new Date().toISOString() : null,
            responded_by: status === "respondido" ? user.id : null,
            updated_at: new Date().toISOString(),
        })
        .eq("id", id)
        .select()
        .single()

    if (error) {
        console.error("[ADMIN_COMPLAINTS] Error al actualizar:", error.code, error.message)
        return NextResponse.json({ error: "No se pudo guardar la respuesta" }, { status: 500 })
    }

    return NextResponse.json({ complaint: data })
}
