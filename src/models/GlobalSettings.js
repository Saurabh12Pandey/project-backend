import { query } from '../config/database.js';

export const globalSettingModel = {
  async get(settingKey) {
    const results = await query('SELECT * FROM global_settings WHERE setting_key = ?', [settingKey]);
    return results[0] || null;
  },

  async getAll() {
    const results = await query('SELECT * FROM global_settings');
    const settings = {};
    results.forEach(row => {
      settings[row.setting_key] = row.setting_value;
    });
    return settings;
  },

  async getAllWithDetails() {
    return await query('SELECT * FROM global_settings');
  },

  async update(settingKey, settingValue) {
    const existing = await this.get(settingKey);
    if (existing) {
      await query('UPDATE global_settings SET setting_value = ? WHERE setting_key = ?', [settingValue, settingKey]);
    } else {
      await query('INSERT INTO global_settings (setting_key, setting_value) VALUES (?, ?)', [settingKey, settingValue]);
    }
  },

  async updateBulk(settings) {
    for (const [key, value] of Object.entries(settings)) {
      await this.update(key, typeof value === 'object' ? JSON.stringify(value) : value);
    }
  },

  async getJSON(settingKey, defaultValue = {}) {
    const setting = await this.get(settingKey);
    if (!setting) return defaultValue;
    try {
      return JSON.parse(setting.setting_value);
    } catch (error) {
      return defaultValue;
    }
  },
};
