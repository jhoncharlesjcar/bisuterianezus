const { createClient } = require('@supabase/supabase-js');
require('dotenv').config({ path: '.env' });

const supabase = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY);

const mappings = {
    'dc856f95-47ca-457f-99a9-d8ed47fe694d': '/images/christmas-wire-earrings.jpg',
    '7ba496db-4971-4e2b-a759-2e6c994207cb': '/images/img-20251121-wa0241.jpg',
    '96e316ed-5f2f-454f-a898-c48795d7757e': '/images/christmas-tree-earrings-3.jpg',
    '47329307-2f23-40e3-8181-1d79c50dbf75': '/images/img-20251121-wa0247.jpg',
    'b9036506-ca8a-47dd-992e-8e1fd4ae76b4': '/images/img-20251121-wa0248.jpg',
    '6c9f12d7-8e4e-4ca9-8758-06832e5eca4d': '/images/img-20251121-wa0249.jpg',
    'b0130bef-0199-460e-91ae-cc042f7d53bf': '/images/aretes-gota-dorada-cristales.jpg',
    'f15c5095-6d56-45e1-ac65-374f2752a5cb': '/images/christmas-tree-earrings-1.jpg'
};

const lifestyleMappings = {
    '8f86badf-dc29-47bf-8699-837992d3179b': '/images/lifestyle/lifestyle-aretes-mandala-negro-celeste.png'
};

async function run() {
    console.log('Restoring exact local image paths...');
    
    let updatedCount = 0;

    for (const [id, localPath] of Object.entries(mappings)) {
        console.log(`Restoring product ID ${id} image_url to ${localPath}`);
        const { error } = await supabase
            .from('products')
            .update({ image_url: localPath })
            .eq('id', id);
        if (!error) updatedCount++;
    }
    
    for (const [id, localPath] of Object.entries(lifestyleMappings)) {
        console.log(`Restoring product ID ${id} lifestyle_image_url to ${localPath}`);
        const { error } = await supabase
            .from('products')
            .update({ lifestyle_image_url: localPath })
            .eq('id', id);
        if (!error) updatedCount++;
    }

    console.log(`Done! Fully restored ${updatedCount} paths.`);
}

run();
