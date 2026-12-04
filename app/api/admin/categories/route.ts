import { NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"
import { hasAdminArea } from "@/lib/admin-utils"

// GET - Categorías para el selector del Studio (las destacadas se guardan en studio_config.categories)
export async function GET() {
    try {
        const supabase = await createClient()
        if (!(await hasAdminArea(supabase, "products", "content"))) {
            return NextResponse.json({ error: "No autorizado" }, { status: 401 })
        }

        const [{ data, error }, { data: products }] = await Promise.all([
            supabase.from("categories").select("*").order("name", { ascending: true }),
            supabase.from("products").select("category_id, collection_id").eq("is_deleted", false),
        ])

        if (error) return NextResponse.json({ error: error.message }, { status: 500 })
        // How each row is used, so the panel can offer it as a category, a collection or both
        const categories = (data ?? []).map((c) => ({
            ...c,
            as_category: (products ?? []).filter((p) => p.category_id === c.id).length,
            as_collection: (products ?? []).filter((p) => p.collection_id === c.id).length,
        }))
        return NextResponse.json({ categories })
    } catch (error) {
        return NextResponse.json({ error: "Error interno" }, { status: 500 })
    }
}
