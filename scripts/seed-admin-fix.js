import mysql from 'mysql2/promise';
import bcrypt from 'bcryptjs';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Load env from one level up (backend/.env)
dotenv.config({ path: path.join(__dirname, '../.env') });

const SALT_ROUNDS = 10;

async function seedAdmin() {
  const connection = await mysql.createConnection({
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'techniplast_db',
  });

  try {
    console.log('🔄 Seeding Admin User...');
    
    const email = 'admin@techniplast.com';
    const password = 'Admin@123';
    const hashedPassword = await bcrypt.hash(password, SALT_ROUNDS);

    // Check if user exists
    const [rows] = await connection.execute('SELECT id FROM admin_users WHERE email = ?', [email]);

    if (rows.length > 0) {
      // Update existing
      await connection.execute(
        'UPDATE admin_users SET password = ?, role = "super_admin", status = "active" WHERE email = ?',
        [hashedPassword, email]
      );
      console.log(`✅ Updated existing admin: ${email}`);
    } else {
      // Create new
      await connection.execute(
        'INSERT INTO admin_users (email, password, first_name, last_name, role, status) VALUES (?, ?, ?, ?, ?, ?)',
        [email, hashedPassword, 'Admin', 'User', 'super_admin', 'active']
      );
      console.log(`✅ Created new admin: ${email}`);
    }

    console.log(`📌 Credentials:`);
    console.log(`   Email: ${email}`);
    console.log(`   Password: ${password}`);
    
  } catch (error) {
    console.error('❌ Error seeding admin:', error.message);
  } finally {
    await connection.end();
    process.exit(0);
  }
}

seedAdmin();
