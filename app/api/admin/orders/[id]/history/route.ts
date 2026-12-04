import { NextResponse } from "next/server"
import { z } from "zod"
import { createClient } from "@/lib/supabase/server"
import { createAdminClient } from "@/lib/supabase/admin"
import { requireAdmin } from "@/lib/admin-utils"
import { buildOrderTimeline, cleanOrderNote, type OrderLogEntry } from "@/lib/order-timeline"

export const dynamic = "force-dynamic"

// Historial del pedido y notas internas del equipo. Las notas viven en site_audit_logs
// (acción NOTE): solo se leen con service role, el cliente nunca las ve, y quedan con
// autor y hora sin poder editarse ni borrarse.

type Params = { params: Promise<{ id: string }> }

async function authorize(params: Params["params"]) {
    const { id } = await params
    if (!z.string().uuid().safeParse(id).success) {
        return { error: NextResponse.json({ error: "ID de pedido inválido" }, { status: 400 }) }
    }
    const supabase = await createClient()
    const { user, error } = await requireAdmin(supabase, "orders")
    if (error || !user) {
        return { error: NextResponse.json({ error: error?.message ?? "No autorizado" }, { status: error?.status ?? 401 }) }
    }
    return { id, user }
}

async function withNames(
    admin: ReturnType<typeof createAdminClient>,
    rows: { id: string; action: string; details: string | null; user_id: string | null; created_at: string }[],
): Promise<OrderLogEntry[]> {
    const ids = [...new Set(rows.map((r) => r.user_id).filter((v): v is string => !!v))]
    const { data: profiles } = ids.length
        ? await admin.from("profiles").select("id, full_name, email").in("id", ids)
        : { data: [] as { id: string; full_name: string | null; email: string | null }[] }
    const names = new Map((profiles ?? []).map((p) => [p.id, p.full_name || p.email || "Administrador"]))
    return rows.map((r) => ({
        id: r.id,
        action: r.action,
        details: r.details,
        created_at: r.created_at,
        user_name: r.user_id ? names.get(r.user_id) ?? "Administrador" : "Sistema",
    }))
}

export async function GET(_request: Request, { params }: Params) {
    try {
        const auth = await authorize(params)
        if ("error" in auth) return auth.error

        const admin = createAdminClient()
        const { data: order } = await admin
            .from("orders")
            .select("*")
            .eq("id", auth.id)
            .maybeSingle()
        if (!order) return NextResponse.json({ error: "Pedido no encontrado" }, { status: 404 })

        const { data: rows, error } = await admin
            .from("site_audit_logs")
            .select("id, action, details, user_id, created_at")
            .eq("entity_type", "ORDER")
            .eq("entity_id", auth.id)
            .order("created_at", { ascending: true })
            .limit(300)
        if (error) {
            console.error("[ORDER_HISTORY] GET:", error.message)
            return NextResponse.json({ error: "No se pudo cargar el historial" }, { status: 500 })
        }

        const logs = await withNames(admin, rows ?? [])
        return NextResponse.json({ timeline: buildOrderTimeline(order, logs) })
    } catch (error) {
        console.error("[ORDER_HISTORY] GET:", (error as Error).message)
        return NextResponse.json({ error: "Error interno" }, { status: 500 })
    }
}

export async function POST(request: Request, { params }: Params) {
    try {
        const auth = await authorize(params)
        if ("error" in auth) return auth.error

        const body = await request.json().catch(() => ({}))
        const cleaned = cleanOrderNote((body as { note?: unknown }).note)
        if ("error" in cleaned) return NextResponse.json({ error: cleaned.error }, { status: 400 })

        const admin = createAdminClient()
        const { data: order } = await admin.from("orders").select("id").eq("id", auth.id).maybeSingle()
        if (!order) return NextResponse.json({ error: "Pedido no encontrado" }, { status: 404 })

        const { data: row, error } = await admin
            .from("site_audit_logs")
            .insert({
                action: "NOTE",
                entity_type: "ORDER",
                entity_id: auth.id,
                details: cleaned.note,
                user_id: auth.user.id,
                created_at: new Date().toISOString(),
            })
            .select("id, action, details, user_id, created_at")
            .single()
        if (error || !row) {
            console.error("[ORDER_HISTORY] POST:", error?.message)
            return NextResponse.json({ error: "No se pudo guardar la nota" }, { status: 500 })
        }

        const [entry] = await withNames(admin, [row])
        return NextResponse.json({ entry })
    } catch (error) {
        console.error("[ORDER_HISTORY] POST:", (error as Error).message)
        return NextResponse.json({ error: "Error interno" }, { status: 500 })
    }
}
