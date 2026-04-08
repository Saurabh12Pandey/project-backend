import { query } from '../config/database.js';

export const productCategoryModel = {
  async findBySlug(slug) {
    const results = await query('SELECT * FROM product_categories WHERE slug = ?', [slug]);
    return results[0] || null;
  },

  async findById(id) {
    const results = await query('SELECT * FROM product_categories WHERE id = ?', [id]);
    return results[0] || null;
  },

  async create(data) {
    const {
      name,
      slug,
      description,
      imageUrl,
      metaTitle,
      metaDescription,
      metaKeywords,
      customScripts,
      status,
    } = data;

    const results = await query(
      `INSERT INTO product_categories 
       (name, slug, description, image_url, meta_title, meta_description, meta_keywords, custom_scripts, status) 
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        name ?? null,
        slug ?? null,
        description ?? null,
        imageUrl ?? null,
        metaTitle ?? null,
        metaDescription ?? null,
        metaKeywords ?? null,
        customScripts ?? null,
        status || 'active',
      ]
    );
    return results.insertId;
  },

  async update(id, data) {
    const {
      name,
      slug,
      description,
      imageUrl,
      metaTitle,
      metaDescription,
      metaKeywords,
      customScripts,
      status,
      displayOrder,
    } = data;

    await query(
      `UPDATE product_categories SET 
       name = ?, slug = ?, description = ?, image_url = ?, meta_title = ?, meta_description = ?, 
       meta_keywords = ?, custom_scripts = ?, status = ?, display_order = ?
       WHERE id = ?`,
      [
        name ?? null,
        slug ?? null,
        description ?? null,
        imageUrl ?? null,
        metaTitle ?? null,
        metaDescription ?? null,
        metaKeywords ?? null,
        customScripts ?? null,
        status ?? null,
        displayOrder ?? null,
        id,
      ]
    );
  },

  async getAll(limit = 10, offset = 0, status = null) {
    let sql = 'SELECT * FROM product_categories';
    const params = [];

    if (status) {
      sql += ' WHERE status = ?';
      params.push(status);
    }

    sql += ' ORDER BY display_order ASC, created_at DESC LIMIT ? OFFSET ?';
    params.push(limit, offset);

    return await query(sql, params);
  },

  async count(status = null) {
    let sql = 'SELECT COUNT(*) as count FROM product_categories';
    const params = [];

    if (status) {
      sql += ' WHERE status = ?';
      params.push(status);
    }

    const results = await query(sql, params);
    return results[0]?.count || 0;
  },

  async delete(id) {
    await query('DELETE FROM product_categories WHERE id = ?', [id]);
  },

  async getWithProductCount() {
    return await query(
      `SELECT pc.*, COUNT(p.id) as product_count 
       FROM product_categories pc 
       LEFT JOIN products p ON pc.id = p.category_id 
       WHERE pc.status = 'active'
       GROUP BY pc.id 
       ORDER BY pc.display_order ASC`
    );
  },

  async getPublished() {
    return await query(
      'SELECT * FROM product_categories WHERE status = "active" ORDER BY display_order ASC'
    );
  },
};
