const { createClient } = require('@supabase/supabase-js');
require('dotenv').config({ path: '.env' });

const supabase = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY);

const categoryId = '6d8795d2-bfa5-408f-966f-c1341904311f'; // Pulseras

const newProducts = [
  {
    name: 'Pulsera Ojo de Tigre y Ojos Turcos',
    slug: 'pulsera-ojo-tigre-ojos-turcos',
    description: 'Hermosa pulsera elaborada con piedras naturales de Ojo de Tigre, conocidas por sus propiedades protectoras y para atraer la confianza. Intercalada con vibrantes ojos turcos de colores para alejar las malas energías, y terminada con dos dijes en forma de corazón tallados en piedra. El regalo perfecto de protección y amor.',
    price: 45,
    category_id: categoryId,
    stock_quantity: 10,
    in_stock: true,
    featured: false,
    image_url: '',
    lifestyle_image_url: ''
  },
  {
    name: 'Pulsera Especial "Mom" con Cuentas Grises',
    slug: 'pulsera-mom-cuentas-grises',
    description: 'Delicada pulsera diseñada con cuentas grises facetadas que capturan la luz con elegancia. El centro de atención es un hermoso dije dorado en forma de corazón con la palabra "Mom" inscrita, adornado con sutiles cristales. Presentada en una hermosa caja de regalo morada, ideal para el Día de la Madre o para celebrar a mamá cualquier día del año.',
    price: 45,
    category_id: categoryId,
    stock_quantity: 10,
    in_stock: true,
    featured: false,
    image_url: '',
    lifestyle_image_url: ''
  },
  {
    name: 'Pulsera Rosa Cuarzo con Medalla San Benito',
    slug: 'pulsera-rosa-cuarzo-medalla-san-benito',
    description: 'Dulce y significativa pulsera elaborada con cuentas esféricas en tonos rosa translúcido tipo cuarzo. Incluye elegantes separadores dorados y destaca por su medalla dorada de San Benito, un poderoso símbolo de protección espiritual. Presentada en un delicado estuche rosa, perfecta para regalar protección y ternura.',
    price: 45,
    category_id: categoryId,
    stock_quantity: 10,
    in_stock: true,
    featured: false,
    image_url: '',
    lifestyle_image_url: ''
  }
];

async function run() {
    console.log('Inserting new products...');
    
    for (const product of newProducts) {
        const { data, error } = await supabase
            .from('products')
            .insert([product]);
            
        if (error) {
            console.error(`Error inserting ${product.name}:`, error);
        } else {
            console.log(`Inserted: ${product.name}`);
        }
    }

    console.log('Done!');
}

run();
