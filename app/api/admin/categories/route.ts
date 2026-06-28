import { NextResponse, after } from "next/server"
import { createClient } from "@/lib/supabase/server"
import { isUserAdmin } from "@/lib/admin-utils"
import { createClient as createSupabaseClient } from "@supabase/supabase-js"
import { serverCache, CACHE_KEYS } from "@/lib/cache"

// GET - Obtener todas las categorías para el selector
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

// PUT - Actualizar el estado de categorías destacadas (is_featured)
export async function PUT(request: Request) {
    try {
        const supabase = await createClient()
        if (!(await isUserAdmin(supabase))) {
            return NextResponse.json({ error: "No autorizado" }, { status: 401 })
        }

        const body = await request.json()
        const { featuredIds } = body // Array de IDs de categorías que deben ser destacadas

        if (!Array.isArray(featuredIds)) {
            return NextResponse.json({ error: "featuredIds debe ser un arreglo de IDs" }, { status: 400 })
        }

        const adminClient = createSupabaseClient(
            process.env.NEXT_PUBLIC_SUPABASE_URL!,
            process.env.SUPABASE_SERVICE_ROLE_KEY!
        )

        // Primero, removemos el estado destacado de todas las categorías
        const { error: resetError } = await adminClient
            .from("categories")
            .update({ is_featured: false })
            .neq("id", "00000000-0000-0000-0000-000000000000") // Condición tonta obligatoria si RLS o Supabase requiere filtro

        if (resetError) {
            // Si falla por falta de filtro, intentamos sin filtro o con un array
            const { error: resetError2 } = await adminClient
                .from("categories")
                .update({ is_featured: false })
                .gt("created_at", "1970-01-01")
            
            if (resetError2) return NextResponse.json({ error: resetError2.message }, { status: 500 })
        }

        // Si hay IDs seleccionados, los marcamos como destacados
        if (featuredIds.length > 0) {
            const { error: updateError } = await adminClient
                .from("categories")
                .update({ is_featured: true })
                .in("id", featuredIds)

            if (updateError) return NextResponse.json({ error: updateError.message }, { status: 500 })
        }

        // Invalidate categories cache in the background
        after(() => {
            serverCache.invalidate(CACHE_KEYS.CATEGORIES)
        })

        return NextResponse.json({ success: true })
    } catch (error: any) {
        return NextResponse.json({ error: error.message }, { status: 500 })
    }
}
