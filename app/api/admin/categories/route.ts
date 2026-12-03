import { NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"
import { isUserAdmin } from "@/lib/admin-utils"

// GET - Categorías para el selector del Studio (las destacadas se guardan en studio_config.categories)
export async function GET() {
    try {
        const supabase = await createClient()
        if (!(await isUserAdmin(supabase))) {
            return NextResponse.json({ error: "No autorizado" }, { status: 401 })
        }

        const { data, error } = await supabase
            .from("categories")
            .select("*")
            .order("name", { ascending: true })

        if (error) return NextResponse.json({ error: error.message }, { status: 500 })
        return NextResponse.json({ categories: data })
    } catch (error) {
        return NextResponse.json({ error: "Error interno" }, { status: 500 })
    }
}
