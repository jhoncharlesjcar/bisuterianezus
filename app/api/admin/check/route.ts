import { NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"

export async function GET() {
    try {
        const supabase = await createClient()
        const { data: { user } } = await supabase.auth.getUser()

        if (!user) {
            return NextResponse.json({ isAdmin: false }, { status: 401 })
        }

        // Only admin_roles is the source of truth for authorization
        const { data: adminRole } = await supabase
            .from("admin_roles")
            .select("role, permissions")
            .eq("user_id", user.id)
            .single()

        if (adminRole) {
            return NextResponse.json({ 
                isAdmin: true, 
                role: adminRole 
            })
        }

        return NextResponse.json({ isAdmin: false, role: null })
    } catch (error) {
        console.error("Admin check error:", error)
        return NextResponse.json({ error: "Internal server error", isAdmin: false, role: null }, { status: 500 })
    }
}
