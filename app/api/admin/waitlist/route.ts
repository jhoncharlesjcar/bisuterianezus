import { NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"
import { createAdminClient } from "@/lib/supabase/admin"
import { requireAdmin } from "@/lib/admin-utils"

// GET - Registros de la Lista VIP (productos "Próximamente")
export async function GET() {
    try {
        const supabase = await createClient()
        const { error: authError } = await requireAdmin(supabase, "customers")
        if (authError) {
            return NextResponse.json({ error: authError.message }, { status: authError.status })
        }

        const { data, error } = await createAdminClient()
            .from("waitlist_signups")
            .select("id, email, product_id, product_name, created_at")
            .order("created_at", { ascending: false })
            .limit(2000)

        if (error) {
            return NextResponse.json({ error: error.message }, { status: 500 })
        }

        return NextResponse.json({ signups: data || [] })
    } catch (error) {
        console.error("Error fetching waitlist:", error)
        return NextResponse.json({ error: "Error interno" }, { status: 500 })
    }
}
