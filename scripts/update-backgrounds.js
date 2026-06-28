const { createClient } = require('@supabase/supabase-js');
const cloudinary = require('cloudinary').v2;
require('dotenv').config({ path: '.env' });
const fs = require('fs');
const path = require('path');

const supabase = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY);

cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
});

function addTransformationToUrl(url) {
    if (!url) return url;
    if (!url.includes('res.cloudinary.com')) return url;
    
    // Check if it already has transformations (after upload/)
    if (url.includes('/upload/e_background_removal')) return url;

    // Insert transformation after /upload/
    const uploadIndex = url.indexOf('/upload/');
    if (uploadIndex !== -1) {
        return url.substring(0, uploadIndex + 8) + 'e_background_removal/b_white,c_fill,g_auto,ar_1:1/' + url.substring(uploadIndex + 8);
    }
    return url;
}

async function uploadLocalImage(localUrl, removeBackground = true) {
    if (!localUrl || localUrl.startsWith('http')) return localUrl;
    
    const filePath = path.join(process.cwd(), 'public', localUrl);
    if (!fs.existsSync(filePath)) {
        console.warn('File not found:', filePath);
        return localUrl;
    }

    try {
        console.log('Uploading local file:', localUrl);
        const options = {
            folder: "nezus/products",
            gravity: "auto",
            crop: "fill",
            aspect_ratio: "1:1",
            quality: "auto",
            fetch_format: "auto",
        };

        if (removeBackground) {
            options.background_removal = "cloudinary_ai";
            options.transformation = [{ background: "white" }];
        }

        const result = await cloudinary.uploader.upload(filePath, options);
        return result.secure_url;
    } catch (e) {
        console.error('Error uploading', localUrl, e);
        return localUrl;
    }
}

async function run() {
    console.log('Fetching all products...');
    const { data: products, error } = await supabase.from('products').select('id, image_url, lifestyle_image_url');
    
    if (error) {
        console.error('Error fetching products:', error);
        return;
    }
    
    console.log(`Found ${products.length} products. Processing...`);

    let updatedCount = 0;

    for (const p of products) {
        let newImageUrl = p.image_url;
        let newLifestyleUrl = p.lifestyle_image_url;

        // Process main image
        if (newImageUrl && newImageUrl.startsWith('/images/')) {
            newImageUrl = await uploadLocalImage(newImageUrl);
        } else if (newImageUrl && newImageUrl.includes('res.cloudinary.com')) {
            newImageUrl = addTransformationToUrl(newImageUrl);
        }

        // Process lifestyle image
        if (newLifestyleUrl && newLifestyleUrl.startsWith('/images/')) {
            // Upload local lifestyle image but don't remove background
            newLifestyleUrl = await uploadLocalImage(newLifestyleUrl, false);
        } else if (newLifestyleUrl && newLifestyleUrl.includes('res.cloudinary.com')) {
            // Do not add background removal to lifestyle image
        }

        if (newImageUrl !== p.image_url || newLifestyleUrl !== p.lifestyle_image_url) {
            console.log(`Updating product ID ${p.id}...`);
            const { error: updateError } = await supabase
                .from('products')
                .update({ 
                    image_url: newImageUrl, 
                    lifestyle_image_url: newLifestyleUrl 
                })
                .eq('id', p.id);
                
            if (updateError) {
                console.error(`Error updating product ID ${p.id}:`, updateError);
            } else {
                updatedCount++;
            }
        }
    }

    console.log(`Done! Updated ${updatedCount} products.`);
}

run();
