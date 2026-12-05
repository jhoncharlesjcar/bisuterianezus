import { NextResponse } from "next/server"
import { revalidateTag } from "next/cache"
import { createClient } from "@/lib/supabase/server"
import { hasAdminArea, getCurrentUser } from "@/lib/admin-utils"
import { createAdminClient } from "@/lib/supabase/admin"
import { SITE_CONFIG_TAG } from "@/lib/cache-tags"
import { LEGAL_TEXT_MAX } from "@/lib/legal-text"

// GET - Obtener configuración del sitio
export async function GET() {
    try {
        const supabase = await createClient()
        
        // Verificar admin
        const isAdmin = await hasAdminArea(supabase, "content")
        if (!isAdmin) {
            return NextResponse.json({ error: "No autorizado" }, { status: 401 })
        }

        // Obtener configuración (asumimos que solo hay una fila)
        const { data, error } = await supabase
            .from("site_config")
            .select("*")
            .maybeSingle()

        if (error && error.code !== "PGRST116") {
            console.error("Error fetching config:", error)
            return NextResponse.json({ error: error.message }, { status: 500 })
        }

        return NextResponse.json({ config: data || {} })
    } catch (error) {
        console.error("Config GET Error:", error)
        return NextResponse.json({ error: "Error interno" }, { status: 500 })
    }
}

// PUT - Actualizar configuración
export async function PUT(request: Request) {
    try {
        const supabase = await createClient()
        const user = await getCurrentUser(supabase)
        
        if (!user) {
            return NextResponse.json({ error: "No autorizado" }, { status: 401 })
        }

        const isAdmin = await hasAdminArea(supabase, "content")
        if (!isAdmin) {
            return NextResponse.json({ error: "Acceso denegado" }, { status: 403 })
        }

        const body = await request.json()

        // Usar adminClient para saltar RLS si la tabla aún no tiene políticas
        const adminClient = createAdminClient()

        // Intentar obtener la fila existente con todas sus columnas para filtrado dinámico
        const { data: existing } = await adminClient
            .from("site_config")
            .select("*")
            .maybeSingle()

        // Filtrar el body para asegurar que solo enviamos columnas reales de la base de datos
        const dbColumns = existing ? Object.keys(existing) : [
            "whatsapp_number", "contact_email", "instagram_url", "facebook_url",
            "tiktok_url", "address", "shipping_policy", "return_policy",
            "terms_conditions", "popup_active", "popup_title", "popup_content",
            "popup_image_url", "popup_link", "announcement_messages"
        ]
        // id/timestamps are managed by the database, never by the client
        const protectedColumns = ["id", "created_at", "updated_at"]

        const filteredBody = {} as any
        Object.keys(body).forEach(key => {
            if (dbColumns.includes(key) && !protectedColumns.includes(key)) {
                filteredBody[key] = body[key]
            }
        })

        // Legal texts are shown on /terminos and in each product page: plain text, bounded
        for (const [key, label] of [["terms_conditions", "Los términos"], ["shipping_policy", "La política de envío"], ["return_policy", "La política de devoluciones"]] as const) {
            if (key in filteredBody) {
                if (filteredBody[key] == null) filteredBody[key] = ""
                if (typeof filteredBody[key] !== "string") {
                    return NextResponse.json({ error: `${label} debe ser texto` }, { status: 400 })
                }
                if (filteredBody[key].length > LEGAL_TEXT_MAX) {
                    return NextResponse.json({ error: `${label} no puede pasar de ${LEGAL_TEXT_MAX.toLocaleString("es-PE")} caracteres` }, { status: 400 })
                }
            }
        }

        // Money fields: must be a valid non-negative amount (they drive what the server charges)
        if ("gift_wrap_enabled" in filteredBody) filteredBody.gift_wrap_enabled = filteredBody.gift_wrap_enabled === true

        for (const [key, label] of [["free_shipping_threshold", "El monto de envío gratis"], ["shipping_cost", "El costo de envío"], ["gift_wrap_price", "El precio del empaque de regalo"]] as const) {
            if (key in filteredBody) {
                const amount = Number(filteredBody[key])
                if (filteredBody[key] === "" || !Number.isFinite(amount) || amount < 0 || amount > 100000) {
                    return NextResponse.json({ error: `${label} debe ser un número mayor o igual a 0` }, { status: 400 })
                }
                filteredBody[key] = Math.round(amount * 100) / 100
            }
        }

        let result;
        if (existing) {
            // Actualizar
            result = await adminClient
                .from("site_config")
                .update(filteredBody)
                .eq("id", existing.id)
                .select()
                .single()
        } else {
            // Crear por primera vez
            result = await adminClient
                .from("site_config")
                .insert([filteredBody])
                .select()
                .single()
        }

        if (result.error) {
            console.error("Admin Config Update Error:", result.error)
            return NextResponse.json({ error: result.error.message }, { status: 500 })
        }

        // Contact details on server-rendered pages (all instances share this cache)
        revalidateTag(SITE_CONFIG_TAG, { expire: 0 })

        return NextResponse.json({ config: result.data })
    } catch (error: any) {
        console.error("Config PUT Error:", error)
        return NextResponse.json({ error: error.message }, { status: 500 })
    }
}
