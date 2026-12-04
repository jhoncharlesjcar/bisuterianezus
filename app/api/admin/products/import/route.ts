import { NextResponse, after } from "next/server"
import { z } from "zod"
import { logAuditAction } from "@/lib/audit-utils"
import { parseCsv } from "@/lib/csv"
import { planProductImport } from "@/lib/product-admin"
import type { Product } from "@/lib/types"
import { dbErrorMessage, refreshStorefront, requireAdminUser } from "../_shared"

export const dynamic = "force-dynamic"

const MAX_BYTES = 1_000_000
const MAX_ROWS = 2000

const importSchema = z.object({
    csv: z.string().min(1, "El archivo está vacío").max(MAX_BYTES, "El archivo supera 1 MB"),
    /** false = only preview the changes; true = write them */
    apply: z.boolean().default(false),
})

// POST - Actualiza precio, precio antes, stock y estado desde un CSV.
// Primero se previsualiza (apply: false); al confirmar se vuelve a calcular contra la base
// actual y solo entonces se escribe.
export async function POST(request: Request) {
    try {
        const auth = await requireAdminUser()
        if ("error" in auth) return auth.error
        const { supabase, user } = auth

        const parsed = importSchema.safeParse(await request.json().catch(() => ({})))
        if (!parsed.success) {
            return NextResponse.json({ error: parsed.error.errors.map((e) => e.message).join(", ") }, { status: 400 })
        }
        const rows = parseCsv(parsed.data.csv)
        if (rows.length > MAX_ROWS + 1) {
            return NextResponse.json({ error: `Máximo ${MAX_ROWS} productos por archivo` }, { status: 400 })
        }

        const { data: products, error } = await supabase
            .from("products")
            .select("id, name, sku, price, compare_at_price, stock_quantity, status, is_deleted, low_stock_threshold")
            .eq("is_deleted", false)
        if (error) return NextResponse.json({ error: dbErrorMessage(error, "cargar") }, { status: 500 })

        const plan = planProductImport(rows, (products ?? []) as Product[])
        if (!parsed.data.apply) return NextResponse.json({ plan })

        let applied = 0
        const failed: { line: number; message: string }[] = []
        const now = new Date().toISOString()
        for (const change of plan.changes) {
            const { error: upErr } = await supabase
                .from("products")
                .update({ ...change.update, updated_at: now })
                .eq("id", change.id)
                .eq("is_deleted", false)
            if (upErr) failed.push({ line: change.line, message: `${change.name}: ${dbErrorMessage(upErr, "actualizar")}` })
            else applied++
        }

        if (applied > 0) {
            after(async () => {
                await logAuditAction({
                    action: "UPDATE",
                    entity_type: "PRODUCT",
                    entity_id: plan.changes[0].id,
                    details: `Importación CSV: ${applied} productos actualizados (precio, stock o estado)`,
                    user_id: user.id,
                })
            })
            refreshStorefront()
        }

        return NextResponse.json({ plan, applied, failed })
    } catch (error) {
        console.error("[ADMIN_PRODUCTS_IMPORT]", error)
        return NextResponse.json({ error: "Error interno" }, { status: 500 })
    }
}
