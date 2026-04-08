import { query } from './src/config/database.js';

try {
  const cats = await query(
    "SELECT id, name, slug, custom_scripts FROM product_categories WHERE custom_scripts IS NOT NULL AND custom_scripts != ''"
  );
  console.log('Categories with custom_scripts:');
  cats.forEach(c => {
    const preview = (c.custom_scripts || '').substring(0, 100).replace(/\n/g, ' ');
    console.log(`  [${c.id}] ${c.name} (${c.slug}): ${preview}`);
  });

  if (cats.length > 0) {
    await query("UPDATE product_categories SET custom_scripts = NULL WHERE custom_scripts IS NOT NULL AND custom_scripts != ''");
    console.log(`\nCleared custom_scripts for ${cats.length} category/categories.`);
  } else {
    console.log('No categories with custom_scripts found.');
  }
  process.exit(0);
} catch(e) {
  console.error('ERROR:', e.message);
  process.exit(1);
}
