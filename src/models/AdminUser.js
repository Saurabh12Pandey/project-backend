import { query } from '../config/database.js';

export const adminUserModel = {
  async findByEmail(email) {
    const results = await query('SELECT * FROM admin_users WHERE email = ?', [email]);
    return results[0] || null;
  },

  async findById(id) {
    const results = await query('SELECT id, email, first_name, last_name, role, status, last_login, created_at FROM admin_users WHERE id = ?', [id]);
    return results[0] || null;
  },

  async create(data) {
    const { email, password, firstName, lastName, role, status } = data;
    const results = await query(
      'INSERT INTO admin_users (email, password, first_name, last_name, role, status) VALUES (?, ?, ?, ?, ?, ?)',
      [email, password, firstName, lastName, role || 'editor', status || 'active']
    );
    return results.insertId;
  },

  async update(id, data) {
    const { firstName, lastName, role, status } = data;
    await query(
      'UPDATE admin_users SET first_name = ?, last_name = ?, role = ?, status = ? WHERE id = ?',
      [firstName, lastName, role, status, id]
    );
  },

  async updateLastLogin(id) {
    await query('UPDATE admin_users SET last_login = NOW() WHERE id = ?', [id]);
  },

  async getAll(limit = 10, offset = 0) {
    const results = await query(
      'SELECT id, email, first_name, last_name, role, status, last_login, created_at FROM admin_users ORDER BY created_at DESC LIMIT ? OFFSET ?',
      [limit, offset]
    );
    return results;
  },

  async count() {
    const results = await query('SELECT COUNT(*) as count FROM admin_users');
    return results[0]?.count || 0;
  },

  async delete(id) {
    await query('DELETE FROM admin_users WHERE id = ?', [id]);
  },

  async updatePassword(id, hashedPassword) {
    await query('UPDATE admin_users SET password = ? WHERE id = ?', [hashedPassword, id]);
  },

  async countByRole(role) {
    const results = await query('SELECT COUNT(*) as count FROM admin_users WHERE role = ?', [role]);
    return results[0]?.count || 0;
  },
};
