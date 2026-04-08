import { query } from '../config/database.js';

export const eventModel = {
  async findBySlug(slug) {
    const results = await query('SELECT * FROM events WHERE slug = ?', [slug]);
    return results[0] || null;
  },

  async findById(id) {
    const results = await query('SELECT * FROM events WHERE id = ?', [id]);
    const event = results[0] || null;
    if (event) {
      event.images = await eventImageModel.getByEvent(id);
    }
    return event;
  },

  async create(data) {
    const {
      title,
      slug,
      description,
      featuredImage,
      eventDate,
      eventTime,
      location,
      metaTitle,
      metaDescription,
      metaKeywords,
      customScripts,
      status,
    } = data;

    const results = await query(
      `INSERT INTO events 
       (title, slug, description, featured_image, event_date, event_time, location, meta_title, meta_description, meta_keywords, custom_scripts, status) 
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        title ?? null,
        slug ?? null,
        description ?? null,
        featuredImage ?? null,
        eventDate ?? null,
        eventTime ?? null,
        location ?? null,
        metaTitle ?? null,
        metaDescription ?? null,
        metaKeywords ?? null,
        customScripts ?? null,
        status || 'upcoming',
      ]
    );
    return results.insertId;
  },

  async update(id, data) {
    const {
      title = null,
      slug = null,
      description = null,
      featuredImage = null,
      eventDate = null,
      eventTime = null,
      location = null,
      metaTitle = null,
      metaDescription = null,
      metaKeywords = null,
      customScripts = null,
      status = null,
    } = data;

    await query(
      `UPDATE events SET 
       title = ?, slug = ?, description = ?, featured_image = ?, event_date = ?, event_time = ?, location = ?,
       meta_title = ?, meta_description = ?, meta_keywords = ?, custom_scripts = ?, status = ?
       WHERE id = ?`,
      [
        title ?? null,
        slug ?? null,
        description ?? null,
        featuredImage ?? null,
        eventDate ?? null,
        eventTime ?? null,
        location ?? null,
        metaTitle ?? null,
        metaDescription ?? null,
        metaKeywords ?? null,
        customScripts ?? null,
        status ?? null,
        id,
      ]
    );
  },

  async getAll(limit = 10, offset = 0, status = null) {
    let sql = 'SELECT * FROM events';
    const params = [];

    if (status && status !== 'all') {
      sql += ' WHERE status = ?';
      params.push(status);
    }

    sql += ' ORDER BY event_date DESC LIMIT ? OFFSET ?';
    params.push(limit, offset);

    const events = await query(sql, params);
    for (const event of events) {
      event.images = await eventImageModel.getByEvent(event.id);
    }
    return events;
  },

  async count(status = null) {
    let sql = 'SELECT COUNT(*) as count FROM events';
    const params = [];

    if (status && status !== 'all') {
      sql += ' WHERE status = ?';
      params.push(status);
    }

    const results = await query(sql, params);
    return results[0]?.count || 0;
  },

  async getUpcoming(limit = 5) {
    const events = await query(
      'SELECT * FROM events WHERE event_date >= CURDATE() AND (status = "upcoming" OR status = "ongoing") ORDER BY event_date ASC LIMIT ?',
      [limit]
    );
    for (const event of events) {
      event.images = await eventImageModel.getByEvent(event.id);
    }
    return events;
  },

  async delete(id) {
    await query('DELETE FROM events WHERE id = ?', [id]);
  },
};

export const eventImageModel = {
  async getByEvent(eventId) {
    return await query(
      'SELECT * FROM event_images WHERE event_id = ? ORDER BY display_order ASC',
      [eventId]
    );
  },

  async create(data) {
    const { eventId, imageUrl, displayOrder } = data;
    const results = await query(
      'INSERT INTO event_images (event_id, image_url, display_order) VALUES (?, ?, ?)',
      [eventId, imageUrl, displayOrder ?? 0]
    );
    return results.insertId;
  },

  async delete(id) {
    await query('DELETE FROM event_images WHERE id = ?', [id]);
  },

  async deleteByEvent(eventId) {
    await query('DELETE FROM event_images WHERE event_id = ?', [eventId]);
  },
};
