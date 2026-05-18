import { NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"
import { isUserAdmin } from "@/lib/admin-utils"
import { createClient as createSupabaseClient } from "@supabase/supabase-js"
import { promises as fs } from "fs"
import path from "path"

const LOCAL_CMS_PATH = path.join(process.cwd(), "lib", "promotions-cms.json")

// GET - Obtener promociones
export async function GET() {
    try {
        const supabase = await createClient()
        
        // 1. Intentar obtener de Supabase
        const { data, error } = await supabase
            .from("home_promotions")
            .select("*")
            .order("id", { ascending: true })

        if (!error && data && data.length > 0) {
            return NextResponse.json({ promotions: data })
        }

        // 2. Si falla o está vacío, leer del archivo local
        const localData = await fs.readFile(LOCAL_CMS_PATH, "utf-8")
        return NextResponse.json({ promotions: JSON.parse(localData) })
    } catch (error: any) {
        console.error("GET Promotions error, falling back:", error)
        try {
            const localData = await fs.readFile(LOCAL_CMS_PATH, "utf-8")
            return NextResponse.json({ promotions: JSON.parse(localData) })
        } catch (innerError) {
            return NextResponse.json({ error: "No se pudieron cargar las promociones" }, { status: 500 })
        }
    }
}

// PUT - Actualizar promociones
export async function PUT(request: Request) {
    try {
        const supabase = await createClient()
        if (!(await isUserAdmin(supabase))) {
            return NextResponse.json({ error: "No autorizado" }, { status: 401 })
        }

        const body = await request.json()
        const { promotions } = body

        if (!Array.isArray(promotions) || promotions.length !== 3) {
            return NextResponse.json({ error: "Se requieren exactamente 3 promociones" }, { status: 400 })
        }

        // 1. Intentar guardar en Supabase usando el cliente admin
        const adminClient = createSupabaseClient(
            process.env.NEXT_PUBLIC_SUPABASE_URL!,
            process.env.SUPABASE_SERVICE_ROLE_KEY!
        )

        let dbSuccess = false
        try {
            // Intentarupsert o inserción individual
            for (const promo of promotions) {
                const { error: upsertError } = await adminClient
                    .from("home_promotions")
                    .upsert({
                        id: promo.id,
                        title: promo.title,
                        subtitle: promo.subtitle,
                        description: promo.description,
                        link: promo.link,
                        image_url: promo.image_url,
                        countdown_date: promo.countdown_date,
                        show_countdown: promo.show_countdown
                    })
                
                if (upsertError) throw upsertError
            }
            dbSuccess = true
        } catch (dbError) {
            console.warn("Falla al escribir en Supabase. Escribiendo de forma local:", dbError)
        }

        // 2. Escribir en el archivo local para mantener sincronizados los cambios
        await fs.writeFile(LOCAL_CMS_PATH, JSON.stringify(promotions, null, 2), "utf-8")

        return NextResponse.json({ success: true, dbSynced: dbSuccess })
    } catch (error: any) {
        return NextResponse.json({ error: error.message }, { status: 500 })
    }
}
