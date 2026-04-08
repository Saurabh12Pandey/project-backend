import { query } from '../config/database.js';

export const faqCategoryModel = {
  async all() {
    return await query('SELECT * FROM faq_categories ORDER BY display_order ASC');
  },

  async findById(id) {
    const results = await query('SELECT * FROM faq_categories WHERE id = ?', [id]);
    return results[0] || null;
  },

  async findBySlug(slug) {
    const results = await query('SELECT * FROM faq_categories WHERE slug = ?', [slug]);
    return results[0] || null;
  },

  async create(data) {
    const { name, slug, displayOrder, pageType } = data;
    const results = await query(
      'INSERT INTO faq_categories (name, slug, display_order, page_type) VALUES (?, ?, ?, ?)',
      [name, slug, displayOrder || 0, pageType || 'all']
    );
    return results.insertId;
  },

  async update(id, data) {
    const { name, slug, displayOrder, pageType } = data;
    await query(
      'UPDATE faq_categories SET name = ?, slug = ?, display_order = ?, page_type = ? WHERE id = ?',
      [name ?? null, slug ?? null, displayOrder ?? 0, pageType ?? 'all', id]
    );
  },

  async delete(id) {
    await query('DELETE FROM faq_categories WHERE id = ?', [id]);
  },

  async getByPageType(pageType) {
    return await query(
      'SELECT * FROM faq_categories WHERE page_type = ? OR page_type = ? ORDER BY display_order ASC',
      [pageType, 'all']
    );
  },
};

export const faqItemModel = {
  async findById(id) {
    const results = await query('SELECT * FROM faq_items WHERE id = ?', [id]);
    return results[0] || null;
  },

  async create(data) {
    const { faqCategoryId, productCategoryId, question, answer, displayOrder, status } = data;
    const results = await query(
      'INSERT INTO faq_items (faq_category_id, product_category_id, question, answer, display_order, status) VALUES (?, ?, ?, ?, ?, ?)',
      [faqCategoryId || null, productCategoryId || null, question, answer, displayOrder || 0, status || 'active']
    );
    return results.insertId;
  },

  async update(id, data) {
    const { question, answer, displayOrder, status } = data;
    await query(
      'UPDATE faq_items SET question = ?, answer = ?, display_order = ?, status = ? WHERE id = ?',
      [question ?? null, answer ?? null, displayOrder ?? 0, status ?? 'active', id]
    );
  },

  async getByCategory(categoryId, onlyActive = true) {
    let sql = 'SELECT * FROM faq_items WHERE faq_category_id = ?';
    const params = [categoryId];

    if (onlyActive) {
      sql += ' AND status = "active"';
    }

    sql += ' ORDER BY display_order ASC';
    return await query(sql, params);
  },

  async getAll(limit = 10, offset = 0) {
    return await query(
      `SELECT fi.*, fc.name as category_name, pc.name as product_category_name 
       FROM faq_items fi 
       LEFT JOIN faq_categories fc ON fi.faq_category_id = fc.id 
       LEFT JOIN product_categories pc ON fi.product_category_id = pc.id
       ORDER BY fi.display_order ASC LIMIT ? OFFSET ?`,
      [limit, offset]
    );
  },

  async count() {
    const results = await query('SELECT COUNT(*) as count FROM faq_items');
    return results[0]?.count || 0;
  },

  async delete(id) {
    await query('DELETE FROM faq_items WHERE id = ?', [id]);
  },

  async deleteByCategory(categoryId) {
    await query('DELETE FROM faq_items WHERE faq_category_id = ?', [categoryId]);
  },

  async getByProductCategory(productCategoryId, onlyActive = true) {
    let sql = 'SELECT * FROM faq_items WHERE product_category_id = ?';
    const params = [productCategoryId];
    if (onlyActive) {
      sql += ' AND status = "active"';
    }
    sql += ' ORDER BY display_order ASC';
    return await query(sql, params);
  },

  async getByProductCategorySlug(slug, onlyActive = true) {
    let sql = `SELECT fi.* FROM faq_items fi 
               JOIN product_categories pc ON fi.product_category_id = pc.id
               WHERE pc.slug = ?`;
    const params = [slug];
    if (onlyActive) {
      sql += ' AND fi.status = "active"';
    }
    sql += ' ORDER BY fi.display_order ASC';
    return await query(sql, params);
  },
};
