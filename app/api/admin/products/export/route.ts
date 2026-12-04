import { NextResponse } from "next/server"
import { toCsv } from "@/lib/csv"
import { PRODUCT_CSV_HEADER, productCsvRow } from "@/lib/product-admin"
import { dbErrorMessage, requireAdminUser } from "../_shared"

export const dynamic = "force-dynamic"

// GET - Catálogo (sin archivados) en CSV: sirve de plantilla para importar precios y stock
export async function GET() {
    const auth = await requireAdminUser()
    if ("error" in auth) return auth.error

    const { data, error } = await auth.supabase
        .from("products")
        .select(`*, category:categories!products_category_id_fkey(id, name), collection:categories!products_collection_id_fkey(id, name)`)
        .eq("is_deleted", false)
        .order("name")

    if (error) return NextResponse.json({ error: dbErrorMessage(error, "exportar") }, { status: 500 })

    const csv = toCsv([[...PRODUCT_CSV_HEADER], ...(data ?? []).map(productCsvRow)])
    const stamp = new Date().toLocaleDateString("en-CA", { timeZone: "America/Lima" })
    return new NextResponse(csv, {
        headers: {
            "Content-Type": "text/csv; charset=utf-8",
            "Content-Disposition": `attachment; filename="productos-nezus-${stamp}.csv"`,
            "Cache-Control": "no-store",
        },
    })
}
