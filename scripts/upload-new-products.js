/**
 * Script para subir 5 imágenes de productos nuevos a Cloudinary
 * y actualizar/crear los productos en Supabase.
 * 
 * PRODUCTOS:
 *   1. Pulsera Rosa Cuarzo con Medalla San Benito (EXISTENTE - actualizar imagen)
 *   2. Pulsera Especial "Mom" con Cuentas Grises (EXISTENTE - actualizar imagen)
 *   3. Pulsera "Mom" con Cuentas Verdes (NUEVO - crear)
 *   4. Pulsera Ojo de Tigre y Ojos Turcos (EXISTENTE - actualizar imagen)
 *   5. Pulsera de Cristales Rojos con Cuentas Doradas (NUEVO - crear)
 * 
 * USO:
 *   1. Guarda las 5 imágenes en: public/images/nuevos/
 *      con estos nombres:
 *        - 1-pulsera-rosa-cuarzo.jpg
 *        - 2-pulsera-mom-cuentas.jpg
 *        - 3-pulsera-mom-verdes.jpg
 *        - 4-pulsera-ojo-tigre.jpg
 *        - 5-pulsera-cristales-rojos.jpg
 * 
 *   2. Ejecuta: node scripts/upload-new-products.js
 */

require('dotenv').config();
const { v2: cloudinary } = require('cloudinary');
const { createClient } = require('@supabase/supabase-js');
const fs = require('fs');
const path = require('path');

// --- Configuración ---
cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
});

const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL,
    process.env.SUPABASE_SERVICE_ROLE_KEY
);

const IMAGES_DIR = path.join(__dirname, '..', 'public', 'images', 'nuevos');

// IDs existentes en Supabase
const EXISTING_PRODUCTS = {
    'rosa-cuarzo': '1d81738c-f400-488a-82b7-5c3102546677',
    'mom-cuentas': '517e36c5-cb30-4fc6-9b6f-c998a0b8f268',
    'ojo-tigre': '73d091a7-3e96-4247-a582-315eae89c6f9',
};

const PULSERAS_CATEGORY_ID = '6d8795d2-bfa5-408f-966f-c1341904311f';

// 5 productos: 3 actualizaciones + 2 creaciones
const IMAGE_MAP = [
    {
        filename: '1-pulsera-rosa-cuarzo.jpg',
        action: 'update',
        productId: EXISTING_PRODUCTS['rosa-cuarzo'],
        field: 'image_url',
        label: '1. Pulsera Rosa Cuarzo con Medalla San Benito',
    },
    {
        filename: '2-pulsera-mom-cuentas.jpg',
        action: 'update',
        productId: EXISTING_PRODUCTS['mom-cuentas'],
        field: 'image_url',
        label: '2. Pulsera Especial "Mom" con Cuentas Grises',
    },
    {
        filename: '3-pulsera-mom-verdes.jpg',
        action: 'create',
        label: '3. Pulsera Especial "Mom" con Cuentas Verdes (NUEVO)',
        productData: {
            name: 'Pulsera Especial "Mom" con Cuentas Verdes',
            slug: 'pulsera-mom-cuentas-verdes',
            description: 'Hermosa pulsera artesanal con cuentas verdes facetadas y un dije de corazón dorado con la palabra "Mom". Un regalo perfecto para las mamás especiales, con detalles en piedras preciosas y acabados premium.',
            price: 45.00,
            category_id: PULSERAS_CATEGORY_ID,
            stock_quantity: 10,
            low_stock_threshold: 5,
            in_stock: true,
            featured: false,
        },
    },
    {
        filename: '4-pulsera-ojo-tigre.jpg',
        action: 'update',
        productId: EXISTING_PRODUCTS['ojo-tigre'],
        field: 'image_url',
        label: '4. Pulsera Ojo de Tigre y Ojos Turcos',
    },
    {
        filename: '5-pulsera-cristales-rojos.jpg',
        action: 'create',
        label: '5. Pulsera de Cristales Rojos con Cuentas Doradas (NUEVO)',
        productData: {
            name: 'Pulsera de Cristales Rojos con Cuentas Doradas',
            slug: 'pulsera-cristales-rojos-cuentas-doradas',
            description: 'Elegante pulsera artesanal de cristales rojos facetados con delicadas cuentas doradas intercaladas. Una pieza vibrante que combina pasión y sofisticación, perfecta para añadir un toque de color y brillo a cualquier outfit.',
            price: 45.00,
            category_id: PULSERAS_CATEGORY_ID,
            stock_quantity: 10,
            low_stock_threshold: 5,
            in_stock: true,
            featured: false,
        },
    },
];

// --- Funciones ---

async function uploadToCloudinary(filepath, publicId) {
    return new Promise((resolve, reject) => {
        cloudinary.uploader.upload(filepath, {
            folder: 'nezus/products',
            public_id: publicId,
            quality: 'auto',
            fetch_format: 'auto',
            overwrite: true,
        }, (error, result) => {
            if (error) reject(error);
            else resolve(result.secure_url);
        });
    });
}

async function main() {
    console.log('\n🎯 NEZUS — Subida de 5 Productos Nuevos\n');
    console.log('='.repeat(55));

    // Verificar carpeta
    if (!fs.existsSync(IMAGES_DIR)) {
        console.error('\n❌ Carpeta no encontrada: public/images/nuevos/');
        process.exit(1);
    }

    // Verificar imágenes
    const missingFiles = [];
    for (const item of IMAGE_MAP) {
        const filepath = path.join(IMAGES_DIR, item.filename);
        if (!fs.existsSync(filepath)) {
            missingFiles.push(item.filename);
        }
    }

    if (missingFiles.length > 0) {
        console.error('\n❌ Faltan imágenes en public/images/nuevos/:');
        missingFiles.forEach(f => console.log(`   ⚠️  ${f}`));
        console.log('\nNombres requeridos:');
        IMAGE_MAP.forEach(item => {
            console.log(`   📷 ${item.filename} → ${item.label}`);
        });
        process.exit(1);
    }

    console.log(`\n✅ 5 imágenes encontradas\n`);

    let successCount = 0;

    for (const item of IMAGE_MAP) {
        const filepath = path.join(IMAGES_DIR, item.filename);
        const publicId = path.basename(item.filename, path.extname(item.filename));

        try {
            // Subir a Cloudinary
            console.log(`📤 Subiendo: ${item.label}...`);
            const cloudinaryUrl = await uploadToCloudinary(filepath, publicId);
            console.log(`   ☁️  ${cloudinaryUrl}`);

            if (item.action === 'update') {
                // Actualizar producto existente
                const { error } = await supabase
                    .from('products')
                    .update({
                        [item.field]: cloudinaryUrl,
                        updated_at: new Date().toISOString(),
                    })
                    .eq('id', item.productId);

                if (error) throw error;
                console.log(`   ✅ Imagen actualizada\n`);
            } else {
                // Crear producto nuevo
                const { data, error } = await supabase
                    .from('products')
                    .insert({
                        ...item.productData,
                        image_url: cloudinaryUrl,
                    })
                    .select('id, name')
                    .single();

                if (error) throw error;
                console.log(`   ✅ Producto CREADO → ID: ${data.id}\n`);
            }

            successCount++;
        } catch (error) {
            console.error(`   ❌ Error: ${error.message}\n`);
        }
    }

    console.log('='.repeat(55));
    console.log(`\n🎉 ${successCount}/5 productos procesados correctamente`);
    console.log('💡 Recarga la web para ver los cambios.\n');
}

main().catch(err => {
    console.error('\n💥 Error fatal:', err.message);
    process.exit(1);
});
