import { query } from '../config/database.js';

export const productModel = {
  async findBySlug(slug) {
    const results = await query('SELECT * FROM products WHERE slug = ?', [slug]);
    return results[0] || null;
  },

  async findById(id) {
    const results = await query('SELECT * FROM products WHERE id = ?', [id]);
    return results[0] || null;
  },

  async create(data) {
    const {
      categoryId,
      name,
      slug,
      shortDescription,
      fullDescription,
      sku,
      metaTitle,
      metaDescription,
      metaKeywords,
      customScripts,
      status,
    } = data;

    const results = await query(
      `INSERT INTO products 
       (category_id, name, slug, short_description, full_description, sku, meta_title, meta_description, meta_keywords, custom_scripts, status) 
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        categoryId ?? null,
        name ?? null,
        slug ?? null,
        shortDescription ?? null,
        fullDescription ?? null,
        sku ?? null,
        metaTitle ?? null,
        metaDescription ?? null,
        metaKeywords ?? null,
        customScripts ?? null,
        status || 'draft',
      ]
    );
    return results.insertId;
  },

  async update(id, data) {
    const {
      name,
      slug,
      shortDescription,
      fullDescription,
      sku,
      metaTitle,
      metaDescription,
      metaKeywords,
      customScripts,
      status,
    } = data;

    await query(
      `UPDATE products SET 
       name = ?, slug = ?, short_description = ?, full_description = ?, sku = ?, 
       meta_title = ?, meta_description = ?, meta_keywords = ?, custom_scripts = ?, status = ?
       WHERE id = ?`,
      [
        name ?? null,
        slug ?? null,
        shortDescription ?? null,
        fullDescription ?? null,
        sku ?? null,
        metaTitle ?? null,
        metaDescription ?? null,
        metaKeywords ?? null,
        customScripts ?? null,
        status ?? null,
        id,
      ]
    );
  },

  async getByCategory(categoryId, limit = 10, offset = 0) {
    return await query(
      `SELECT p.*, (SELECT pi.image_url FROM product_images pi WHERE pi.product_id = p.id ORDER BY pi.display_order ASC LIMIT 1) as thumbnail_url
       FROM products p 
       WHERE p.category_id = ? AND p.status = "active" 
       ORDER BY p.created_at DESC LIMIT ? OFFSET ?`,
      [categoryId, limit, offset]
    );
  },

  async countByCategory(categoryId) {
    const results = await query(
      'SELECT COUNT(*) as count FROM products WHERE category_id = ? AND status = "active"',
      [categoryId]
    );
    return results[0]?.count || 0;
  },

  async getAll(limit = 10, offset = 0, status = null) {
    let sql = 'SELECT p.*, (SELECT pi.image_url FROM product_images pi WHERE pi.product_id = p.id ORDER BY pi.display_order ASC LIMIT 1) as thumbnail_url FROM products p';
    const params = [];

    if (status) {
      sql += ' WHERE p.status = ?';
      params.push(status);
    }

    sql += ' ORDER BY p.created_at DESC LIMIT ? OFFSET ?';
    params.push(limit, offset);

    return await query(sql, params);
  },

  async count(status = null) {
    let sql = 'SELECT COUNT(*) as count FROM products';
    const params = [];

    if (status) {
      sql += ' WHERE status = ?';
      params.push(status);
    }

    const results = await query(sql, params);
    return results[0]?.count || 0;
  },

  async delete(id) {
    await query('DELETE FROM products WHERE id = ?', [id]);
  },

  async search(searchTerm, limit = 10, offset = 0) {
    return await query(
      `SELECT p.*, (SELECT pi.image_url FROM product_images pi WHERE pi.product_id = p.id ORDER BY pi.display_order ASC LIMIT 1) as thumbnail_url
       FROM products p 
       WHERE MATCH(p.name, p.short_description, p.full_description) AGAINST(? IN BOOLEAN MODE) 
       AND p.status = 'active' ORDER BY p.created_at DESC LIMIT ? OFFSET ?`,
      [searchTerm, limit, offset]
    );
  },
};

export const productImageModel = {
  async getByProduct(productId) {
    return await query(
      'SELECT * FROM product_images WHERE product_id = ? ORDER BY display_order ASC',
      [productId]
    );
  },

  async create(data) {
    const { productId, imageUrl, altText, titleTag, displayOrder, isPrimary } = data;
    const results = await query(
      'INSERT INTO product_images (product_id, image_url, alt_text, title_tag, display_order, is_primary) VALUES (?, ?, ?, ?, ?, ?)',
      [productId ?? null, imageUrl ?? null, altText ?? null, titleTag ?? null, displayOrder ?? 0, isPrimary ?? false]
    );
    return results.insertId;
  },

  async createBulk(productId, images) {
    const insertedIds = [];
    for (const image of images) {
      const id = await this.create({ productId, ...image });
      insertedIds.push(id);
    }
    return insertedIds;
  },

  async delete(id) {
    await query('DELETE FROM product_images WHERE id = ?', [id]);
  },

  async deleteByProduct(productId) {
    await query('DELETE FROM product_images WHERE product_id = ?', [productId]);
  },

  async update(id, data) {
    const { altText, titleTag, displayOrder, isPrimary } = data;
    await query(
      'UPDATE product_images SET alt_text = ?, title_tag = ?, display_order = ?, is_primary = ? WHERE id = ?',
      [altText ?? null, titleTag ?? null, displayOrder ?? 0, isPrimary ?? false, id]
    );
  },
};

export const productVideoModel = {
  async getByProduct(productId) {
    return await query(
      'SELECT * FROM product_videos WHERE product_id = ? ORDER BY display_order ASC',
      [productId]
    );
  },

  async create(data) {
    const { productId, videoUrl, videoType, title, description, displayOrder } = data;
    const results = await query(
      'INSERT INTO product_videos (product_id, video_url, video_type, title, description, display_order) VALUES (?, ?, ?, ?, ?, ?)',
      [productId ?? null, videoUrl ?? null, videoType || 'youtube', title ?? null, description ?? null, displayOrder ?? 0]
    );
    return results.insertId;
  },

  async createBulk(productId, videos) {
    const insertedIds = [];
    for (const video of videos) {
      const id = await this.create({ productId, ...video });
      insertedIds.push(id);
    }
    return insertedIds;
  },

  async delete(id) {
    await query('DELETE FROM product_videos WHERE id = ?', [id]);
  },

  async deleteByProduct(productId) {
    await query('DELETE FROM product_videos WHERE product_id = ?', [productId]);
  },

  async update(id, data) {
    const { videoUrl, videoType, title, description, displayOrder } = data;
    await query(
      'UPDATE product_videos SET video_url = ?, video_type = ?, title = ?, description = ?, display_order = ? WHERE id = ?',
      [videoUrl ?? null, videoType || 'youtube', title ?? null, description ?? null, displayOrder ?? 0, id]
    );
  },
};

export const productSpecificationModel = {
  async getByProduct(productId) {
    return await query(
      'SELECT * FROM product_specifications WHERE product_id = ? ORDER BY display_order ASC',
      [productId]
    );
  },

  async create(data) {
    const { productId, specName, specValue, displayOrder } = data;
    const results = await query(
      'INSERT INTO product_specifications (product_id, spec_name, spec_value, display_order) VALUES (?, ?, ?, ?)',
      [productId ?? null, specName ?? null, specValue ?? null, displayOrder ?? 0]
    );
    return results.insertId;
  },

  async createBulk(productId, specifications) {
    const insertedIds = [];
    for (const spec of specifications) {
      const id = await this.create({ productId, ...spec });
      insertedIds.push(id);
    }
    return insertedIds;
  },

  async delete(id) {
    await query('DELETE FROM product_specifications WHERE id = ?', [id]);
  },

  async deleteByProduct(productId) {
    await query('DELETE FROM product_specifications WHERE product_id = ?', [productId]);
  },

  async update(id, data) {
    const { specName, specValue, displayOrder } = data;
    await query(
      'UPDATE product_specifications SET spec_name = ?, spec_value = ?, display_order = ? WHERE id = ?',
      [specName ?? null, specValue ?? null, displayOrder ?? 0, id]
    );
  },
};
