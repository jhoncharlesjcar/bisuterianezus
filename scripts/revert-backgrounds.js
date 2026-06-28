const { createClient } = require('@supabase/supabase-js');
require('dotenv').config({ path: '.env' });

const supabase = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY);

function removeTransformationFromUrl(url) {
    if (!url) return url;
    if (!url.includes('res.cloudinary.com')) return url;
    
    // String to remove
    const transformationString = 'e_background_removal/b_white,c_fill,g_auto,ar_1:1/';
    
    if (url.includes(transformationString)) {
        return url.replace(transformationString, '');
    }
    return url;
}

async function run() {
    console.log('Fetching all products to revert URLs...');
    const { data: products, error } = await supabase.from('products').select('id, image_url, lifestyle_image_url');
    
    if (error) {
        console.error('Error fetching products:', error);
        return;
    }
    
    console.log(`Found ${products.length} products. Processing revert...`);

    let updatedCount = 0;

    for (const p of products) {
        let newImageUrl = removeTransformationFromUrl(p.image_url);
        let newLifestyleUrl = removeTransformationFromUrl(p.lifestyle_image_url);

        if (newImageUrl !== p.image_url || newLifestyleUrl !== p.lifestyle_image_url) {
            console.log(`Reverting product ID ${p.id}...`);
            const { error: updateError } = await supabase
                .from('products')
                .update({ 
                    image_url: newImageUrl, 
                    lifestyle_image_url: newLifestyleUrl 
                })
                .eq('id', p.id);
                
            if (updateError) {
                console.error(`Error reverting product ID ${p.id}:`, updateError);
            } else {
                updatedCount++;
            }
        }
    }

    console.log(`Done! Reverted ${updatedCount} products.`);
}

run();
