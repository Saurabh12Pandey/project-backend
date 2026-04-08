import mysql from 'mysql2/promise';
import dotenv from 'dotenv';

dotenv.config();

const pool = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'techniplast_db',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
});

async function addSmtpSettings() {
  const settings = [
    { key: 'smtp_host', value: '', type: 'string', desc: 'SMTP Server Host (e.g. smtp.gmail.com)' },
    { key: 'smtp_port', value: '587', type: 'number', desc: 'SMTP Port (587 for TLS, 465 for SSL)' },
    { key: 'smtp_user', value: '', type: 'string', desc: 'SMTP Username/Email' },
    { key: 'smtp_pass', value: '', type: 'string', desc: 'SMTP App Password' },
    { key: 'smtp_secure', value: 'tls', type: 'string', desc: 'Secure connection type (tls/ssl)' },
    { key: 'notification_emails', value: '', type: 'string', desc: 'Comma separated emails to receive lead notifications' }
  ];

  try {
    for (const s of settings) {
      await pool.execute(
        'INSERT IGNORE INTO global_settings (setting_key, setting_value, setting_type, description) VALUES (?, ?, ?, ?)',
        [s.key, s.value, s.type, s.desc]
      );
    }
    console.log('Static settings added/verified successfully.');
  } catch (err) {
    console.error('Error adding settings:', err);
  } finally {
    await pool.end();
  }
}

addSmtpSettings();
