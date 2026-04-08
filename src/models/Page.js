import { query } from '../config/database.js';

export const pageModel = {
  async findBySlug(slug) {
    const results = await query('SELECT * FROM pages WHERE slug = ?', [slug]);
    return results[0] || null;
  },

  async findById(id) {
    const results = await query('SELECT * FROM pages WHERE id = ?', [id]);
    return results[0] || null;
  },

  async findByType(pageType) {
    const results = await query('SELECT * FROM pages WHERE page_type = ? AND status = "published"', [pageType]);
    return results[0] || null;
  },

  async create(data) {
    const {
      pageType = null,
      title = null,
      slug = null,
      content = null,
      metaTitle = null,
      metaDescription = null,
      metaKeywords = null,
      customScripts = null,
      ogTitle = null,
      ogDescription = null,
      ogImage = null,
      status = null,
    } = data;

    const results = await query(
      `INSERT INTO pages 
       (page_type, title, slug, content, meta_title, meta_description, meta_keywords, custom_scripts, og_title, og_description, og_image, status) 
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        pageType,
        title,
        slug,
        content,
        metaTitle,
        metaDescription,
        metaKeywords,
        customScripts,
        ogTitle,
        ogDescription,
        ogImage,
        status || 'draft',
      ]
    );
    return results.insertId;
  },

  async update(id, data) {
    const {
      title = null,
      slug = null,
      content = null,
      metaTitle = null,
      metaDescription = null,
      metaKeywords = null,
      customScripts = null,
      ogTitle = null,
      ogDescription = null,
      ogImage = null,
      status = null,
    } = data;

    await query(
      `UPDATE pages SET 
       title = ?, slug = ?, content = ?, meta_title = ?, meta_description = ?, meta_keywords = ?, 
       custom_scripts = ?, og_title = ?, og_description = ?, og_image = ?, status = ?, published_at = ?
       WHERE id = ?`,
      [
        title ?? null,
        slug ?? null,
        content ?? null,
        metaTitle ?? null,
        metaDescription ?? null,
        metaKeywords ?? null,
        customScripts ?? null,
        ogTitle ?? null,
        ogDescription ?? null,
        ogImage ?? null,
        status ?? null,
        status === 'published' ? new Date() : null,
        id,
      ]
    );
  },

  async getAll(limit = 10, offset = 0, status = null) {
    let sql = 'SELECT * FROM pages';
    const params = [];

    if (status) {
      sql += ' WHERE status = ?';
      params.push(status);
    }

    sql += ' ORDER BY created_at DESC LIMIT ? OFFSET ?';
    params.push(limit, offset);

    return await query(sql, params);
  },

  async count(status = null) {
    let sql = 'SELECT COUNT(*) as count FROM pages';
    const params = [];

    if (status) {
      sql += ' WHERE status = ?';
      params.push(status);
    }

    const results = await query(sql, params);
    return results[0]?.count || 0;
  },

  async delete(id) {
    await query('DELETE FROM pages WHERE id = ?', [id]);
  },

  async search(searchTerm, limit = 10, offset = 0) {
    const results = await query(
      `SELECT * FROM pages WHERE MATCH(title, content) AGAINST(? IN BOOLEAN MODE) 
       ORDER BY created_at DESC LIMIT ? OFFSET ?`,
      [searchTerm, limit, offset]
    );
    return results;
  },
};
