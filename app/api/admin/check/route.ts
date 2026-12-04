import { NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"
import { getAdminAccess } from "@/lib/admin-utils"

export const dynamic = "force-dynamic"

// GET - ¿Es admin el usuario actual? Devuelve su rol y las secciones del panel que puede usar
export async function GET() {
    try {
        const supabase = await createClient()
        const { data: { user } } = await supabase.auth.getUser()

        if (!user) {
            return NextResponse.json({ isAdmin: false, role: null }, { status: 401 })
        }

        const access = await getAdminAccess(supabase)
        if (!access) return NextResponse.json({ isAdmin: false, role: null })

        return NextResponse.json({
            isAdmin: true,
            role: { role: access.role, permissions: access.capabilities },
            access,
        })
    } catch (error) {
        console.error("Admin check error:", error)
        return NextResponse.json({ error: "Internal server error", isAdmin: false, role: null }, { status: 500 })
    }
}
