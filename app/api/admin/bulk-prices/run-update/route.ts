import { NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"
import { requireAdmin } from "@/lib/admin-utils"

// POST — Protected admin endpoint to run bulk price updates
export async function POST() {
    try {
        const supabase = await createClient()
        const { error: authError } = await requireAdmin(supabase)
        if (authError) {
            return NextResponse.json({ error: authError.message }, { status: authError.status })
        }
        
        const updates = [
            { slug: 'aretes', price: 50 },
            { slug: 'collares', price: 75 },
            { slug: 'pulseras', price: 50 }
        ]

        const results = []

        for (const update of updates) {
            // First get the category ID
            const { data: category } = await supabase
                .from("categories")
                .select("id")
                .eq("slug", update.slug)
                .single()

            if (category) {
                const { error } = await supabase
                    .from("products")
                    .update({ price: update.price })
                    .eq("category_id", category.id)
                
                results.push({ 
                    category: update.slug, 
                    price: update.price, 
                    status: error ? `Error: ${error.message}` : 'Success' 
                })
            } else {
                results.push({ category: update.slug, status: 'Category not found' })
            }
        }

        return NextResponse.json({ results })
    } catch (error) {
        return NextResponse.json({ error: "Internal Error" }, { status: 500 })
    }
}
