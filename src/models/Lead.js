import { query } from '../config/database.js';

export const leadModel = {
  async findById(id) {
    const results = await query('SELECT * FROM leads WHERE id = ?', [id]);
    return results[0] || null;
  },

  async create(data) {
    const { firstName, lastName, email, phone, company, message, source } = data;
    const results = await query(
      `INSERT INTO leads (first_name, last_name, email, phone, company, message, source, status) 
       VALUES (?, ?, ?, ?, ?, ?, ?, 'new')`,
      [firstName, lastName, email, phone, company, message, source || 'website']
    );
    return results.insertId;
  },

  async update(id, data) {
    const { status, assignedTo, notes } = data;
    await query(
      'UPDATE leads SET status = ?, assigned_to = ?, notes = ? WHERE id = ?',
      [status, assignedTo, notes, id]
    );
  },

  async getAll(limit = 10, offset = 0, status = null) {
    let sql = 'SELECT *, CONCAT(first_name, " ", COALESCE(last_name, "")) as full_name FROM leads';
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
    let sql = 'SELECT COUNT(*) as count FROM leads';
    const params = [];

    if (status) {
      sql += ' WHERE status = ?';
      params.push(status);
    }

    const results = await query(sql, params);
    return results[0]?.count || 0;
  },

  async getByStatus(status, limit = 10, offset = 0) {
    return await query(
      'SELECT * FROM leads WHERE status = ? ORDER BY created_at DESC LIMIT ? OFFSET ?',
      [status, limit, offset]
    );
  },

  async delete(id) {
    await query('DELETE FROM leads WHERE id = ?', [id]);
  },

  async getStatistics() {
    return await query(
      `SELECT 
        COUNT(*) as total,
        SUM(CASE WHEN status = 'new' THEN 1 ELSE 0 END) as new,
        SUM(CASE WHEN status = 'contacted' THEN 1 ELSE 0 END) as contacted,
        SUM(CASE WHEN status = 'qualified' THEN 1 ELSE 0 END) as qualified,
        SUM(CASE WHEN status = 'converted' THEN 1 ELSE 0 END) as converted,
        SUM(CASE WHEN status = 'rejected' THEN 1 ELSE 0 END) as rejected
       FROM leads`
    );
  },
};
