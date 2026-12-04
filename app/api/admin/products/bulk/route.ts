import { NextResponse, after } from "next/server"
import { z } from "zod"
import { logAuditAction } from "@/lib/audit-utils"
import { ARCHIVE_SUFFIX, dbErrorMessage, refreshStorefront, requireAdminUser, uniqueSlug } from "../_shared"

export const dynamic = "force-dynamic"

const bulkSchema = z.object({
    ids: z.array(z.string().uuid("ID de producto inválido")).min(1, "Selecciona al menos un producto").max(200, "Máximo 200 productos a la vez"),
    action: z.enum(["publish", "draft", "archive", "restore", "feature", "unfeature", "set_category", "set_collection"]),
    value: z.string().uuid("Elige una categoría válida").nullable().optional(),
})

const LABELS: Record<z.infer<typeof bulkSchema>["action"], string> = {
    publish: "publicados",
    draft: "pasados a borrador",
    archive: "archivados",
    restore: "restaurados como borrador",
    feature: "destacados",
    unfeature: "sin destacar",
    set_category: "con categoría nueva",
    set_collection: "con colección nueva",
}

// POST - Acción masiva sobre varios productos del panel
export async function POST(request: Request) {
    try {
        const auth = await requireAdminUser()
        if ("error" in auth) return auth.error
        const { supabase, user } = auth

        const parsed = bulkSchema.safeParse(await request.json().catch(() => ({})))
        if (!parsed.success) {
            return NextResponse.json({ error: parsed.error.errors.map((e) => e.message).join(", ") }, { status: 400 })
        }
        const { ids, action, value } = parsed.data
        if (action === "set_category" && !value) {
            return NextResponse.json({ error: "Elige la categoría" }, { status: 400 })
        }

        const now = new Date().toISOString()
        let updated = 0

        if (action === "archive" || action === "restore") {
            // Per product: the slug gets (or loses) the archive suffix
            const { data: rows, error } = await supabase
                .from("products")
                .select("id, slug, stock_quantity, is_deleted")
                .in("id", ids)
                .eq("is_deleted", action === "restore")
            if (error) return NextResponse.json({ error: dbErrorMessage(error, "actualizar") }, { status: 500 })

            for (const p of rows ?? []) {
                const changes =
                    action === "archive"
                        ? {
                              status: "archived",
                              is_deleted: true,
                              in_stock: false,
                              featured: false,
                              slug: ARCHIVE_SUFFIX.test(p.slug) ? p.slug : `${p.slug}-archivado-${p.id.slice(0, 8)}`,
                              updated_at: now,
                          }
                        : {
                              status: "draft",
                              is_deleted: false,
                              in_stock: p.stock_quantity > 0,
                              slug: await uniqueSlug(supabase, p.slug.replace(ARCHIVE_SUFFIX, ""), p.id),
                              updated_at: now,
                          }
                const { error: upErr } = await supabase.from("products").update(changes).eq("id", p.id)
                if (!upErr) updated++
            }
        } else {
            const changes: Record<string, unknown> = { updated_at: now }
            if (action === "publish") changes.status = "active"
            if (action === "draft") changes.status = "draft"
            if (action === "feature") changes.featured = true
            if (action === "unfeature") changes.featured = false
            if (action === "set_category") changes.category_id = value
            if (action === "set_collection") changes.collection_id = value ?? null

            const { data, error } = await supabase
                .from("products")
                .update(changes)
                .in("id", ids)
                .eq("is_deleted", false)
                .select("id")
            if (error) return NextResponse.json({ error: dbErrorMessage(error, "actualizar") }, { status: 500 })
            updated = data?.length ?? 0
        }

        after(async () => {
            await logAuditAction({
                action: action === "archive" ? "DELETE" : "UPDATE",
                entity_type: "PRODUCT",
                entity_id: ids[0],
                details: `Acción masiva: ${updated} productos ${LABELS[action]}${value ? ` (${value})` : ""}`,
                user_id: user.id,
            })
        })
        refreshStorefront()

        return NextResponse.json({ updated, skipped: ids.length - updated })
    } catch (error) {
        console.error("[ADMIN_PRODUCTS_BULK]", error)
        return NextResponse.json({ error: "Error interno" }, { status: 500 })
    }
}
