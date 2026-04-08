#!/usr/bin/env node

/**
 * Seed Database with Sample Data
 * 
 * Usage:
 *   npm run db:seed
 * 
 * This script adds sample data for testing:
 * - Additional admin users
 * - Sample product categories
 * - Sample products with images and specs
 * - Sample pages
 * - Sample blog posts with tags
 * - Sample events
 * - Sample FAQs
 * - Sample leads
 */

require('dotenv').config();
const mysql = require('mysql2/promise');

const DB_HOST = process.env.DB_HOST || 'localhost';
const DB_USER = process.env.DB_USER || 'root';
const DB_PASSWORD = process.env.DB_PASSWORD || '';
const DB_NAME = process.env.DB_NAME || 'techniplast';

async function seedDatabase() {
  let connection;

  try {
    console.log('🔄 Connecting to database...\n');
    
    connection = await mysql.createConnection({
      host: DB_HOST,
      user: DB_USER,
      password: DB_PASSWORD || undefined,
      database: DB_NAME,
    });

    console.log('✅ Connected\n');

    // Check if sample data already exists
    const [existingCategories] = await connection.query(
      'SELECT COUNT(*) as count FROM product_categories WHERE name LIKE ?',
      ['%Sample%']
    );

    if (existingCategories[0].count > 0) {
      console.log('⚠️  Sample data already exists. Skipping seed...\n');
      return;
    }

    console.log('🌱 Adding sample product categories...\n');

    // Insert product categories
    const categories = [
      { name: 'Jars & Containers', description: 'Plastic jars and containers for various uses' },
      { name: 'Packaging Solutions', description: 'Professional packaging materials' },
      { name: 'Industrial Plastics', description: 'Heavy-duty plastic products' },
    ];

    const categoryIds = [];
    for (const category of categories) {
      const slug = category.name.toLowerCase().replace(/\s+/g, '-');
      const [result] = await connection.query(
        'INSERT INTO product_categories (name, slug, description, status, display_order) VALUES (?, ?, ?, ?, ?)',
        [category.name, slug, category.description, 1, categoryIds.length + 1]
      );
      categoryIds.push(result.insertId);
      console.log(`   ✅ ${category.name}`);
    }

    console.log('\n🌱 Adding sample products...\n');

    // Insert sample products
    const products = [
      {
        category_id: categoryIds[0],
        name: 'HDPE Jar 500ml',
        short_description: 'High-density polyethylene jar perfect for storage',
        description: 'Durable 500ml capacity jar made from food-grade HDPE plastic. Ideal for food storage, cosmetics, or small items.',
        sku: 'JAR-HDPE-500',
        price: 25.00,
        discount_price: 22.00,
        image_url: '/images/jar-500ml.jpg',
      },
      {
        category_id: categoryIds[0],
        name: 'PET Bottle 1L',
        short_description: 'Clear PET bottle for beverages',
        description: 'Crystal clear PET bottle with 1-liter capacity. Perfect for juice, water, and other beverages.',
        sku: 'BOT-PET-1L',
        price: 18.00,
        discount_price: 16.00,
        image_url: '/images/bottle-1l.jpg',
      },
      {
        category_id: categoryIds[1],
        name: 'Custom Packaging Box',
        short_description: 'Customizable plastic packaging',
        description: 'Professional-grade plastic packaging box. Can be customized with your branding and colors.',
        sku: 'PKG-BOX-CUSTOM',
        price: 45.00,
        discount_price: null,
        image_url: '/images/package-box.jpg',
      },
    ];

    const productIds = [];
    for (const product of products) {
      const slug = product.name.toLowerCase().replace(/\s+/g, '-');
      const [result] = await connection.query(
        `INSERT INTO products 
         (category_id, name, slug, short_description, description, sku, price, discount_price, image_url, status) 
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          product.category_id,
          product.name,
          slug,
          product.short_description,
          product.description,
          product.sku,
          product.price,
          product.discount_price,
          product.image_url,
          1,
        ]
      );
      productIds.push(result.insertId);
      console.log(`   ✅ ${product.name}`);

      // Add specifications
      const specs = [
        { spec_name: 'Material', spec_value: 'HDPE/PET' },
        { spec_name: 'Capacity', spec_value: product.name.includes('500ml') ? '500ml' : '1L' },
        { spec_name: 'Color', spec_value: 'Clear/Translucent' },
      ];

      for (const spec of specs) {
        await connection.query(
          'INSERT INTO product_specifications (product_id, spec_name, spec_value) VALUES (?, ?, ?)',
          [result.insertId, spec.spec_name, spec.spec_value]
        );
      }
    }

    console.log('\n🌱 Adding sample pages...\n');

    // Insert sample pages
    const pages = [
      {
        title: 'About Us',
        slug: 'about-us',
        content: 'Welcome to Techniplast. We have been serving the industry since 2010...',
        meta_title: 'Techniplast - About Us',
        meta_description: 'Learn about Techniplast and our commitment to quality',
      },
      {
        title: 'Contact Info',
        slug: 'contact-info',
        content: 'Contact us for inquiries about our products and services.',
        meta_title: 'Contact Techniplast',
        meta_description: 'Get in touch with Techniplast',
      },
    ];

    for (const page of pages) {
      await connection.query(
        'INSERT INTO pages (title, slug, content, meta_title, meta_description, status) VALUES (?, ?, ?, ?, ?, ?)',
        [page.title, page.slug, page.content, page.meta_title, page.meta_description, 1]
      );
      console.log(`   ✅ ${page.title}`);
    }

    console.log('\n🌱 Adding sample blog posts...\n');

    // Insert blog tags
    const tags = ['Plastic', 'Sustainability', 'Innovation', 'Industry'];
    const tagIds = [];
    for (const tag of tags) {
      const [result] = await connection.query(
        'INSERT INTO blog_tags (name, slug) VALUES (?, ?)',
        [tag, tag.toLowerCase()]
      );
      tagIds.push(result.insertId);
    }

    // Insert blog posts
    const blogPosts = [
      {
        title: 'The Future of Plastic Recycling',
        category_id: 1,
        content: 'Recycling plastic waste is crucial for our environment...',
        meta_title: 'Plastic Recycling - Techniplast Blog',
        meta_description: 'Learn about sustainable plastic recycling solutions',
        tags: [tagIds[0], tagIds[1]],
      },
      {
        title: 'Innovation in Packaging',
        category_id: 2,
        content: 'Modern packaging solutions continue to evolve...',
        meta_title: 'Packaging Innovation - Techniplast Blog',
        meta_description: 'Discover latest innovations in packaging technology',
        tags: [tagIds[2], tagIds[3]],
      },
    ];

    for (const post of blogPosts) {
      const slug = post.title.toLowerCase().replace(/\s+/g, '-');
      const [result] = await connection.query(
        'INSERT INTO blog_posts (title, slug, category_id, content, meta_title, meta_description, author_id, status) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
        [post.title, slug, post.category_id, post.content, post.meta_title, post.meta_description, 1, 1]
      );

      // Add tags
      for (const tagId of post.tags) {
        await connection.query(
          'INSERT INTO blog_post_tags (blog_post_id, blog_tag_id) VALUES (?, ?)',
          [result.insertId, tagId]
        );
      }
      console.log(`   ✅ ${post.title}`);
    }

    console.log('\n🌱 Adding sample events...\n');

    // Insert events
    const events = [
      {
        title: 'Trade Show 2024',
        slug: 'trade-show-2024',
        description: 'Annual plastic industry trade show',
        event_date: '2024-06-15 10:00:00',
        location: 'Convention Center',
      },
      {
        title: 'Product Launch Webinar',
        slug: 'product-launch-webinar',
        description: 'Join us for an exclusive webinar on our new product line',
        event_date: '2024-05-20 15:00:00',
        location: 'Online',
      },
    ];

    for (const event of events) {
      await connection.query(
        'INSERT INTO events (title, slug, description, event_date, location, status) VALUES (?, ?, ?, ?, ?, ?)',
        [event.title, event.slug, event.description, event.event_date, event.location, 1]
      );
      console.log(`   ✅ ${event.title}`);
    }

    console.log('\n🌱 Adding sample FAQs...\n');

    // Insert FAQ items
    const faqs = [
      {
        category_id: 1,
        question: 'What are your products made of?',
        answer: 'Our products are made from food-grade, recyclable plastic materials.',
        page_type: 'all',
      },
      {
        category_id: 2,
        question: 'Do you offer bulk discounts?',
        answer: 'Yes, we offer attractive bulk discounts. Contact our sales team for details.',
        page_type: 'all',
      },
    ];

    for (const faq of faqs) {
      await connection.query(
        'INSERT INTO faq_items (category_id, question, answer, page_type, display_order) VALUES (?, ?, ?, ?, ?)',
        [faq.category_id, faq.question, faq.answer, faq.page_type, 1]
      );
      console.log(`   ✅ ${faq.question}`);
    }

    console.log('\n🌱 Adding sample leads...\n');

    // Insert sample leads
    const leads = [
      {
        email: 'business@example.com',
        phone: '9876543210',
        company_name: 'Example Corp',
        status: 'new',
      },
      {
        email: 'inquiry@another.com',
        phone: '9876543211',
        company_name: 'Another Company',
        status: 'contacted',
      },
    ];

    for (const lead of leads) {
      await connection.query(
        'INSERT INTO leads (email, phone, company_name, status, source) VALUES (?, ?, ?, ?, ?)',
        [lead.email, lead.phone, lead.company_name, lead.status, 'website_form']
      );
      console.log(`   ✅ ${lead.company_name} (${lead.email})`);
    }

    console.log('\n═══════════════════════════════════════════════════════════');
    console.log('✅ SAMPLE DATA SEEDED SUCCESSFULLY');
    console.log('═══════════════════════════════════════════════════════════\n');

    console.log('📊 Seeded data summary:');
    console.log(`   • Product Categories: ${categories.length}`);
    console.log(`   • Products: ${products.length}`);
    console.log(`   • Pages: ${pages.length}`);
    console.log(`   • Blog Posts: ${blogPosts.length}`);
    console.log(`   • Events: ${events.length}`);
    console.log(`   • FAQs: ${faqs.length}`);
    console.log(`   • Leads: ${leads.length}\n`);

  } catch (error) {
    console.error('\n❌ SEED FAILED\n');
    console.error('Error:', error.message);
    process.exit(1);
  } finally {
    if (connection) {
      await connection.end();
      console.log('🔌 Database connection closed');
    }
  }
}

seedDatabase().catch(error => {
  console.error('Unexpected error:', error);
  process.exit(1);
});
