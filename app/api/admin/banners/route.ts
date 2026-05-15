import { NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"
import { isUserAdmin } from "@/lib/admin-utils"
import { createClient as createSupabaseClient } from "@supabase/supabase-js"

// GET - Obtener banners (Público/Admin)
export async function GET() {
    try {
        const supabase = await createClient()
        const { data, error } = await supabase
            .from("home_banners")
            .select("*")
            .order("display_order", { ascending: true })

        if (error) return NextResponse.json({ error: error.message }, { status: 500 })
        return NextResponse.json({ banners: data })
    } catch (error) {
        return NextResponse.json({ error: "Error interno" }, { status: 500 })
    }
}

// POST - Crear nuevo banner
export async function POST(request: Request) {
    try {
        const supabase = await createClient()
        if (!(await isUserAdmin(supabase))) {
            return NextResponse.json({ error: "No autorizado" }, { status: 401 })
        }

        const body = await request.json()
        const adminClient = createSupabaseClient(
            process.env.NEXT_PUBLIC_SUPABASE_URL!,
            process.env.SUPABASE_SERVICE_ROLE_KEY!
        )

        const { data, error } = await adminClient
            .from("home_banners")
            .insert([body])
            .select()
            .single()

        if (error) return NextResponse.json({ error: error.message }, { status: 500 })
        return NextResponse.json({ banner: data })
    } catch (error: any) {
        return NextResponse.json({ error: error.message }, { status: 500 })
    }
}

// DELETE - Eliminar banner
export async function DELETE(request: Request) {
    try {
        const supabase = await createClient()
        if (!(await isUserAdmin(supabase))) {
            return NextResponse.json({ error: "No autorizado" }, { status: 401 })
        }

        const { searchParams } = new URL(request.url)
        const id = searchParams.get("id")

        if (!id) return NextResponse.json({ error: "ID requerido" }, { status: 400 })

        const adminClient = createSupabaseClient(
            process.env.NEXT_PUBLIC_SUPABASE_URL!,
            process.env.SUPABASE_SERVICE_ROLE_KEY!
        )

        const { error } = await adminClient
            .from("home_banners")
            .delete()
            .eq("id", id)

        if (error) return NextResponse.json({ error: error.message }, { status: 500 })
        return NextResponse.json({ success: true })
    } catch (error: any) {
        return NextResponse.json({ error: error.message }, { status: 500 })
    }
}
