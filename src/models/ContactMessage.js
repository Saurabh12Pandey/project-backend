import { query } from '../config/database.js';

export const contactMessageModel = {
  async findById(id) {
    const results = await query('SELECT * FROM contact_messages WHERE id = ?', [id]);
    return results[0] || null;
  },

  async create(data) {
    const { name, email, phone, subject, message } = data;
    const results = await query(
      `INSERT INTO contact_messages (name, email, phone, subject, message, status) 
       VALUES (?, ?, ?, ?, ?, 'unread')`,
      [name, email, phone, subject, message]
    );
    return results.insertId;
  },

  async update(id, data) {
    const { status, repliedBy, replyMessage } = data;
    await query(
      'UPDATE contact_messages SET status = ?, replied_by = ?, reply_message = ?, replied_at = ? WHERE id = ?',
      [status, repliedBy, replyMessage, status === 'replied' ? new Date() : null, id]
    );
  },

  async getAll(limit = 10, offset = 0, status = null) {
    let sql = 'SELECT * FROM contact_messages';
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
    let sql = 'SELECT COUNT(*) as count FROM contact_messages';
    const params = [];

    if (status) {
      sql += ' WHERE status = ?';
      params.push(status);
    }

    const results = await query(sql, params);
    return results[0]?.count || 0;
  },

  async markAsRead(id) {
    await query('UPDATE contact_messages SET status = "read" WHERE id = ? AND status = "unread"', [id]);
  },

  async delete(id) {
    await query('DELETE FROM contact_messages WHERE id = ?', [id]);
  },

  async getUnreadCount() {
    const results = await query('SELECT COUNT(*) as count FROM contact_messages WHERE status = "unread"');
    return results[0]?.count || 0;
  },
};
