const { createClient } = require('@supabase/supabase-js');
require('dotenv').config({ path: '.env' });

const supabase = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY);

const REAL_CATEGORIES = ['aretes', 'collares', 'pulseras', 'carteras'];

async function migrate() {
  console.log('Fetching data...');
  const { data: categories, error: catError } = await supabase.from('categories').select('*');
  if (catError) throw catError;

  const { data: products, error: prodError } = await supabase.from('products').select('*');
  if (prodError) throw prodError;

  const categoryMap = {}; // slug -> id
  categories.forEach(c => categoryMap[c.slug] = c.id);

  console.log(`Found ${products.length} products and ${categories.length} categories.`);

  let updatedCount = 0;

  for (const product of products) {
    let currentCategoryId = product.category_id;
    let currentCategory = categories.find(c => c.id === currentCategoryId);
    
    let newCategoryId = currentCategoryId;
    let newCollectionId = product.collection_id; // in case it's already set

    // If current category is a collection (not a real category)
    if (currentCategory && !REAL_CATEGORIES.includes(currentCategory.slug)) {
      newCollectionId = currentCategory.id;
    }

    // Now guess the real category from the name
    const nameLower = product.name.toLowerCase();
    if (nameLower.includes('arete') || nameLower.includes('pendiente')) {
      newCategoryId = categoryMap['aretes'];
    } else if (nameLower.includes('collar') || nameLower.includes('gargantilla')) {
      newCategoryId = categoryMap['collares'];
    } else if (nameLower.includes('pulsera') || nameLower.includes('brazalete') || nameLower.includes('esclava')) {
      newCategoryId = categoryMap['pulseras'];
    } else if (nameLower.includes('cartera') || nameLower.includes('bolso')) {
      newCategoryId = categoryMap['carteras'];
    } else {
      // Default to aretes if we can't tell, or leave as null?
      // Since it MUST be one of the 4, let's leave it as is if it's already one of the 4, 
      // or default to Aretes just to not break the UI.
      if (!REAL_CATEGORIES.includes(currentCategory?.slug || '')) {
         console.warn(`Could not determine category for: ${product.name}, defaulting to Aretes`);
         newCategoryId = categoryMap['aretes'];
      }
    }

    if (product.category_id !== newCategoryId || product.collection_id !== newCollectionId) {
      console.log(`Updating ${product.name}... (Cat: ${newCategoryId}, Col: ${newCollectionId})`);
      const { error: updateError } = await supabase
        .from('products')
        .update({ 
          category_id: newCategoryId, 
          collection_id: newCollectionId 
        })
        .eq('id', product.id);
        
      if (updateError) {
        console.error(`Failed to update ${product.name}:`, updateError);
      } else {
        updatedCount++;
      }
    }
  }

  console.log(`Successfully updated ${updatedCount} products!`);
}

migrate().catch(console.error);
