import { NextRequest, NextResponse } from 'next/server';
import { createClient } from "@/lib/supabase/server"
import { requireAdmin } from "@/lib/admin-utils"
import { createAdminClient } from "@/lib/supabase/admin"

// POST — Protected admin endpoint to manage Christmas/Limited Edition products
export async function POST(req: NextRequest) {
    try {
        const supabase = await createClient()
        const { error: authError } = await requireAdmin(supabase)
        if (authError) {
            return NextResponse.json({ error: authError.message }, { status: authError.status })
        }

        const supabaseAdmin = createAdminClient()

        // 1. Insert the new Category "Edición Limitada"
        const newCollectionId = 'c0000000-0000-4000-a000-000000000005';
        const { data: categoryData, error: categoryError } = await supabaseAdmin
            .from('categories')
            .upsert({
                id: newCollectionId,
                name: 'Edición Limitada',
                slug: 'edicion-limitada',
                description: 'Exclusivas piezas efímeras navideñas creadas con luz y magia.',
                image_url: 'https://res.cloudinary.com/dn36m0jer/image/upload/v1771386092/nezus/products/christmas-tree-earrings-1.jpg'
            })
            .select();

        if (categoryError) throw categoryError;

        // 2. Fetch all products with Christmas themes
        const { data: christmasProducts, error: fetchError } = await supabaseAdmin
            .from('products')
            .select('id, name')
            .or('name.ilike.%navidad%,name.ilike.%navideñ%,description.ilike.%navidad%,description.ilike.%navideñ%');

        if (fetchError) throw fetchError;

        if (!christmasProducts || christmasProducts.length === 0) {
            return NextResponse.json({ message: "No christmas products found, but category created." });
        }

        const updated = [];

        // 3. Update their category_id to the new Edición Limitada UUID
        for (const product of christmasProducts) {
            const { data, error } = await supabaseAdmin
                .from('products')
                .update({
                    category_id: newCollectionId
                })
                .eq('id', product.id)
                .select();

            if (error) {
                console.error("Error updating product:", product.id, error);
            } else if (data && data.length > 0) {
                updated.push({ id: data[0].id, name: data[0].name });
            }
        }

        return NextResponse.json({ success: true, updatedCount: updated.length, products: updated });

    } catch (error: any) {
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}
