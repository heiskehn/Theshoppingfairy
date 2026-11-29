/**
 * Run this script to create/reset the admin account.
 * Usage: node utils/createAdmin.js
 */
require('dotenv').config();
const bcrypt = require('bcryptjs');
const { pool } = require('../config/db');

const createAdmin = async () => {
  const email = process.env.INITIAL_ADMIN_EMAIL || 'admin@theshoppingfairy.com';
  const password = process.env.INITIAL_ADMIN_PASSWORD || 'Admin@2024';
  const username = 'admin';

  try {
    const hash = await bcrypt.hash(password, 12);
    await pool.query(
      `INSERT INTO admins (username, email, password_hash)
       VALUES (?, ?, ?)
       ON DUPLICATE KEY UPDATE password_hash = VALUES(password_hash)`,
      [username, email, hash]
    );
    console.log('✅ Admin account created/updated successfully');
    console.log(`   Email: ${email}`);
    console.log(`   Password: ${password}`);
    console.log('\n⚠️  Please change your password after first login!');
    process.exit(0);
  } catch (err) {
    console.error('❌ Failed to create admin:', err.message);
    process.exit(1);
  }
};

createAdmin();
