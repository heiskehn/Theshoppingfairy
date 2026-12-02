/**
 * Creates the admin account, or resets its password.
 *
 *   node utils/createAdmin.js you@example.com "a long password"
 *
 * Or set INITIAL_ADMIN_EMAIL and INITIAL_ADMIN_PASSWORD in .env and run it with no arguments.
 */
require('dotenv').config();
const bcrypt = require('bcryptjs');
const { pool } = require('../config/db');

const createAdmin = async () => {
  const email = process.argv[2] || process.env.INITIAL_ADMIN_EMAIL;
  const password = process.argv[3] || process.env.INITIAL_ADMIN_PASSWORD;
  const username = 'admin';

  if (!email || !password || password.length < 8) {
    console.error('Usage: node utils/createAdmin.js <email> "<password of 8 or more characters>"');
    process.exit(1);
  }

  try {
    const hash = await bcrypt.hash(password, 12);
    await pool.query(
      `INSERT INTO admins (username, email, password_hash)
       VALUES (?, ?, ?)
       ON DUPLICATE KEY UPDATE email = VALUES(email), password_hash = VALUES(password_hash)`,
      [username, email, hash]
    );
    console.log(`✅ Admin account ready: ${email}`);
    process.exit(0);
  } catch (err) {
    console.error('❌ Failed to create admin:', err.message);
    process.exit(1);
  }
};

createAdmin();
