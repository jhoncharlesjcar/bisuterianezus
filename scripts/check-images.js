const { createClient } = require('@supabase/supabase-js');
require('dotenv').config({ path: '.env' });

const supabase = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY);

async function run() {
    const { data, error } = await supabase.from('products').select('id, image_url, lifestyle_image_url').limit(10);
    if (error) console.error(error);
    else console.log(JSON.stringify(data, null, 2));
}

run();
