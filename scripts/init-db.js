#!/usr/bin/env node

/**
 * Database Initialization Script
 * 
 * Usage:
 *   npm run db:init
 * 
 * This script:
 * 1. Connects to MySQL server
 * 2. Creates the 'techniplast' database
 * 3. Imports database.sql with all tables
 * 4. Inserts initial data
 * 5. Displays results
 */

require('dotenv').config();
const mysql = require('mysql2/promise');
const fs = require('fs');
const path = require('path');

const DB_HOST = process.env.DB_HOST || 'localhost';
const DB_USER = process.env.DB_USER || 'root';
const DB_PASSWORD = process.env.DB_PASSWORD || '';
const DB_NAME = process.env.DB_NAME || 'techniplast';

async function initializeDatabase() {
  let connection;

  try {
    console.log('🔄 Connecting to MySQL server...');
    
    // Connect without specifying database first
    connection = await mysql.createConnection({
      host: DB_HOST,
      user: DB_USER,
      password: DB_PASSWORD || undefined,
    });

    console.log('✅ Connected to MySQL server\n');

    // Create database
    console.log(`🔄 Creating database: ${DB_NAME}`);
    await connection.query(`CREATE DATABASE IF NOT EXISTS ${DB_NAME}`);
    console.log(`✅ Database created/exists\n`);

    // Use the database
    await connection.query(`USE ${DB_NAME}`);
    console.log(`🔄 Using database: ${DB_NAME}\n`);

    // Read database.sql file
    const sqlFilePath = path.join(__dirname, 'src', 'database.sql');
    console.log(`📖 Reading SQL file: ${sqlFilePath}`);
    
    if (!fs.existsSync(sqlFilePath)) {
      throw new Error(`database.sql not found at ${sqlFilePath}`);
    }

    const sqlContent = fs.readFileSync(sqlFilePath, 'utf8');
    console.log('✅ SQL file read\n');

    // Execute SQL statements
    console.log('🔄 Creating tables and inserting initial data...\n');
    
    // Split by semicolon and filter out empty statements
    const statements = sqlContent
      .split(';')
      .map(stmt => stmt.trim())
      .filter(stmt => stmt.length > 0);

    for (let i = 0; i < statements.length; i++) {
      const statement = statements[i] + ';';
      try {
        await connection.query(statement);
        
        // Extract statement type for display
        const firstWord = statement.trim().split(/\s+/)[0].toUpperCase();
        const tableName = statement.match(/(?:TABLE|INTO)\s+`?(\w+)`?/)?.[1] || '';
        
        console.log(`✅ ${i + 1}/${statements.length} - ${firstWord} ${tableName}`);
      } catch (error) {
        if (error.code !== 'ER_TABLE_EXISTS_ERROR') {
          console.error(`❌ Error executing statement ${i + 1}:`, error.message);
          throw error;
        }
      }
    }

    console.log('\n✅ All tables created and initial data inserted\n');

    // Verify tables were created
    console.log('🔄 Verifying tables...\n');
    const [tables] = await connection.query(
      `SELECT TABLE_NAME FROM INFORMATION_SCHEMA.TABLES WHERE TABLE_SCHEMA = ?`,
      [DB_NAME]
    );

    console.log(`📋 Tables created (${tables.length}):`);
    tables.forEach(table => {
      console.log(`   • ${table.TABLE_NAME}`);
    });

    // Verify admin user exists
    console.log('\n🔄 Verifying admin user...\n');
    const [users] = await connection.query('SELECT id, email, role FROM admin_users LIMIT 1');
    
    if (users.length > 0) {
      console.log('✅ Admin user exists:');
      console.log(`   Email: ${users[0].email}`);
      console.log(`   Role: ${users[0].role}`);
      console.log(`   Password: (bcrypt hashed - use password in .env or default: Admin@123)\n`);
    } else {
      console.log('⚠️  No admin user found\n');
    }

    // Verify settings
    const [settings] = await connection.query('SELECT COUNT(*) as count FROM global_settings');
    console.log(`✅ Global settings: ${settings[0].count} entries`);

    console.log('\n═══════════════════════════════════════════════════════════');
    console.log('✅ DATABASE INITIALIZATION SUCCESSFUL');
    console.log('═══════════════════════════════════════════════════════════\n');

    console.log('📌 Next steps:');
    console.log('   1. Update .env file with your configuration');
    console.log('   2. Run: npm run dev');
    console.log('   3. Test health endpoint: curl http://localhost:5000/api/health\n');

  } catch (error) {
    console.error('\n❌ DATABASE INITIALIZATION FAILED\n');
    console.error('Error:', error.message);
    
    if (error.code === 'ER_ACCESS_DENIED_ERROR') {
      console.error('\n💡 Hint: Check your database credentials in .env file');
      console.error('   DB_HOST:', DB_HOST);
      console.error('   DB_USER:', DB_USER);
    } else if (error.code === 'ER_FILE_NOT_FOUND') {
      console.error('\n💡 Hint: Make sure database.sql exists in src/database.sql');
    }
    
    process.exit(1);
  } finally {
    if (connection) {
      await connection.end();
      console.log('🔌 Database connection closed');
    }
  }
}

// Run initialization
initializeDatabase().catch(error => {
  console.error('Unexpected error:', error);
  process.exit(1);
});
