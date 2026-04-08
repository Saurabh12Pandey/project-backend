import { query } from '../config/database.js';

export const blogCategoryModel = {
  async all() {
    return await query('SELECT * FROM blog_categories WHERE status = "active" ORDER BY created_at DESC');
  },

  async findById(id) {
    const results = await query('SELECT * FROM blog_categories WHERE id = ?', [id]);
    return results[0] || null;
  },

  async findBySlug(slug) {
    const results = await query('SELECT * FROM blog_categories WHERE slug = ?', [slug]);
    return results[0] || null;
  },

  async create(data) {
    const { name, slug, description, status } = data;
    const results = await query(
      'INSERT INTO blog_categories (name, slug, description, status) VALUES (?, ?, ?, ?)',
      [name, slug, description, status || 'active']
    );
    return results.insertId;
  },

  async update(id, data) {
    const { name, slug, description, status } = data;
    await query(
      'UPDATE blog_categories SET name = ?, slug = ?, description = ?, status = ? WHERE id = ?',
      [name ?? null, slug ?? null, description ?? null, status ?? null, id]
    );
  },

  async delete(id) {
    await query('DELETE FROM blog_categories WHERE id = ?', [id]);
  },
};

export const blogTagModel = {
  async all() {
    return await query('SELECT * FROM blog_tags ORDER BY created_at DESC');
  },

  async findById(id) {
    const results = await query('SELECT * FROM blog_tags WHERE id = ?', [id]);
    return results[0] || null;
  },

  async findBySlug(slug) {
    const results = await query('SELECT * FROM blog_tags WHERE slug = ?', [slug]);
    return results[0] || null;
  },

  async create(data) {
    const { name, slug } = data;
    const results = await query(
      'INSERT INTO blog_tags (name, slug) VALUES (?, ?)',
      [name, slug]
    );
    return results.insertId;
  },

  async update(id, data) {
    const { name, slug } = data;
    await query(
      'UPDATE blog_tags SET name = ?, slug = ? WHERE id = ?',
      [name ?? null, slug ?? null, id]
    );
  },

  async delete(id) {
    await query('DELETE FROM blog_tags WHERE id = ?', [id]);
  },
};

export const blogPostModel = {
  async findBySlug(slug) {
    const results = await query('SELECT * FROM blog_posts WHERE slug = ?', [slug]);
    return results[0] || null;
  },

  async findById(id) {
    const results = await query('SELECT * FROM blog_posts WHERE id = ?', [id]);
    return results[0] || null;
  },

  async create(data) {
    const {
      blogCategoryId,
      title,
      slug,
      content,
      excerpt,
      featuredImage,
      authorId,
      metaTitle,
      metaDescription,
      metaKeywords,
      customScripts,
      status,
    } = data;

    const results = await query(
      `INSERT INTO blog_posts 
       (blog_category_id, title, slug, content, excerpt, featured_image, author_id, meta_title, meta_description, meta_keywords, custom_scripts, status, published_at) 
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        blogCategoryId,
        title,
        slug,
        content,
        excerpt,
        featuredImage,
        authorId,
        metaTitle,
        metaDescription,
        metaKeywords,
        customScripts,
        status || 'draft',
        status === 'published' ? new Date() : null,
      ]
    );
    return results.insertId;
  },

  async update(id, data) {
    const {
      title,
      slug,
      content,
      excerpt,
      featuredImage,
      metaTitle,
      metaDescription,
      metaKeywords,
      customScripts,
      status,
    } = data;

    await query(
      `UPDATE blog_posts SET 
       title = ?, slug = ?, content = ?, excerpt = ?, featured_image = ?,
       meta_title = ?, meta_description = ?, meta_keywords = ?, custom_scripts = ?, status = ?, published_at = ?
       WHERE id = ?`,
      [
        title ?? null,
        slug ?? null,
        content ?? null,
        excerpt ?? null,
        featuredImage ?? null,
        metaTitle ?? null,
        metaDescription ?? null,
        metaKeywords ?? null,
        customScripts ?? null,
        status ?? null,
        status === 'published' ? new Date() : null,
        id,
      ]
    );
  },

  async getAll(limit = 10, offset = 0, status = null) {
    let sql = `
      SELECT bp.*, bc.name as category_name 
      FROM blog_posts bp 
      LEFT JOIN blog_categories bc ON bp.blog_category_id = bc.id
    `;
    const params = [];

    if (status) {
      sql += ' WHERE bp.status = ?';
      params.push(status);
    }

    sql += ' ORDER BY bp.published_at DESC LIMIT ? OFFSET ?';
    params.push(limit, offset);

    return await query(sql, params);
  },

  async count(status = null) {
    let sql = 'SELECT COUNT(*) as count FROM blog_posts';
    const params = [];

    if (status) {
      sql += ' WHERE status = ?';
      params.push(status);
    }

    const results = await query(sql, params);
    return results[0]?.count || 0;
  },

  async getByCategory(categoryId, limit = 10, offset = 0) {
    return await query(
      `SELECT bp.*, bc.name as category_name 
       FROM blog_posts bp 
       LEFT JOIN blog_categories bc ON bp.blog_category_id = bc.id 
       WHERE bp.blog_category_id = ? AND bp.status = "published" 
       ORDER BY bp.published_at DESC LIMIT ? OFFSET ?`,
      [categoryId, limit, offset]
    );
  },

  async delete(id) {
    await query('DELETE FROM blog_posts WHERE id = ?', [id]);
  },

  async incrementViewCount(id) {
    await query('UPDATE blog_posts SET view_count = view_count + 1 WHERE id = ?', [id]);
  },

  async search(searchTerm, limit = 10, offset = 0) {
    return await query(
      `SELECT bp.*, bc.name as category_name 
       FROM blog_posts bp 
       LEFT JOIN blog_categories bc ON bp.blog_category_id = bc.id 
       WHERE MATCH(bp.title, bp.content) AGAINST(? IN BOOLEAN MODE) 
       AND bp.status = 'published' ORDER BY bp.published_at DESC LIMIT ? OFFSET ?`,
      [searchTerm, limit, offset]
    );
  },

  async getWithTags(blogPostId) {
    return await query(
      `SELECT bp.*, bc.name as category_name, GROUP_CONCAT(bt.name) as tags 
       FROM blog_posts bp 
       LEFT JOIN blog_categories bc ON bp.blog_category_id = bc.id
       LEFT JOIN blog_post_tags bpt ON bp.id = bpt.blog_post_id 
       LEFT JOIN blog_tags bt ON bpt.blog_tag_id = bt.id 
       WHERE bp.id = ? GROUP BY bp.id`,
      [blogPostId]
    );
  },
};

export const blogPostTagModel = {
  async addTag(blogPostId, blogTagId) {
    return await query(
      'INSERT INTO blog_post_tags (blog_post_id, blog_tag_id) VALUES (?, ?)',
      [blogPostId, blogTagId]
    );
  },

  async getTagsByPost(blogPostId) {
    return await query(
      'SELECT bt.* FROM blog_tags bt JOIN blog_post_tags bpt ON bt.id = bpt.blog_tag_id WHERE bpt.blog_post_id = ?',
      [blogPostId]
    );
  },

  async removeTag(blogPostId, blogTagId) {
    await query(
      'DELETE FROM blog_post_tags WHERE blog_post_id = ? AND blog_tag_id = ?',
      [blogPostId, blogTagId]
    );
  },

  async removeAllTags(blogPostId) {
    await query('DELETE FROM blog_post_tags WHERE blog_post_id = ?', [blogPostId]);
  },
};
